import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import mongoose from 'mongoose';
import { ObjectId } from 'mongodb';

// GET — Fetch all job postings and candidate counts
export async function GET(request) {
  try {
    await dbConnect();
    const db = mongoose.connection.db;

    const jobs = await db
      .collection('job_postings')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    // Get candidate counts for each job
    const jobIds = jobs.map(j => j._id.toString());
    const candidates = await db
      .collection('candidates')
      .aggregate([
        { $match: { jobId: { $in: jobIds } } },
        { $group: { _id: '$jobId', count: { $sum: 1 } } }
      ])
      .toArray();

    const candidateMap = {};
    candidates.forEach(c => { candidateMap[c._id] = c.count; });

    const jobsWithCounts = jobs.map(j => ({
      ...j,
      candidateCount: candidateMap[j._id.toString()] || 0
    }));

    return NextResponse.json({ jobs: jobsWithCounts });
  } catch (error) {
    console.error('Failed to fetch jobs:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST — Create a new job posting
export async function POST(request) {
  try {
    const body = await request.json();
    const { title, department, location, type, description, requirements, salaryRange, status } = body;

    if (!title || !department || !location) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    await dbConnect();
    const db = mongoose.connection.db;

    const newJob = {
      title,
      department,
      location,
      type: type || 'Full-time',
      description: description || '',
      requirements: requirements || '',
      salaryRange: salaryRange || '',
      status: status || 'Open',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection('job_postings').insertOne(newJob);
    
    return NextResponse.json({ success: true, job: { ...newJob, _id: result.insertedId } });
  } catch (error) {
    console.error('Failed to create job:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
