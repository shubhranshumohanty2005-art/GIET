import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Session from '@/models/Session';
import { getUserIdFromRequest } from '@/lib/auth';

export async function GET(request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Fetch user's sessions
    const sessions = await Session.find({ userId })
      .sort({ date: -1 })
      .limit(20)
      .lean();

    return NextResponse.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || 'user',
        targetRole: user.targetRole,
        experienceLevel: user.experienceLevel,
        xp: user.xp,
        level: user.level,
        streak: user.streak,
        totalSessions: user.totalSessions,
        avgScore: user.avgScore,
        joinedDate: user.joinedDate,
        bookmarkedQuestions: user.bookmarkedQuestions,
        unlockedAchievements: user.unlockedAchievements,
        categoryScores: Object.fromEntries(user.categoryScores || new Map()),
        weeklyScores: user.weeklyScores,
        scheduledSessions: user.scheduledSessions,
      },
      sessions: sessions.map(s => ({
        id: s._id.toString(),
        date: s.date.toISOString().split('T')[0],
        type: s.type,
        questions: s.questions,
        score: s.score,
        duration: s.duration,
        difficulty: s.difficulty,
      })),
    });
  } catch (error) {
    console.error('Auth me error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
