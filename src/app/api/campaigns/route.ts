import { NextResponse } from 'next/server';
import campaignsData from '@/data/campaigns.json';
import { Campaign } from '@/data/types';

let campaigns: Campaign[] = [...(campaignsData as unknown as Campaign[])];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const niche = searchParams.get('niche');

  let filtered = campaigns;
  if (status && status !== 'all') {
    filtered = filtered.filter((c) => c.status === status);
  }
  if (niche && niche !== 'all') {
    filtered = filtered.filter((c) =>
      c.niche.toLowerCase().includes(niche.toLowerCase())
    );
  }

  return NextResponse.json({ campaigns: filtered, total: filtered.length });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.title || !body.brandName || !body.budgetInr || body.budgetInr <= 0) {
      return NextResponse.json(
        { error: 'title, brandName, and a positive budgetInr are required.' },
        { status: 400 }
      );
    }

    const newCampaign: Campaign = {
      id: `cmp_${Date.now()}`,
      brandId: body.brandId || 'brd_01',
      brandName: body.brandName,
      title: body.title,
      niche: body.niche || 'General',
      budgetInr: Number(body.budgetInr),
      status: 'open',
      deliverables: body.deliverables || ['1x 45s Instagram Reel (9:16)'],
      briefSummary: body.briefSummary || '',
      hooks: body.hooks || [],
      createdAt: new Date().toISOString(),
    };

    campaigns = [newCampaign, ...campaigns];
    return NextResponse.json({ campaign: newCampaign }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }
}