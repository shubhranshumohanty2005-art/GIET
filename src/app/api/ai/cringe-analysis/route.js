import { NextResponse } from 'next/server';
import { analyzeCringe } from '@/lib/gemini';

export async function POST(request) {
  try {
    const { answer, category } = await request.json();

    if (!answer) {
      return NextResponse.json({ error: 'Answer is required' }, { status: 400 });
    }

    const analysis = await analyzeCringe(answer, category || 'General');
    return NextResponse.json(analysis);
  } catch (error) {
    console.error('Cringe analysis API error:', error);
    return NextResponse.json({ error: 'Failed to analyze answer' }, { status: 500 });
  }
}
