import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import CommunityPost from '@/models/CommunityPost';
import User from '@/models/User';
import { getUserIdFromRequest } from '@/lib/auth';

// PATCH — toggle like or add comment
export async function PATCH(request, { params }) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await dbConnect();

    const { id } = await params;
    const { action, text } = await request.json();

    const post = await CommunityPost.findById(id);
    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 });

    if (action === 'like') {
      const idx = post.likes.findIndex(l => l.toString() === userId);
      if (idx >= 0) {
        post.likes.splice(idx, 1);
      } else {
        post.likes.push(userId);
      }
    } else if (action === 'comment') {
      if (!text || !text.trim()) {
        return NextResponse.json({ error: 'Comment text is required' }, { status: 400 });
      }
      const user = await User.findById(userId);
      post.comments.push({
        userId,
        authorName: user?.name || 'Anonymous',
        text: text.trim(),
      });
    } else {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    await post.save();

    return NextResponse.json({
      success: true,
      likesCount: post.likes.length,
      liked: post.likes.some(l => l.toString() === userId),
      comments: post.comments.map(c => ({
        id: c._id.toString(),
        authorName: c.authorName,
        text: c.text,
        createdAt: c.createdAt,
      })),
    });
  } catch (error) {
    console.error('Community PATCH error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE — delete own post
export async function DELETE(request, { params }) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await dbConnect();

    const { id } = await params;
    const result = await CommunityPost.findOneAndDelete({ _id: id, userId });

    if (!result) {
      return NextResponse.json({ error: 'Post not found or not yours' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Community DELETE error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
