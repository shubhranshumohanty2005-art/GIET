import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Session from '@/models/Session';
import mongoose from 'mongoose';
import { getUserIdFromRequest } from '@/lib/auth';

// GET — fetch a single session by ID with full answers for replay
export async function GET(request, { params }) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await dbConnect();

    const { id } = await params;

    // Validate that id is a valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    const session = await Session.findOne({ _id: id, userId }).lean();

    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      session: {
        id: session._id.toString(),
        date: session.date.toISOString().split('T')[0],
        type: session.type,
        questions: session.questions,
        score: session.score,
        duration: session.duration,
        difficulty: session.difficulty,
        feedback: session.feedback,
        answers: (session.answers || []).map(a => ({
          questionId: a.questionId,
          questionText: a.questionText,
          category: a.category,
          answer: a.answer,
          score: a.score,
          strengths: a.strengths || [],
          improvements: a.improvements || [],
          tips: a.tips || [],
        })),
        createdAt: session.createdAt,
      },
    });
  } catch (error) {
    console.error('History detail GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
