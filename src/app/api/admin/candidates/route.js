import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import mongoose from 'mongoose';
import { ObjectId } from 'mongodb';

// GET — Fetch candidates for a specific job or all candidates
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const jobId = searchParams.get('jobId');

    await dbConnect();
    const db = mongoose.connection.db;

    const filter = jobId ? { jobId } : {};
    const candidates = await db
      .collection('candidates')
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ candidates });
  } catch (error) {
    console.error('Failed to fetch candidates:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST — Add a candidate to a job
export async function POST(request) {
  try {
    const body = await request.json();
    const { jobId, name, email, phone, status, stage, notes, resumeUrl, linkedUserId } = body;

    if (!jobId || !name || !email) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    await dbConnect();
    const db = mongoose.connection.db;

    const newCandidate = {
      jobId,
      name,
      email,
      phone: phone || '',
      status: status || 'Active',
      stage: stage || 'Applied', // Applied, Screening, Interview, Offer, Hired, Rejected
      notes: notes || '',
      resumeUrl: resumeUrl || '',
      linkedUserId: linkedUserId || null, // If they are checking a platform user
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection('candidates').insertOne(newCandidate);
    
    return NextResponse.json({ success: true, candidate: { ...newCandidate, _id: result.insertedId } });
  } catch (error) {
    console.error('Failed to add candidate:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
