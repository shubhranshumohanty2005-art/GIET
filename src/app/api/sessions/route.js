import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Session from '@/models/Session';
import User from '@/models/User';
import { getUserIdFromRequest } from '@/lib/auth';

// GET - Fetch user's sessions
export async function GET(request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const sessions = await Session.find({ userId })
      .sort({ date: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      sessions: sessions.map(s => ({
        id: s._id.toString(),
        date: s.date.toISOString().split('T')[0],
        type: s.type,
        questions: s.questions,
        score: s.score,
        duration: s.duration,
        difficulty: s.difficulty,
        feedback: s.feedback,
      })),
    });
  } catch (error) {
    console.error('Sessions GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST - Save a new session and update user stats
export async function POST(request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const body = await request.json();
    const { type, questions, score, duration, difficulty, feedback, answers, bodyLanguage } = body;

    if (!type || questions === undefined || score === undefined || duration === undefined) {
      return NextResponse.json(
        { error: 'type, questions, score, and duration are required' },
        { status: 400 }
      );
    }

    // Normalize type to match enum (capitalized)
    const allowedTypes = ['Behavioral', 'Technical', 'Situational', 'HR', 'Mixed'];
    const normalizedType = allowedTypes.find(t => t.toLowerCase() === type?.toLowerCase());

    if (!normalizedType) {
      return NextResponse.json({ error: 'Invalid session type' }, { status: 400 });
    }

    // Create session
    const session = await Session.create({
      userId,
      type: normalizedType,
      questions,
      score,
      duration,
      difficulty: difficulty || 'Medium',
      feedback: feedback || '',
      answers: answers || [],
      ...(bodyLanguage && { bodyLanguage }),
    });

    // Update user stats
    const user = await User.findById(userId);
    if (user) {
      user.totalSessions += 1;

      // Recalculate average score
      const allSessions = await Session.find({ userId }).lean();
      const totalScore = allSessions.reduce((sum, s) => sum + s.score, 0);
      user.avgScore = Math.round(totalScore / allSessions.length);

      // Update category score
      const categorySessions = allSessions.filter(s => s.type === normalizedType);
      const categoryAvg = categorySessions.length > 0
        ? Math.round(categorySessions.reduce((sum, s) => sum + s.score, 0) / categorySessions.length)
        : 0;
      user.categoryScores.set(normalizedType, categoryAvg);

      // Award XP (base 25 + bonus for high scores)
      let xpGain = 25;
      if (score >= 80) xpGain += 15;
      if (score >= 90) xpGain += 10;
      user.xp += xpGain;
      user.calculateLevel();

      // Update streak
      user.updateStreak();

      await user.save();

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
        },
        userUpdate: {
          xp: user.xp,
          level: user.level,
          streak: user.streak,
          totalSessions: user.totalSessions,
          avgScore: user.avgScore,
          xpGain,
        },
      });
    }

    return NextResponse.json({ success: true, session });
  } catch (error) {
    console.error('Sessions POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
