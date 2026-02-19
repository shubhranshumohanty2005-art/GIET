import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { signToken } from '@/lib/auth';

export async function POST(request) {
  try {
    await dbConnect();

    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Find user and explicitly select password field
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Check if this is a social-only account
    if (user.provider && user.provider !== 'credentials' && !user.password) {
      const providerName = user.provider.charAt(0).toUpperCase() + user.provider.slice(1);
      return NextResponse.json(
        { error: `This account uses ${providerName} sign-in. Please use the "${providerName}" button to log in.` },
        { status: 400 }
      );
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Update streak
    user.updateStreak();
    await user.save();

    // Generate JWT
    const token = signToken(user._id.toString(), user.role || 'user');

    const response = NextResponse.json({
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
    });

    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
