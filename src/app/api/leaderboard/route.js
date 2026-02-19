import { NextResponse } from 'next/server';
import { getUserIdFromRequest } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

export async function GET(request) {
  try {
    await dbConnect();

    // Get top 50 users by XP, including relevant stats
    const users = await User.find({})
      .select('name xp level streak totalSessions avgScore categoryScores')
      .sort({ xp: -1 })
      .limit(50)
      .lean();

    // Build leaderboard with ranks
    const leaderboard = users.map((user, index) => ({
      rank: index + 1,
      name: user.name || 'Anonymous',
      initials: (user.name || 'A').split(' ').map(n => n[0]).join('').toUpperCase(),
      xp: user.xp || 0,
      level: user.level || 1,
      streak: user.streak || 0,
      totalSessions: user.totalSessions || 0,
      avgScore: user.avgScore || 0,
    }));

    // Get current user's rank
    let currentUserRank = null;
    try {
      const userId = getUserIdFromRequest(request);
      if (userId) {
        const currentUser = await User.findById(userId).select('name xp level streak totalSessions avgScore').lean();
        if (currentUser) {
          const userAbove = await User.countDocuments({ xp: { $gt: currentUser.xp || 0 } });
          currentUserRank = {
            rank: userAbove + 1,
            name: currentUser.name || 'You',
            xp: currentUser.xp || 0,
            level: currentUser.level || 1,
            streak: currentUser.streak || 0,
            totalSessions: currentUser.totalSessions || 0,
            avgScore: currentUser.avgScore || 0,
          };
        }
      }
    } catch { /* Not authenticated — that's fine */ }

    return NextResponse.json({ leaderboard, currentUserRank });
  } catch (error) {
    console.error('Leaderboard error:', error);
    return NextResponse.json({ error: 'Failed to load leaderboard' }, { status: 500 });
  }
}
