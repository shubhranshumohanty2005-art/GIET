import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Company from '@/models/Company';
import { getUserIdFromRequest, requireAdmin } from '@/lib/auth';

// GET — Fetch companies (all users)
export async function GET(request) {
  const userId = getUserIdFromRequest(request);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await dbConnect();
  const companies = await Company.find().sort({ name: 1 }).lean();

  return NextResponse.json({
    companies: companies.map(c => ({
      id: c._id.toString(),
      name: c.name,
      logo: c.logo,
      color: c.color,
      rounds: c.rounds,
      difficulty: c.difficulty,
      interviewStyle: c.interviewStyle,
      culture: c.culture,
      techStack: c.techStack,
      sampleQuestions: c.sampleQuestions,
    })),
  });
}

// POST — Add company (admin only)
export async function POST(request) {
  const { auth, error } = await requireAdmin(request);
  if (error) return error;

  await dbConnect();
  const body = await request.json();

  const company = await Company.create({
    name: body.name,
    logo: body.logo || '🏢',
    color: body.color || '#6366f1',
    rounds: body.rounds || [],
    difficulty: body.difficulty || 'Medium',
    interviewStyle: body.interviewStyle || '',
    culture: body.culture || '',
    techStack: body.techStack || [],
    sampleQuestions: body.sampleQuestions || [],
    createdBy: auth.userId,
  });

  return NextResponse.json({ success: true, company: { id: company._id.toString(), name: company.name } }, { status: 201 });
}

// PUT — Edit company (admin only)
export async function PUT(request) {
  const { auth, error } = await requireAdmin(request);
  if (error) return error;

  await dbConnect();
  const body = await request.json();
  const { id, ...updateData } = body;

  if (!id) {
    return NextResponse.json({ error: 'Company ID is required' }, { status: 400 });
  }

  const company = await Company.findByIdAndUpdate(id, updateData, { new: true });
  if (!company) {
    return NextResponse.json({ error: 'Company not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, company: { id: company._id.toString(), name: company.name } });
}

// DELETE — Delete company (admin only)
export async function DELETE(request) {
  const { auth, error } = await requireAdmin(request);
  if (error) return error;

  await dbConnect();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'Company ID is required' }, { status: 400 });
  }

  const company = await Company.findByIdAndDelete(id);
  if (!company) {
    return NextResponse.json({ error: 'Company not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
