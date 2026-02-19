import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Question from '@/models/Question';
import { getUserIdFromRequest, requireAdmin } from '@/lib/auth';

// GET — Fetch questions (all users)
export async function GET(request) {
  const userId = getUserIdFromRequest(request);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await dbConnect();

  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category') || '';
  const difficulty = searchParams.get('difficulty') || '';
  const search = searchParams.get('search') || '';

  const filter = {};
  if (category) filter.category = category;
  if (difficulty) filter.difficulty = difficulty;
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } },
    ];
  }

  const questions = await Question.find(filter).sort({ createdAt: -1 }).lean();

  return NextResponse.json({
    questions: questions.map(q => ({
      id: q._id.toString(),
      title: q.title,
      category: q.category,
      difficulty: q.difficulty,
      industry: q.industry,
      hint: q.hint,
      answer: q.answer,
      tags: q.tags,
    })),
  });
}

// POST — Add question (admin only)
export async function POST(request) {
  const { auth, error } = await requireAdmin(request);
  if (error) return error;

  await dbConnect();
  const body = await request.json();

  const question = await Question.create({
    title: body.title,
    category: body.category,
    difficulty: body.difficulty,
    industry: body.industry || 'General',
    hint: body.hint || '',
    answer: body.answer || '',
    tags: body.tags || [],
    createdBy: auth.userId,
  });

  return NextResponse.json({ success: true, question: { id: question._id.toString(), ...body } }, { status: 201 });
}

// PUT — Edit question (admin only)
export async function PUT(request) {
  const { auth, error } = await requireAdmin(request);
  if (error) return error;

  await dbConnect();
  const body = await request.json();
  const { id, ...updateData } = body;

  if (!id) {
    return NextResponse.json({ error: 'Question ID is required' }, { status: 400 });
  }

  const question = await Question.findByIdAndUpdate(id, updateData, { new: true });
  if (!question) {
    return NextResponse.json({ error: 'Question not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, question: { id: question._id.toString(), title: question.title } });
}

// DELETE — Delete question (admin only)
export async function DELETE(request) {
  const { auth, error } = await requireAdmin(request);
  if (error) return error;

  await dbConnect();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'Question ID is required' }, { status: 400 });
  }

  const question = await Question.findByIdAndDelete(id);
  if (!question) {
    return NextResponse.json({ error: 'Question not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
