import { NextResponse } from 'next/server';
import { getUserIdFromRequest } from '@/lib/auth';
const { explainConcept } = require('@/lib/gemini');

export async function POST(request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { question, answer, concept } = await request.json();
    const explanation = await explainConcept(question, answer, concept);
    return NextResponse.json({ explanation });
  } catch (error) {
    console.error('Explain concept error:', error);
    return NextResponse.json({ error: 'Failed to explain concept' }, { status: 500 });
  }
}
