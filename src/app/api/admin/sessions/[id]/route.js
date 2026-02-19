import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Session from '@/models/Session';
import User from '@/models/User';
import { requireAdmin } from '@/lib/auth';
import { ObjectId } from 'mongodb';

// GET — Fetch full session details (admin only)
export async function GET(request, { params }) {
  const { auth, error } = await requireAdmin(request);
  if (error) return error;

  await dbConnect();
  const { id } = await params;

  try {
    const session = await Session.findById(id).lean();
    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    const user = await User.findById(session.userId).select('name email').lean();
    
    return NextResponse.json({
      session: {
        ...session,
        id: session._id.toString(),
        userName: user?.name || 'Unknown',
        userEmail: user?.email || '',
      }
    });
  } catch (err) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
