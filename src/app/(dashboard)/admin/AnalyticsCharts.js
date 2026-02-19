'use client';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'];

export default function AnalyticsCharts({ stats }) {
  if (!stats) return null;

  // Transform Score Distribution for Pie Chart
  // Expected format from API: [{ _id: 0, count: 5 }, { _id: 20, count: 8 }...]
  // _id is the lower bound of the bucket (0, 20, 40, 60, 80)
  const scoreData = [
    { name: '0-20%', value: 0 },
    { name: '21-40%', value: 0 },
    { name: '41-60%', value: 0 },
    { name: '61-80%', value: 0 },
    { name: '81-100%', value: 0 },
  ];
  
  (stats.scoreDistribution || []).forEach(item => {
    // MongoDB $bucket output: _id is lower bound
    let index = -1;
    if (item._id === 0) index = 0;
    else if (item._id === 20) index = 1;
    else if (item._id === 40) index = 2;
    else if (item._id === 60) index = 3;
    else if (item._id === 80) index = 4;
    
    if (index !== -1) scoreData[index].value = item.count;
  });

  // Prepare User Growth Data
  // API: [{ _id: "2023-10", count: 12 }, ...]
  const userGrowthData = (stats.userGrowth || []).map(item => ({
    date: item._id,
    users: item.count
  }));

  // Prepare Session Activity Data
  // API: [{ _id: "2023-10-25", count: 5, avgScore: 75 }, ...]
  const sessionData = (stats.sessionActivity || []).map(item => ({
    date: new Date(item._id).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    sessions: item.count,
    score: Math.round(item.avgScore)
  }));

  return (
    <div className="grid grid-2" style={{ gap: '1.5rem', marginBottom: '2rem' }}>
      
      {/* User Growth Chart */}
      <div className="glass-card" style={{ padding: '1.5rem', minHeight: 400 }}>
        <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem', fontWeight: 600 }}>User Growth (Last 6 Months)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={userGrowthData}>
            <defs>
              <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={12} tickLine={false} />
            <YAxis stroke="var(--text-secondary)" fontSize={12} tickLine={false} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
              itemStyle={{ color: '#e2e8f0' }}
            />
            <Area type="monotone" dataKey="users" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorUsers)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Session Activity Chart */}
      <div className="glass-card" style={{ padding: '1.5rem', minHeight: 400 }}>
        <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem', fontWeight: 600 }}>Daily Sessions & Avg Score (14 Days)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={sessionData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
            <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={12} tickLine={false} />
            <YAxis yAxisId="left" orientation="left" stroke="var(--text-secondary)" fontSize={12} tickLine={false} />
            <YAxis yAxisId="right" orientation="right" stroke="#10b981" fontSize={12} tickLine={false} domain={[0, 100]} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
            />
            <Legend wrapperStyle={{ paddingTop: '10px' }} />
            <Bar yAxisId="left" dataKey="sessions" name="Sessions" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={20} />
            <Line yAxisId="right" type="monotone" dataKey="score" name="Avg Score" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Score Distribution Pie Chart */}
      <div className="glass-card" style={{ padding: '1.5rem', minHeight: 350 }}>
        <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem', fontWeight: 600 }}>Interview Score Distribution</h3>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={scoreData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {scoreData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                 contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
              />
              <Legend layout="vertical" verticalAlign="middle" align="right" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Performance Radar/Bar (using existing data) */}
      <div className="glass-card" style={{ padding: '1.5rem', minHeight: 350 }}>
        <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem', fontWeight: 600 }}>Category Performance</h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart layout="vertical" data={Object.entries(stats.categoryPerformance || {}).map(([name, score]) => ({ name, score }))}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" horizontal={false} />
            <XAxis type="number" domain={[0, 100]} stroke="var(--text-secondary)" fontSize={12} tickLine={false} />
            <YAxis dataKey="name" type="category" width={100} stroke="var(--text-secondary)" fontSize={12} tickLine={false} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
            />
            <Bar dataKey="score" name="Avg Score" fill="#f59e0b" radius={[0, 4, 4, 0]} barSize={20} >
               {
                  Object.entries(stats.categoryPerformance || {}).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry[1] >= 80 ? '#10b981' : entry[1] >= 60 ? '#f59e0b' : '#ef4444'} />
                  ))
               }
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
}
