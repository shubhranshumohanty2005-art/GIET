import { NextResponse } from 'next/server';
import { generatePivotQuestion } from '@/lib/gemini';

export async function POST(request) {
  try {
    const { currentQuestion, currentAnswer, category } = await request.json();

    if (!currentQuestion) {
      return NextResponse.json({ error: 'Current question is required' }, { status: 400 });
    }

    const pivot = await generatePivotQuestion(currentQuestion, currentAnswer || '', category || 'General');
    return NextResponse.json(pivot);
  } catch (error) {
    console.error('Pivot API error:', error);
    return NextResponse.json({ error: 'Failed to generate pivot question' }, { status: 500 });
  }
}
