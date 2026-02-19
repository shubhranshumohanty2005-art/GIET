import { NextResponse } from 'next/server';
import { generateMicroCourse } from '@/lib/gemini';

export async function POST(request) {
  try {
    const { question, answer, score, category } = await request.json();

    if (!question || !answer) {
      return NextResponse.json({ error: 'Question and answer are required' }, { status: 400 });
    }

    const course = await generateMicroCourse(question, answer, score || 0, category || 'General');
    return NextResponse.json(course);
  } catch (error) {
    console.error('Micro-course API error:', error);
    return NextResponse.json({ error: 'Failed to generate micro-course' }, { status: 500 });
  }
}
