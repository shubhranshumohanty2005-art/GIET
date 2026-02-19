'use client';
import { useState, useEffect } from 'react';
import { useApp } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Users, BarChart3, Clock, TrendingUp, Shield, Search,
  ChevronLeft, ChevronRight, Crown, Trash2, Eye, Activity, AlertTriangle, Bell, RefreshCw,
  Briefcase, Plus, MoreHorizontal, FileText, CheckCircle, XCircle, Megaphone
} from 'lucide-react';
import AlertsPanel from './AlertsPanel';
import AnalyticsCharts from './AnalyticsCharts';
import SessionDetailView from './SessionDetailView';
import AnnouncementsPanel from './AnnouncementsPanel';

export default function AdminDashboardPage() {
  const { state } = useApp();
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');

  // Check URL query param for initial tab
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialTab = params.get('tab');
    if (initialTab && ['overview', 'users', 'sessions', 'alerts', 'recruitment'].includes(initialTab)) {
      setTab(initialTab);
    }
  }, []);

  // Redirect non-admins
  useEffect(() => {
    if (state.user?.role && state.user.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [state.user?.role, router]);

  // Load stats
  useEffect(() => {
    fetch('/api/admin/stats')
      .then(r => r.json())
      .then(data => { setStats(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  // Load users
  useEffect(() => {
    const params = new URLSearchParams({ page, limit: 10, search });
    fetch(`/api/admin/users?${params}`)
      .then(r => r.json())
      .then(data => { setUsers(data.users || []); setTotalUsers(data.total || 0); });
  }, [page, search]);

  const changeRole = async (userId, newRole) => {
    await fetch('/api/admin/users', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, role: newRole }),
    });
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
  };

  const deleteUser = async (userId, email) => {
    if (!confirm(`Delete user ${email}? This cannot be undone.`)) return;
    await fetch(`/api/admin/users/${userId}`, { method: 'DELETE' });
    setUsers(prev => prev.filter(u => u.id !== userId));
    setTotalUsers(prev => prev - 1);
  };

  // Bulk Actions
  const [selectedUsers, setSelectedUsers] = useState(new Set());
  const [bulkActionLoading, setBulkActionLoading] = useState(false);

  const toggleUser = (id) => {
    const newSet = new Set(selectedUsers);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedUsers(newSet);
  };

  const toggleAll = () => {
    if (selectedUsers.size === users.length) setSelectedUsers(new Set());
    else setSelectedUsers(new Set(users.map(u => u.id)));
  };

  const handleBulkAction = async (action) => {
    if (!confirm(`Are you sure you want to ${action} ${selectedUsers.size} users?`)) return;
    setBulkActionLoading(true);
    try {
      const res = await fetch('/api/admin/users/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userIds: Array.from(selectedUsers), action }),
      });
      const data = await res.json();
      if (res.ok) {
        alert(`Successfully processed ${data.modifiedCount} users.`);
        setSelectedUsers(new Set());
        // Reload users
        const params = new URLSearchParams({ page, limit: 10, search });
        const r = await fetch(`/api/admin/users?${params}`);
        const d = await r.json();
        setUsers(d.users || []);
        setTotalUsers(d.total || 0);
      } else {
        alert(data.error || 'Operation failed');
      }
    } catch (e) {
      alert('Error performing bulk action');
    }
    setBulkActionLoading(false);
  };

  if (state.user?.role !== 'admin') return null;

  const kpis = stats ? [
    { label: 'Total Users', value: stats.totalUsers, icon: <Users size={20} />, color: '#6366f1' },
    { label: 'Active Today', value: stats.activeToday, icon: <Activity size={20} />, color: '#10b981' },
    { label: 'Total Sessions', value: stats.totalSessions, icon: <Clock size={20} />, color: '#f59e0b' },
    { label: 'Avg Score', value: `${stats.avgScore}%`, icon: <BarChart3 size={20} />, color: '#06b6d4' },
    { label: 'New This Week', value: stats.newUsersThisWeek, icon: <TrendingUp size={20} />, color: '#8b5cf6' },
    { label: 'Admins', value: stats.totalAdmins, icon: <Shield size={20} />, color: '#ef4444' },
  ] : [];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🛡️ Admin Panel</h1>
        <p className="page-subtitle">Platform management & user monitoring</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: 'var(--space-lg)', overflowX: 'auto', paddingBottom: 4 }}>
        {['overview', 'users', 'sessions', 'alerts', 'recruitment', 'announcements'].map(t => (
          <button key={t} className={`btn ${tab === t ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => setTab(t)} style={{ textTransform: 'capitalize' }}>
            {t === 'alerts' && '🚨 '}
            {t === 'recruitment' && '💼 '}
            {t === 'announcements' && '📣 '}
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="spin" style={{ width: 32, height: 32, border: '3px solid var(--border-subtle)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', margin: '0 auto 1rem' }} />
          Loading admin data...
        </div>
      ) : (
        <>
          {/* Overview Tab */}
          {tab === 'overview' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {/* KPI Cards */}
              <div className="grid grid-3" style={{ gap: 'var(--space-md)', marginBottom: 'var(--space-xl)' }}>
                {kpis.map((kpi, i) => (
                  <motion.div key={i} className="glass-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                    style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: `${kpi.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: kpi.color }}>
                      {kpi.icon}
                    </div>
                    <div>
                      <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{kpi.value}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{kpi.label}</div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Advanced Analytics Charts */}
              <AnalyticsCharts stats={stats} />

              {/* Category Performance */}
              {stats?.categoryPerformance && Object.keys(stats.categoryPerformance).length > 0 && (
                <div className="glass-card" style={{ marginBottom: 'var(--space-xl)' }}>
                  <h3 style={{ fontWeight: 700, marginBottom: '1rem' }}>📊 Category Performance (Platform Avg)</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {Object.entries(stats.categoryPerformance).map(([cat, score]) => (
                      <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span style={{ width: 100, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{cat}</span>
                        <div className="progress-bar" style={{ flex: 1 }}>
                          <div className="progress-fill" style={{ width: `${score}%`, background: score >= 70 ? 'var(--accent-success)' : 'var(--accent-warning)' }} />
                        </div>
                        <span style={{ fontSize: '0.8rem', fontWeight: 600, width: 40, textAlign: 'right' }}>{score}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Sessions */}
              {stats?.recentSessions?.length > 0 && (
                <div className="glass-card">
                  <h3 style={{ fontWeight: 700, marginBottom: '1rem' }}>⏱️ Recent Sessions (All Users)</h3>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                          <th style={{ textAlign: 'left', padding: '0.5rem', color: 'var(--text-muted)', fontWeight: 600 }}>User</th>
                          <th style={{ textAlign: 'left', padding: '0.5rem', color: 'var(--text-muted)', fontWeight: 600 }}>Type</th>
                          <th style={{ textAlign: 'left', padding: '0.5rem', color: 'var(--text-muted)', fontWeight: 600 }}>Score</th>
                          <th style={{ textAlign: 'left', padding: '0.5rem', color: 'var(--text-muted)', fontWeight: 600 }}>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats.recentSessions.map((s, i) => (
                          <tr key={i} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                            <td style={{ padding: '0.5rem' }}>{s.userName}</td>
                            <td style={{ padding: '0.5rem' }}><span className="badge badge-info">{s.type}</span></td>
                            <td style={{ padding: '0.5rem', fontWeight: 600, color: (s.score || 0) >= 70 ? 'var(--accent-success)' : 'var(--accent-warning)' }}>{s.score || 'N/A'}%</td>
                            <td style={{ padding: '0.5rem', color: 'var(--text-muted)' }}>{s.date ? new Date(s.date).toLocaleDateString() : '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* Users Tab */}
          {tab === 'users' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '1rem' }}>
                  <div style={{ position: 'relative', flex: 1 }}>
                    <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input className="input" placeholder="Search users..." value={search}
                      onChange={e => { setSearch(e.target.value); setPage(1); }}
                      style={{ paddingLeft: 36 }} />
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{totalUsers} users total</span>
                </div>

                {/* Bulk Actions Toolbar */}
                {selectedUsers.size > 0 && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ marginBottom: '1rem', background: 'rgba(99,102,241,0.1)', padding: '0.75rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '1rem', overflow: 'hidden' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--accent-primary)' }}>{selectedUsers.size} selected</span>
                    <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-sm btn-secondary" disabled={bulkActionLoading} onClick={() => handleBulkAction('promote')} title="Promote to Admin"><Crown size={14}/> Promote</button>
                      <button className="btn btn-sm btn-secondary" disabled={bulkActionLoading} onClick={() => handleBulkAction('demote')} title="Demote to User">User</button>
                      <button className="btn btn-sm btn-danger" disabled={bulkActionLoading} onClick={() => handleBulkAction('ban')} title="Ban User" style={{ background: 'rgba(239,68,68,0.2)', color: '#ef4444', border: 'none' }}><XCircle size={14}/> Ban</button>
                      <button className="btn btn-sm btn-danger" disabled={bulkActionLoading} onClick={() => handleBulkAction('delete')} title="Delete User"><Trash2 size={14}/> Delete</button>
                    </div>
                  </motion.div>
                )}

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <th style={{ padding: '0.6rem', width: 40 }}>
                          <input type="checkbox" 
                            checked={users.length > 0 && selectedUsers.size === users.length} 
                            onChange={toggleAll}
                            style={{ cursor: 'pointer' }} 
                          />
                        </th>
                        <th style={{ textAlign: 'left', padding: '0.6rem', color: 'var(--text-muted)', fontWeight: 600 }}>Name</th>
                        <th style={{ textAlign: 'left', padding: '0.6rem', color: 'var(--text-muted)', fontWeight: 600 }}>Email</th>
                        <th style={{ textAlign: 'left', padding: '0.6rem', color: 'var(--text-muted)', fontWeight: 600 }}>Role</th>
                        <th style={{ textAlign: 'left', padding: '0.6rem', color: 'var(--text-muted)', fontWeight: 600 }}>Level</th>
                        <th style={{ textAlign: 'left', padding: '0.6rem', color: 'var(--text-muted)', fontWeight: 600 }}>Sessions</th>
                        <th style={{ textAlign: 'left', padding: '0.6rem', color: 'var(--text-muted)', fontWeight: 600 }}>Avg Score</th>
                        <th style={{ textAlign: 'right', padding: '0.6rem', color: 'var(--text-muted)', fontWeight: 600 }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(u => (
                        <tr key={u.id} style={{ borderBottom: '1px solid var(--border-subtle)', background: selectedUsers.has(u.id) ? 'rgba(99,102,241,0.05)' : 'transparent' }}>
                          <td style={{ padding: '0.6rem' }}>
                            <input type="checkbox" 
                              checked={selectedUsers.has(u.id)} 
                              onChange={() => toggleUser(u.id)}
                              style={{ cursor: 'pointer' }}
                            />
                          </td>
                          <td style={{ padding: '0.6rem', fontWeight: 500 }}>{u.name}</td>
                          <td style={{ padding: '0.6rem', color: 'var(--text-secondary)' }}>{u.email}</td>
                          <td style={{ padding: '0.6rem' }}>
                            <span className={`badge ${u.role === 'admin' ? 'badge-danger' : 'badge-info'}`} style={{ fontSize: '0.65rem' }}>
                              {u.role === 'admin' ? '👑 Admin' : 'User'}
                            </span>
                          </td>
                          <td style={{ padding: '0.6rem' }}>Lv.{u.level || 1}</td>
                          <td style={{ padding: '0.6rem' }}>{u.totalSessions || 0}</td>
                          <td style={{ padding: '0.6rem', fontWeight: 600, color: (u.avgScore || 0) >= 70 ? 'var(--accent-success)' : 'var(--accent-warning)' }}>{u.avgScore || 0}%</td>
                          <td style={{ padding: '0.6rem', textAlign: 'right' }}>
                            <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                              <button className="btn btn-sm btn-secondary" title="View details"
                                onClick={() => router.push(`/admin/users/${u.id}`)}>
                                <Eye size={14} />
                              </button>
                              <button className="btn btn-sm btn-secondary" title={u.role === 'admin' ? 'Demote to user' : 'Promote to admin'}
                                onClick={() => changeRole(u.id, u.role === 'admin' ? 'user' : 'admin')}>
                                <Crown size={14} />
                              </button>
                              <button className="btn btn-sm btn-secondary" title="Delete user"
                                onClick={() => deleteUser(u.id, u.email)}
                                style={{ color: 'var(--accent-danger)' }}>
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalUsers > 10 && (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1rem' }}>
                    <button className="btn btn-sm btn-secondary" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                      <ChevronLeft size={14} /> Prev
                    </button>
                    <span style={{ display: 'flex', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Page {page} of {Math.ceil(totalUsers / 10)}
                    </span>
                    <button className="btn btn-sm btn-secondary" disabled={page >= Math.ceil(totalUsers / 10)} onClick={() => setPage(p => p + 1)}>
                      Next <ChevronRight size={14} />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Sessions Tab */}
          {tab === 'sessions' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <SessionsBrowser />
            </motion.div>
          )}

          {/* Alerts Tab */}
          {tab === 'alerts' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <AlertsPanel />
            </motion.div>
          )}
          {/* Recruitment Tab */}
          {tab === 'recruitment' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <RecruitmentPanel />
            </motion.div>
          )}
          {/* Announcements Tab */}
          {tab === 'announcements' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <AnnouncementsPanel />
            </motion.div>
          )}
        </>
      )}
    </div>
  );
}

function SessionsBrowser() {
  const [sessions, setSessions] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState('');
  const [selectedSessionId, setSelectedSessionId] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams({ page, limit: 15 });
    if (filter) params.set('type', filter);
    fetch(`/api/admin/sessions?${params}`)
      .then(r => r.json())
      .then(data => { setSessions(data.sessions || []); setTotal(data.total || 0); });
  }, [page, filter]);

  return (
    <div className="glass-card">
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', alignItems: 'center' }}>
        <h3 style={{ fontWeight: 700, flex: 1 }}>All Sessions</h3>
        {/* ... filter select ... */}
        <select className="input" style={{ width: 'auto' }} value={filter} onChange={e => { setFilter(e.target.value); setPage(1); }}>
          <option value="">All Types</option>
          <option value="behavioral">Behavioral</option>
          <option value="technical">Technical</option>
          <option value="situational">Situational</option>
          <option value="hr">HR</option>
        </select>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{total} sessions</span>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <th style={{ textAlign: 'left', padding: '0.5rem', color: 'var(--text-muted)' }}>User</th>
              <th style={{ textAlign: 'left', padding: '0.5rem', color: 'var(--text-muted)' }}>Type</th>
              <th style={{ textAlign: 'left', padding: '0.5rem', color: 'var(--text-muted)' }}>Score</th>
              <th style={{ textAlign: 'left', padding: '0.5rem', color: 'var(--text-muted)' }}>Duration</th>
              <th style={{ textAlign: 'left', padding: '0.5rem', color: 'var(--text-muted)' }}>Date</th>
              <th style={{ textAlign: 'right', padding: '0.5rem', color: 'var(--text-muted)' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map(s => (
              <tr key={s.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <td style={{ padding: '0.5rem' }}>{s.userName}</td>
                <td style={{ padding: '0.5rem' }}><span className="badge badge-info">{s.type}</span></td>
                <td style={{ padding: '0.5rem', fontWeight: 600, color: (s.score || 0) >= 70 ? 'var(--accent-success)' : 'var(--accent-warning)' }}>{s.score || 'N/A'}%</td>
                <td style={{ padding: '0.5rem', color: 'var(--text-secondary)' }}>{s.duration || '-'} min</td>
                <td style={{ padding: '0.5rem', color: 'var(--text-muted)' }}>{s.date ? new Date(s.date).toLocaleDateString() : '-'}</td>
                <td style={{ padding: '0.5rem', textAlign: 'right' }}>
                  <button className="btn btn-sm btn-secondary" onClick={() => setSelectedSessionId(s.id)}>
                    <Eye size={14} /> View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {total > 15 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1rem' }}>
          <button className="btn btn-sm btn-secondary" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
            <ChevronLeft size={14} /> Prev
          </button>
          <span style={{ display: 'flex', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Page {page} of {Math.ceil(total / 15)}
          </span>
          <button className="btn btn-sm btn-secondary" disabled={page >= Math.ceil(total / 15)} onClick={() => setPage(p => p + 1)}>
            Next <ChevronRight size={14} />
          </button>
        </div>
      )}

      {selectedSessionId && (
        <SessionDetailView sessionId={selectedSessionId} onClose={() => setSelectedSessionId(null)} />
      )}
    </div>
  );
}


// ── Recruitment Panel ────────────────────────────────────────────
function RecruitmentPanel() {
  const [view, setView] = useState('list'); // list, create, edit, pipeline
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '', department: '', location: '', type: 'Full-time',
    description: '', requirements: '', salaryRange: '', status: 'Open'
  });

  // Load jobs on mount
  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/recruitment');
      const data = await res.json();
      setJobs(data.jobs || []);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const fetchCandidates = async (jobId) => {
    try {
      const res = await fetch(`/api/admin/candidates?jobId=${jobId}`);
      const data = await res.json();
      setCandidates(data.candidates || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateJob = async () => {
    if (!formData.title || !formData.department) return alert('Please fill in required fields');
    try {
      await fetch('/api/admin/recruitment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      fetchJobs();
      setView('list');
      setFormData({ title: '', department: '', location: '', type: 'Full-time', description: '', requirements: '', salaryRange: '', status: 'Open' });
    } catch (e) {
      alert('Failed to create job');
    }
  };

  const handleUpdateJob = async () => {
    if (!selectedJob) return;
    try {
      await fetch(`/api/admin/recruitment/${selectedJob._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      fetchJobs();
      setView('list');
      setSelectedJob(null);
    } catch (e) {
      alert('Failed to update job');
    }
  };

  const handleDeleteJob = async (id) => {
    if (!confirm('Are you sure you want to delete this job posting?')) return;
    try {
      await fetch(`/api/admin/recruitment/${id}`, { method: 'DELETE' });
      fetchJobs();
      if (selectedJob?._id === id) setView('list');
    } catch (e) {
      alert('Failed to delete job');
    }
  };

  const openPipeline = (job) => {
    setSelectedJob(job);
    fetchCandidates(job._id);
    setView('pipeline');
  };

  const updateCandidateStage = async (candidateId, newStage) => {
    // Optimistic update
    setCandidates(prev => prev.map(c => c._id === candidateId ? { ...c, stage: newStage } : c));
    try {
      await fetch(`/api/admin/candidates/${candidateId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: newStage }),
      });
    } catch (e) {
      console.error('Failed to update stage');
      fetchCandidates(selectedJob._id); // Revert on error
    }
  };

  // ── Sub-Views ──

  // 1. Jobs List View
  if (view === 'list') {
    return (
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Job Postings</h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Manage open roles and track candidates</p>
          </div>
          <button className="btn btn-primary" onClick={() => {
            setFormData({ title: '', department: '', location: '', type: 'Full-time', description: '', requirements: '', salaryRange: '', status: 'Open' });
            setView('create');
          }}>
            <Plus size={16} /> New Job Posting
          </button>
        </div>

        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}>Loading jobs...</div>
        ) : jobs.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No job postings yet. Create one to get started!
          </div>
        ) : (
          <div className="grid grid-auto" style={{ gap: '1rem' }}>
            {jobs.map(job => (
              <div key={job._id} style={{
                background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)', padding: '1.25rem', display: 'flex', flexDirection: 'column'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.75rem' }}>
                  <div>
                    <h3 style={{ fontWeight: 600, fontSize: '1.1rem' }}>{job.title}</h3>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{job.department} · {job.location}</div>
                  </div>
                  <span className={`badge ${job.status === 'Open' ? 'badge-success' : 'badge-secondary'}`}>{job.status}</span>
                </div>
                
                <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                   <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Users size={14} /> {job.candidateCount || 0} Candidates</span>
                   <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Clock size={14} /> {new Date(job.createdAt).toLocaleDateString()}</span>
                </div>

                <div style={{ marginTop: 'auto', display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-sm btn-primary" style={{ flex: 1 }} onClick={() => openPipeline(job)}>
                    View Pipeline
                  </button>
                  <button className="btn btn-sm btn-secondary btn-icon" onClick={() => {
                    setSelectedJob(job);
                    setFormData(job);
                    setView('edit');
                  }}>
                    <MoreHorizontal size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 2. Create/Edit Form View
  if (view === 'create' || view === 'edit') {
    return (
      <div className="glass-card" style={{ maxWidth: 800, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          <button className="btn btn-sm btn-ghost btn-icon" onClick={() => setView('list')}><ChevronLeft size={20} /></button>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{view === 'create' ? 'Create New Job' : 'Edit Job Posting'}</h2>
        </div>

        <div className="grid grid-2" style={{ gap: '1rem', marginBottom: '1rem' }}>
          <div className="input-group">
            <label>Job Title</label>
            <input className="input" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="e.g. Senior Frontend Engineer" />
          </div>
          <div className="input-group">
            <label>Department</label>
            <input className="input" value={formData.department} onChange={e => setFormData({ ...formData, department: e.target.value })} placeholder="e.g. Engineering" />
          </div>
          <div className="input-group">
            <label>Location</label>
            <input className="input" value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} placeholder="e.g. Remote / New York" />
          </div>
          <div className="input-group">
            <label>Employment Type</label>
            <select className="input" value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}>
              <option>Full-time</option>
              <option>Part-time</option>
              <option>Contract</option>
              <option>Internship</option>
            </select>
          </div>
          <div className="input-group">
            <label>Salary Range <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 400 }}>(Optional)</span></label>
            <input className="input" value={formData.salaryRange} onChange={e => setFormData({ ...formData, salaryRange: e.target.value })} placeholder="e.g. $120k - $160k" />
          </div>
          <div className="input-group">
            <label>Status</label>
            <select className="input" value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
              <option>Open</option>
              <option>Closed</option>
              <option>Draft</option>
            </select>
          </div>
        </div>

        <div className="input-group" style={{ marginBottom: '1rem' }}>
          <label>Description</label>
          <textarea className="input textarea" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} placeholder="Job description..." style={{ minHeight: 120 }} />
        </div>

        <div className="input-group" style={{ marginBottom: '2rem' }}>
          <label>Requirements</label>
          <textarea className="input textarea" value={formData.requirements} onChange={e => setFormData({ ...formData, requirements: e.target.value })} placeholder="Key requirements..." style={{ minHeight: 100 }} />
        </div>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
          {view === 'edit' && (
            <button className="btn btn-ghost" style={{ color: 'var(--accent-danger)', marginRight: 'auto' }} onClick={() => handleDeleteJob(selectedJob._id)}>
              <Trash2 size={16} /> Delete Job
            </button>
          )}
          <button className="btn btn-secondary" onClick={() => setView('list')}>Cancel</button>
          <button className="btn btn-primary" onClick={view === 'create' ? handleCreateJob : handleUpdateJob}>
            {view === 'create' ? 'Create Job' : 'Save Changes'}
          </button>
        </div>
      </div>
    );
  }

  // 3. Pipeline View (Kanban)
  if (view === 'pipeline') {
    const stages = ['Applied', 'Screening', 'Interview', 'Offer', 'Hired'];
    const candidatesByStage = {};
    stages.forEach(s => candidatesByStage[s] = candidates.filter(c => c.stage === s));

    return (
      <div style={{ height: 'calc(100vh - 200px)', display: 'flex', flexDirection: 'column' }}>
        <div className="glass-card" style={{ padding: '1rem', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
             <button className="btn btn-sm btn-ghost btn-icon" onClick={() => setView('list')}><ChevronLeft size={20} /></button>
             <div>
               <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{selectedJob.title}</h2>
               <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Candidate Pipeline · {candidates.length} total</div>
             </div>
           </div>
           <button className="btn btn-sm btn-primary" onClick={() => {
             const name = prompt("Candidate Name:");
             const email = prompt("Candidate Email:");
             if (name && email) {
                fetch('/api/admin/candidates', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ jobId: selectedJob._id, name, email, stage: 'Applied' })
                }).then(() => fetchCandidates(selectedJob._id));
             }
           }}>
             <Plus size={16} /> Add Candidate
           </button>
        </div>

        <div style={{ flex: 1, overflowX: 'auto', display: 'flex', gap: '1rem', paddingBottom: '1rem' }}>
          {stages.map(stage => (
            <div key={stage} style={{ minWidth: 280, width: 280, display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontWeight: 600, marginBottom: '0.75rem', padding: '0 0.5rem', display: 'flex', justifyContent: 'space-between' }}>
                {stage} <span  className="badge" style={{ background: 'rgba(255,255,255,0.1)' }}>{candidatesByStage[stage]?.length || 0}</span>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-lg)', padding: '0.75rem', flex: 1, border: '1px solid var(--border-color)' }}>
                {candidatesByStage[stage]?.map(candidate => (
                  <div key={candidate._id} style={{
                    background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)',
                    padding: '0.75rem', marginBottom: '0.75rem', cursor: 'grab'
                  }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.2rem' }}>{candidate.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{candidate.email}</div>
                    
                    {/* Simplified drag-and-drop simulation via dropdown for now */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                      <select
                        className="input"
                        style={{ fontSize: '0.7rem', padding: '2px 4px', width: 'auto', height: 'auto' }}
                        value={candidate.stage}
                        onChange={(e) => updateCandidateStage(candidate._id, e.target.value)}
                      >
                         {stages.map(s => <option key={s}>{s}</option>)}
                         <option>Rejected</option>
                      </select>
                      {candidate.linkedUserId && <div className="badge badge-info" style={{ fontSize: '0.6rem', padding: '1px 4px' }}>App User</div>}
                    </div>
                  </div>
                ))}
                {(!candidatesByStage[stage] || candidatesByStage[stage].length === 0) && (
                  <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)', fontSize: '0.8rem', fontStyle: 'italic' }}>
                    Empty
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}
