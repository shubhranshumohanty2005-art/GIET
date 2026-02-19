import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Session from '@/models/Session';
import { requireAdmin } from '@/lib/auth';

// GET — Platform-wide stats (admin only)
export async function GET(request) {
  const { auth, error } = await requireAdmin(request);
  if (error) return error;

  await dbConnect();

  const totalUsers = await User.countDocuments();
  const totalAdmins = await User.countDocuments({ role: 'admin' });
  const totalSessions = await Session.countDocuments();

  // Active today
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const activeToday = await User.countDocuments({ lastActiveDate: { $gte: todayStart } });

  // Average score across all sessions
  const scoreAgg = await Session.aggregate([
    { $group: { _id: null, avgScore: { $avg: '$score' }, totalDuration: { $sum: '$duration' } } },
  ]);
  const avgScore = scoreAgg[0]?.avgScore || 0;

  // User growth (last 7 days)
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const newUsersThisWeek = await User.countDocuments({ createdAt: { $gte: sevenDaysAgo } });

  // Recent sessions (last 10)
  const recentSessions = await Session.find()
    .sort({ date: -1 })
    .limit(10)
    .lean();

  // Enrich with user names
  const userIds = [...new Set(recentSessions.map(s => s.userId))];
  const users = await User.find({ _id: { $in: userIds } }).select('name email').lean();
  const userMap = {};
  users.forEach(u => { userMap[u._id.toString()] = u; });

  // Category performance aggregated
  const allUsers = await User.find().select('categoryScores').lean();
  const categoryTotals = {};
  const categoryCounts = {};
  allUsers.forEach(u => {
    if (u.categoryScores) {
      const scores = u.categoryScores instanceof Map
        ? Object.fromEntries(u.categoryScores)
        : (typeof u.categoryScores === 'object' ? u.categoryScores : {});
      for (const [cat, score] of Object.entries(scores)) {
        categoryTotals[cat] = (categoryTotals[cat] || 0) + score;
        categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
      }
    }
  });
  const categoryPerformance = {};
  for (const cat of Object.keys(categoryTotals)) {
    categoryPerformance[cat] = Math.round(categoryTotals[cat] / categoryCounts[cat]);
  }

  // ── New Analytics Data ──

  // 1. User Growth (Last 6 Months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  const userGrowth = await User.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  // 2. Session Activity (Last 14 Days)
  const fourteenDaysAgo = new Date();
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
  const sessionActivity = await Session.aggregate([
    { $match: { date: { $gte: fourteenDaysAgo } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
        count: { $sum: 1 },
        avgScore: { $avg: "$score" }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  // 3. Score Distribution
  const scoreDistribution = await Session.aggregate([
    {
      $bucket: {
        groupBy: "$score",
        boundaries: [0, 20, 40, 60, 80, 101],
        default: "Other",
        output: { count: { $sum: 1 } }
      }
    }
  ]);

  return NextResponse.json({
    totalUsers,
    totalAdmins,
    totalSessions,
    activeToday,
    avgScore: Math.round(avgScore),
    newUsersThisWeek,
    categoryPerformance,
    userGrowth,
    sessionActivity,
    scoreDistribution,
    recentSessions: recentSessions.map(s => ({
      id: s._id.toString(),
      userId: s.userId,
      userName: userMap[s.userId]?.name || 'Unknown',
      userEmail: userMap[s.userId]?.email || '',
      date: s.date?.toISOString?.() || s.date,
      type: s.type,
      score: s.score,
      duration: s.duration,
    })),
  });
}
