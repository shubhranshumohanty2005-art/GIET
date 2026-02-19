import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import RoomChat from '@/models/RoomChat';
import User from '@/models/User';
import { getUserIdFromRequest } from '@/lib/auth';

// GET — Fetch messages for a room (supports polling with ?after=timestamp)
export async function GET(request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const roomId = parseInt(searchParams.get('roomId'), 10);
    const after = searchParams.get('after');

    if (!roomId) {
      return NextResponse.json({ error: 'roomId is required' }, { status: 400 });
    }

    await dbConnect();

    const chat = await RoomChat.findOne({ roomId }).lean();

    if (!chat || !chat.messages?.length) {
      return NextResponse.json({ success: true, messages: [] });
    }

    let messages = chat.messages;

    // If 'after' timestamp is provided, only return newer messages
    if (after) {
      const afterDate = new Date(after);
      messages = messages.filter(m => new Date(m.timestamp) > afterDate);
    }

    return NextResponse.json({
      success: true,
      messages: messages.map(m => ({
        id: m._id.toString(),
        userId: m.userId.toString(),
        userName: m.userName,
        text: m.text,
        timestamp: m.timestamp,
      })),
    });
  } catch (error) {
    console.error('Room chat GET error:', error);
    return NextResponse.json({ error: 'Failed to load messages' }, { status: 500 });
  }
}

// POST — Send a message to a room
export async function POST(request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { roomId, text } = await request.json();

    if (!roomId || !text?.trim()) {
      return NextResponse.json({ error: 'roomId and text are required' }, { status: 400 });
    }

    if (text.length > 500) {
      return NextResponse.json({ error: 'Message too long (max 500 chars)' }, { status: 400 });
    }

    await dbConnect();

    // Get user name
    const user = await User.findById(userId).lean();
    const userName = user?.name || 'Anonymous';

    // Find or create room chat
    let chat = await RoomChat.findOne({ roomId });
    if (!chat) {
      chat = new RoomChat({ roomId, messages: [] });
    }

    // Cap messages at 500 per room — remove oldest if needed
    if (chat.messages.length >= 500) {
      chat.messages = chat.messages.slice(-400);
    }

    const newMsg = {
      userId,
      userName,
      text: text.trim(),
      timestamp: new Date(),
    };

    chat.messages.push(newMsg);
    await chat.save();

    const saved = chat.messages[chat.messages.length - 1];

    return NextResponse.json({
      success: true,
      message: {
        id: saved._id.toString(),
        userId: saved.userId.toString(),
        userName: saved.userName,
        text: saved.text,
        timestamp: saved.timestamp,
      },
    });
  } catch (error) {
    console.error('Room chat POST error:', error);
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
  }
}

// DELETE — Clear room chat
export async function DELETE(request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const roomId = parseInt(searchParams.get('roomId'), 10);

    if (!roomId) {
      return NextResponse.json({ error: 'roomId is required' }, { status: 400 });
    }

    await dbConnect();
    await RoomChat.deleteOne({ roomId });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Room chat DELETE error:', error);
    return NextResponse.json({ error: 'Failed to clear chat' }, { status: 500 });
  }
}
