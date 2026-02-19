import { NextResponse } from 'next/server';
import { getUserIdFromRequest } from '@/lib/auth';
const { recommendCareer } = require('@/lib/gemini');

export async function POST(request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const profile = await request.json();
    const recommendation = await recommendCareer(profile);
    return NextResponse.json(recommendation);
  } catch (error) {
    console.error('Career recommendation error:', error);
    return NextResponse.json({ error: 'Failed to generate recommendation' }, { status: 500 });
  }
}
