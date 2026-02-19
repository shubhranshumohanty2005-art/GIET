import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { getUserIdFromRequest } from '@/lib/auth';

// GET - Fetch user profile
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
        scheduledSessions: user.scheduledSessions,
      },
    });
  } catch (error) {
    console.error('User GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT - Update user profile / bookmarks / achievements / scheduled sessions
export async function PUT(request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const body = await request.json();
    const allowedFields = [
      'name', 'targetRole', 'experienceLevel',
      'bookmarkedQuestions', 'unlockedAchievements', 'scheduledSessions',
    ];

    const updateData = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    const user = await User.findByIdAndUpdate(userId, updateData, { new: true });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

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
        bookmarkedQuestions: user.bookmarkedQuestions,
        unlockedAchievements: user.unlockedAchievements,
        scheduledSessions: user.scheduledSessions,
      },
    });
  } catch (error) {
    console.error('User PUT error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export { PUT as PATCH };
