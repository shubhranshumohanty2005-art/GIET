import { NextResponse } from 'next/server';
import { getUserIdFromRequest } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import Session from '@/models/Session';
const { analyzeWeaknesses } = require('@/lib/gemini');

export async function GET(request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await dbConnect();
    const sessions = await Session.find({ userId }).sort({ date: -1 }).limit(20).lean();
    const analysis = await analyzeWeaknesses(sessions);
    return NextResponse.json(analysis);
  } catch (error) {
    console.error('Weakness analysis error:', error);
    return NextResponse.json({ error: 'Failed to analyze weaknesses' }, { status: 500 });
  }
}
