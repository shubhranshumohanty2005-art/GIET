import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Session from '@/models/Session';
import { requireAdmin } from '@/lib/auth';

// GET — Detailed user profile with sessions (admin only)
export async function GET(request, { params }) {
  const { auth, error } = await requireAdmin(request);
  if (error) return error;

  await dbConnect();
  const { id } = await params;
  const user = await User.findById(id).lean();

  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  const sessions = await Session.find({ userId: id })
    .sort({ date: -1 })
    .limit(50)
    .lean();

  return NextResponse.json({
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role || 'user',
      avatar: user.avatar,
      provider: user.provider,
      targetRole: user.targetRole,
      experienceLevel: user.experienceLevel,
      xp: user.xp,
      level: user.level,
      streak: user.streak,
      totalSessions: user.totalSessions,
      avgScore: user.avgScore,
      joinedDate: user.joinedDate || user.createdAt,
      lastActiveDate: user.lastActiveDate,
      categoryScores: user.categoryScores ? Object.fromEntries(user.categoryScores) : {},
      unlockedAchievements: user.unlockedAchievements || [],
      bookmarkedQuestions: user.bookmarkedQuestions || [],
    },
    sessions: sessions.map(s => ({
      id: s._id.toString(),
      date: s.date?.toISOString?.() || s.date,
      type: s.type,
      score: s.score,
      duration: s.duration,
      difficulty: s.difficulty,
      questions: s.questions,
    })),
  });
}

// DELETE — Delete user (admin only)
export async function DELETE(request, { params }) {
  const { auth, error } = await requireAdmin(request);
  if (error) return error;

  await dbConnect();
  const { id } = await params;

  // Don't allow deleting yourself
  if (auth.userId === id) {
    return NextResponse.json({ error: 'Cannot delete your own account' }, { status: 400 });
  }

  const user = await User.findByIdAndDelete(id);
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  // Also delete their sessions
  await Session.deleteMany({ userId: id });

  return NextResponse.json({ success: true, message: `User ${user.email} deleted` });
}
