import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { signToken } from '@/lib/auth';
import bcrypt from 'bcryptjs';

const ADMIN_SECRET = process.env.ADMIN_SECRET || 'interviewai-admin-2024';

export async function POST(request) {
  try {
    const { name, email, password, targetRole, experienceLevel, adminSecret } = await request.json();

    // Validate admin secret
    if (!adminSecret || adminSecret !== ADMIN_SECRET) {
      return NextResponse.json({ error: 'Invalid admin secret key' }, { status: 403 });
    }

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Name, email, and password are required' }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
    }

    await connectDB();

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'admin',
      targetRole: targetRole || '',
      experienceLevel: experienceLevel || 'Mid-Level',
      provider: 'credentials',
    });

    const token = signToken(user._id.toString(), 'admin');

    const response = NextResponse.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: 'admin',
        targetRole: user.targetRole,
        experienceLevel: user.experienceLevel,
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
    console.error('Admin register error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
