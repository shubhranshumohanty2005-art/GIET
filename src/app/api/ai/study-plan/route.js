import { NextResponse } from 'next/server';
import { generateStudyPlan } from '@/lib/gemini';

export async function POST(req) {
  try {
    const body = await req.json();
    const plan = await generateStudyPlan(body);
    return NextResponse.json(plan);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to generate study plan' }, { status: 500 });
  }
}
