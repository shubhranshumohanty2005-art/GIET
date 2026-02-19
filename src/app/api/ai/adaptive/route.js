import { NextResponse } from 'next/server';
import { getUserIdFromRequest } from '@/lib/auth';
const { generateAdaptiveQuestion } = require('@/lib/gemini');

export async function POST(request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { previousQuestion, previousAnswer, category, depth } = await request.json();
    const adaptiveQ = await generateAdaptiveQuestion(previousQuestion, previousAnswer, category, depth);
    return NextResponse.json(adaptiveQ);
  } catch (error) {
    console.error('Adaptive question error:', error);
    return NextResponse.json({ error: 'Failed to generate question' }, { status: 500 });
  }
}
