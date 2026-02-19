import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import mongoose from 'mongoose';

// POST — log an interview alert and push notification to all admins
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, userName, alertType, message, sessionId } = body;

    await dbConnect();
    const db = mongoose.connection.db;

    // Store the alert in a dedicated collection
    const alert = {
      userId: userId || 'unknown',
      userName: userName || 'Unknown User',
      alertType: alertType || 'general',
      message: message || 'Unknown alert',
      sessionId: sessionId || null,
      timestamp: new Date(),
      read: false,
    };

    await db.collection('interview_alerts').insertOne(alert);

    return NextResponse.json({ success: true, alert });
  } catch (error) {
    console.error('Failed to save interview alert:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET — fetch all alerts (admin only)
export async function GET(request) {
  try {
    await dbConnect();
    const db = mongoose.connection.db;

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const unreadOnly = searchParams.get('unread') === 'true';

    const filter = unreadOnly ? { read: false } : {};

    const alerts = await db
      .collection('interview_alerts')
      .find(filter)
      .sort({ timestamp: -1 })
      .limit(limit)
      .toArray();

    return NextResponse.json({ alerts });
  } catch (error) {
    console.error('Failed to fetch interview alerts:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
