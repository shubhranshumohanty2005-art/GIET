import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Session from '@/models/Session';
import { requireAdmin } from '@/lib/auth';

// GET — List all users (admin only)
export async function GET(request) {
  const { auth, error } = await requireAdmin(request);
  if (error) return error;

  await dbConnect();

  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '20');
  const search = searchParams.get('search') || '';
  const role = searchParams.get('role') || '';

  const filter = {};
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  if (role) filter.role = role;

  const total = await User.countDocuments(filter);
  const users = await User.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  return NextResponse.json({
    users: users.map(u => ({
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      role: u.role || 'user',
      avatar: u.avatar,
      xp: u.xp,
      level: u.level,
      streak: u.streak,
      totalSessions: u.totalSessions,
      avgScore: u.avgScore,
      experienceLevel: u.experienceLevel,
      joinedDate: u.joinedDate || u.createdAt,
      lastActiveDate: u.lastActiveDate,
    })),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
}

// PUT — Update user role (admin only)
export async function PUT(request) {
  const { auth, error } = await requireAdmin(request);
  if (error) return error;

  await dbConnect();
  const body = await request.json();
  const { userId, role } = body;

  if (!userId || !['user', 'admin'].includes(role)) {
    return NextResponse.json({ error: 'Invalid userId or role' }, { status: 400 });
  }

  const user = await User.findByIdAndUpdate(userId, { role }, { new: true });
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, user: { id: user._id, name: user.name, role: user.role } });
}
