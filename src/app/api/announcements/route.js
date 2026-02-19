import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Announcement from '@/models/Announcement';

// GET — Fetch active announcements for users
// Publicly accessible (or protected by middleware)
export async function GET() {
  await dbConnect();
  // Fetch active announcements, sorted by newest
  const announcements = await Announcement.find({ isActive: true })
    .sort({ createdAt: -1 })
    .limit(5);
  
  return NextResponse.json({ announcements });
}
