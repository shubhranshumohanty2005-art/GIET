import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Announcement from '@/models/Announcement';
import { requireAdmin } from '@/lib/auth';

// DELETE — Delete an announcement
export async function DELETE(request, { params }) {
  const { auth, error } = await requireAdmin(request);
  if (error) return error;

  await dbConnect();
  const { id } = params;

  await Announcement.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}

// PUT — Toggle active status
export async function PUT(request, { params }) {
  const { auth, error } = await requireAdmin(request);
  if (error) return error;

  await dbConnect();
  const { id } = params;
  const body = await request.json();

  const announcement = await Announcement.findByIdAndUpdate(id, body, { new: true });
  return NextResponse.json({ success: true, announcement });
}
