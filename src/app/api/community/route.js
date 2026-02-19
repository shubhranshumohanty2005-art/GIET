import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import CommunityPost from '@/models/CommunityPost';
import User from '@/models/User';
import { getUserIdFromRequest } from '@/lib/auth';

// GET — paginated feed
export async function GET(request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const tag = searchParams.get('tag');

    const filter = tag ? { tags: tag } : {};
    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      CommunityPost.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      CommunityPost.countDocuments(filter),
    ]);

    // Get current user id if authenticated (for checking likes)
    const userId = getUserIdFromRequest(request);

    return NextResponse.json({
      success: true,
      posts: posts.map(p => ({
        id: p._id.toString(),
        authorName: p.authorName,
        authorId: p.userId.toString(),
        content: p.content,
        tags: p.tags,
        likesCount: p.likes.length,
        liked: userId ? p.likes.some(l => l.toString() === userId) : false,
        comments: p.comments.map(c => ({
          id: c._id.toString(),
          authorName: c.authorName,
          text: c.text,
          createdAt: c.createdAt,
        })),
        createdAt: p.createdAt,
      })),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Community GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST — create post
export async function POST(request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await dbConnect();

    const user = await User.findById(userId);
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const { content, tags } = await request.json();
    if (!content || !content.trim()) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }

    const post = await CommunityPost.create({
      userId,
      authorName: user.name,
      content: content.trim(),
      tags: tags || [],
    });

    return NextResponse.json({
      success: true,
      post: {
        id: post._id.toString(),
        authorName: post.authorName,
        authorId: post.userId.toString(),
        content: post.content,
        tags: post.tags,
        likesCount: 0,
        liked: false,
        comments: [],
        createdAt: post.createdAt,
      },
    });
  } catch (error) {
    console.error('Community POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
