import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Checklist from '@/models/Checklist';
import { getUserIdFromRequest } from '@/lib/auth';

// GET — fetch user's checklists
export async function GET(request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await dbConnect();
    const checklists = await Checklist.find({ userId }).sort({ updatedAt: -1 }).lean();

    return NextResponse.json({
      success: true,
      checklists: checklists.map(c => ({
        id: c._id.toString(),
        title: c.title,
        color: c.color,
        items: c.items.map(item => ({
          id: item._id.toString(),
          text: item.text,
          completed: item.completed,
        })),
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
      })),
    });
  } catch (error) {
    console.error('Checklist GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST — create new checklist
export async function POST(request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await dbConnect();
    const { title, items, color } = await request.json();

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const checklist = await Checklist.create({
      userId,
      title,
      items: (items || []).map(i => ({ text: i.text || i, completed: false })),
      color: color || '#6366f1',
    });

    return NextResponse.json({
      success: true,
      checklist: {
        id: checklist._id.toString(),
        title: checklist.title,
        color: checklist.color,
        items: checklist.items.map(item => ({
          id: item._id.toString(),
          text: item.text,
          completed: item.completed,
        })),
        createdAt: checklist.createdAt,
      },
    });
  } catch (error) {
    console.error('Checklist POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PATCH — update checklist (toggle item, add item, update title)
export async function PATCH(request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await dbConnect();
    const { checklistId, action, itemId, text, title, color } = await request.json();

    if (!checklistId) {
      return NextResponse.json({ error: 'checklistId is required' }, { status: 400 });
    }

    const checklist = await Checklist.findOne({ _id: checklistId, userId });
    if (!checklist) {
      return NextResponse.json({ error: 'Checklist not found' }, { status: 404 });
    }

    switch (action) {
      case 'toggleItem': {
        const item = checklist.items.id(itemId);
        if (item) item.completed = !item.completed;
        break;
      }
      case 'addItem': {
        checklist.items.push({ text: text || 'New item', completed: false });
        break;
      }
      case 'removeItem': {
        checklist.items.pull({ _id: itemId });
        break;
      }
      case 'updateTitle': {
        if (title) checklist.title = title;
        if (color) checklist.color = color;
        break;
      }
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    await checklist.save();

    return NextResponse.json({
      success: true,
      checklist: {
        id: checklist._id.toString(),
        title: checklist.title,
        color: checklist.color,
        items: checklist.items.map(item => ({
          id: item._id.toString(),
          text: item.text,
          completed: item.completed,
        })),
      },
    });
  } catch (error) {
    console.error('Checklist PATCH error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE — remove checklist
export async function DELETE(request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const checklistId = searchParams.get('id');

    if (!checklistId) {
      return NextResponse.json({ error: 'Checklist id is required' }, { status: 400 });
    }

    await dbConnect();
    const result = await Checklist.findOneAndDelete({ _id: checklistId, userId });

    if (!result) {
      return NextResponse.json({ error: 'Checklist not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Checklist DELETE error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
