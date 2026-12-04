import { NextResponse } from 'next/server';
import usersData from '@/data/users.json';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const niche = searchParams.get('niche');
  const language = searchParams.get('language');
  const maxFollowers = Number(searchParams.get('maxFollowers') || 100000);

  let creators = usersData.creators;
  if (niche && niche !== 'all') {
    creators = creators.filter((c) =>
      c.niche.toLowerCase().includes(niche.toLowerCase())
    );
  }
  if (language && language !== 'all') {
    creators = creators.filter(
      (c) => c.language.toLowerCase() === language.toLowerCase()
    );
  }
  creators = creators.filter((c) => c.followers <= maxFollowers);

  return NextResponse.json({ creators, editors: usersData.editors });
}
