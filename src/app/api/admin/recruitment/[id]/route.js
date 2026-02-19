import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import mongoose from 'mongoose';
import { ObjectId } from 'mongodb';

// PUT — Update a job posting
export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    delete body._id; // Prevent updating _id

    await dbConnect();
    const db = mongoose.connection.db;

    const result = await db.collection('job_postings').updateOne(
      { _id: new ObjectId(id) },
      { $set: { ...body, updatedAt: new Date() } }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to update job:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE — Delete a job posting (and optionally its candidates)
export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    await dbConnect();
    const db = mongoose.connection.db;

    await db.collection('job_postings').deleteOne({ _id: new ObjectId(id) });
    // Optional: Delete associated candidates? Or keep them as loose records?
    // For now, let's keep candidates but unlink them (or just leave jobId pointing to nothing)
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete job:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET — Fetch single job details
export async function GET(request, { params }) {
  try {
    const { id } = params;
    await dbConnect();
    const db = mongoose.connection.db;

    const job = await db.collection('job_postings').findOne({ _id: new ObjectId(id) });
    
    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    return NextResponse.json({ job });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
