import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Session from '@/models/Session';
import User from '@/models/User';
import { requireAdmin } from '@/lib/auth';

// GET — All sessions across all users (admin only)
export async function GET(request) {
  const { auth, error } = await requireAdmin(request);
  if (error) return error;

  await dbConnect();

  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '20');
  const userId = searchParams.get('userId') || '';
  const type = searchParams.get('type') || '';

  const filter = {};
  if (userId) filter.userId = userId;
  if (type) filter.type = { $regex: new RegExp(`^${type}$`, 'i') };

  const total = await Session.countDocuments(filter);
  const sessions = await Session.find(filter)
    .sort({ date: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  // Enrich with user names
  const userIds = [...new Set(sessions.map(s => s.userId))];
  const users = await User.find({ _id: { $in: userIds } }).select('name email').lean();
  const userMap = {};
  users.forEach(u => { userMap[u._id.toString()] = u; });

  return NextResponse.json({
    sessions: sessions.map(s => ({
      id: s._id.toString(),
      userId: s.userId,
      userName: userMap[s.userId]?.name || 'Unknown',
      userEmail: userMap[s.userId]?.email || '',
      date: s.date?.toISOString?.() || s.date,
      type: s.type,
      score: s.score,
      duration: s.duration,
      difficulty: s.difficulty,
      questions: s.questions,
    })),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
}
