import { NextResponse } from 'next/server';
import assignmentsData from '@/data/assignments.json';
import { Assignment } from '@/data/types';

let assignments: Assignment[] = [...(assignmentsData as unknown as Assignment[])];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const campaignId = searchParams.get('campaignId');
  const filtered = campaignId
    ? assignments.filter((a) => a.campaignId === campaignId)
    : assignments;

  return NextResponse.json({ assignments: filtered });
}

export async function POST(request: Request) {
  try {
    const { assignmentId, timestamp, authorRole, note } = await request.json();
    if (!assignmentId || !timestamp || !note) {
      return NextResponse.json(
        { error: 'assignmentId, timestamp, and note are required.' },
        { status: 400 }
      );
    }

    const index = assignments.findIndex((a) => a.id === assignmentId);
    if (index === -1) {
      return NextResponse.json({ error: 'Assignment not found' }, { status: 404 });
    }

    const newComment = {
      id: `cmt_${Date.now()}`,
      timestamp,
      authorRole: authorRole || 'brand',
      note,
      resolved: false,
    };

    assignments[index] = {
      ...assignments[index],
      comments: [...assignments[index].comments, newComment],
    };

    return NextResponse.json({ assignment: assignments[index] }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }
}
