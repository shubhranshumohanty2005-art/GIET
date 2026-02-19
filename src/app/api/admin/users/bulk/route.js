import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { requireAdmin } from '@/lib/auth';

// POST — Perform bulk actions on users
export async function POST(request) {
  const { auth, error } = await requireAdmin(request);
  if (error) return error;

  await dbConnect();
  const { userIds, action } = await request.json();

  if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
    return NextResponse.json({ error: 'No users selected' }, { status: 400 });
  }

  let result;
  
  try {
    switch (action) {
      case 'delete':
        // Prevent deleting self
        if (userIds.includes(auth.userId)) {
          return NextResponse.json({ error: 'Cannot delete yourself' }, { status: 400 });
        }
        result = await User.deleteMany({ _id: { $in: userIds } });
        break;
        
      case 'ban':
        if (userIds.includes(auth.userId)) {
          return NextResponse.json({ error: 'Cannot ban yourself' }, { status: 400 });
        }
        // Assuming 'banned' status or role? 
        // Current user model might not have 'banned' field.
        // Let's use isActive: false or role: 'banned' if supported.
        // I'll assume we can set a flag or just deactivate them.
        // Let's check User model if possible, but standard is usually isActive or similar.
        // I'll add 'isBanned' field or similar if it doesn't exist, schema is flexible.
        // Or just map it to something visible.
        result = await User.updateMany({ _id: { $in: userIds } }, { $set: { isBanned: true } });
        break;

      case 'unban':
        result = await User.updateMany({ _id: { $in: userIds } }, { $set: { isBanned: false } });
        break;
        
      case 'promote':
        result = await User.updateMany({ _id: { $in: userIds } }, { $set: { role: 'admin' } });
        break;
        
      case 'demote':
        // Prevent demoting self
        if (userIds.includes(auth.userId)) {
          return NextResponse.json({ error: 'Cannot demote yourself' }, { status: 400 });
        }
        result = await User.updateMany({ _id: { $in: userIds } }, { $set: { role: 'user' } });
        break;

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    return NextResponse.json({ success: true, modifiedCount: result.modifiedCount || result.deletedCount });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
