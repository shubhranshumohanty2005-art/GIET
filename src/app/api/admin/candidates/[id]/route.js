import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import mongoose from 'mongoose';
import { ObjectId } from 'mongodb';

// PUT — Update candidate stage, status, or notes
export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    delete body._id; 

    await dbConnect();
    const db = mongoose.connection.db;

    const result = await db.collection('candidates').updateOne(
      { _id: new ObjectId(id) },
      { $set: { ...body, updatedAt: new Date() } }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: 'Candidate not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to update candidate:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE — Remove a candidate
export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    await dbConnect();
    const db = mongoose.connection.db;

    await db.collection('candidates').deleteOne({ _id: new ObjectId(id) });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
