import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth-options';
import { signToken } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

/**
 * This endpoint bridges NextAuth sessions with the existing JWT cookie system.
 * After social OAuth login, the client calls this to get the custom 'token' cookie
 * that the rest of the app (middleware, API routes) expects.
 */
export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.dbId) {
      return NextResponse.json({ error: 'No active session' }, { status: 401 });
    }

    await dbConnect();
    const user = await User.findById(session.user.dbId);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Generate the same JWT token the rest of the app uses
    const token = signToken(user._id.toString(), user.role || 'user');

    const response = NextResponse.json({
      success: true,
      user: {
        id: user._id,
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
        joinedDate: user.joinedDate,
        bookmarkedQuestions: user.bookmarkedQuestions,
        unlockedAchievements: user.unlockedAchievements,
        categoryScores: Object.fromEntries(user.categoryScores || new Map()),
        weeklyScores: user.weeklyScores,
        scheduledSessions: user.scheduledSessions,
      },
    });

    // Set the same cookie the existing auth system uses
    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Session sync error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
