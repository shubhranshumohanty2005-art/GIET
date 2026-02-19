import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Announcement from '@/models/Announcement';
import { requireAdmin } from '@/lib/auth';

// GET — Fetch all announcements (Admin sees all, Users see active)
// Actually, this route is for Admin management (sees all). Users might use a different one or filtered.
export async function GET(request) {
  const { auth, error } = await requireAdmin(request);
  if (error) return error;

  await dbConnect();
  const announcements = await Announcement.find().sort({ createdAt: -1 });
  return NextResponse.json({ announcements });
}

// POST — Create a new announcement (Admin only)
export async function POST(request) {
  const { auth, error } = await requireAdmin(request);
  if (error) return error;

  await dbConnect();
  const body = await request.json();

  if (!body.title || !body.message) {
    return NextResponse.json({ error: 'Title and message are required' }, { status: 400 });
  }

  const announcement = await Announcement.create({
    ...body,
    createdBy: auth.userId,
  });

  return NextResponse.json({ success: true, announcement }, { status: 201 });
}
