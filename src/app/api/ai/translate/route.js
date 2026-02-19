import { NextResponse } from 'next/server';
import { getUserIdFromRequest } from '@/lib/auth';
const { translateAnswer } = require('@/lib/gemini');

export async function POST(request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { answer, fromLang, toLang } = await request.json();
    const result = await translateAnswer(answer, fromLang, toLang);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Translation error:', error);
    return NextResponse.json({ error: 'Failed to translate' }, { status: 500 });
  }
}
