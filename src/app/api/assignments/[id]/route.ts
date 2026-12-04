import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    if (body.commentId && typeof body.resolved === 'boolean') {
      const { error } = await supabase
        .from('review_comments')
        .update({ resolved: body.resolved })
        .eq('id', body.commentId)
        .eq('assignment_id', id);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
    }

    const updates: Record<string, unknown> = {};
    if (body.videoVersion && ['v1', 'v2', 'final'].includes(body.videoVersion)) {
      updates.video_version = body.videoVersion;
    }
    if (body.videoPreviewUrl) {
      updates.video_preview_url = body.videoPreviewUrl;
    }

    if (Object.keys(updates).length > 0) {
      const { error } = await supabase
        .from('assignments')
        .update(updates)
        .eq('id', id);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
    }

    const { data, error } = await supabase
      .from('assignments')
      .select('*, review_comments(*)')
      .eq('id', id)
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      assignment: {
        id: data.id,
        campaignId: data.campaign_id,
        creatorId: data.creator_id,
        editorId: data.editor_id,
        slaDeadline: data.sla_deadline,
        videoVersion: data.video_version,
        videoPreviewUrl: data.video_preview_url,
        escrowSplit: {
          creatorShareInr: data.creator_share_inr,
          editorShareInr: data.editor_share_inr,
          platformFeeInr: data.platform_fee_inr,
        },
        comments: (data.review_comments || []).map((c: Record<string, unknown>) => ({
          id: c.id,
          timestamp: c.timestamp,
          authorRole: c.author_role,
          note: c.note,
          resolved: c.resolved,
        })),
      },
    });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }
}
