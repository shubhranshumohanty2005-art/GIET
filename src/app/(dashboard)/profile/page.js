'use client';
import { useState } from 'react';
import { useApp } from '@/lib/store';
import { motion } from 'framer-motion';
import { User, Mail, Briefcase, MapPin, Edit3, Save, Camera, Award, TrendingUp, Calendar, Target, Star, Clock, BookOpen } from 'lucide-react';

export default function ProfilePage() {
  const { state, dispatch } = useApp();
  const { user } = state;
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: user.name, email: user.email, targetRole: user.targetRole,
    experience: user.experienceLevel || 'Mid Level', bio: 'Aspiring software engineer passionate about building great products.',
    location: 'San Francisco, CA', linkedin: '', github: '',
  });

  const handleSave = () => {
    dispatch({ type: 'UPDATE_USER', payload: { name: form.name, email: form.email, targetRole: form.targetRole, experience: form.experience } });
    setEditing(false);
  };

  const levelProgress = ((user.xp % 500) / 500) * 100;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Your Profile</h1>
        <p className="page-subtitle">Manage your account and track your journey</p>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '340px 1fr', gap: 'var(--space-xl)' }}>
        {/* Left - Profile Card */}
        <div>
          <div className="glass-card-accent" style={{ textAlign: 'center', marginBottom: 'var(--space-lg)' }}>
            <div style={{ position: 'relative', display: 'inline-block', marginBottom: '1rem' }}>
              <div className="avatar" style={{ width: 96, height: 96, fontSize: '2rem', background: 'var(--gradient-primary)' }}>
                {user.name.split(' ').map(n=>n[0]).join('')}
              </div>
              <button style={{ position: 'absolute', bottom: 0, right: 0, width: 28, height: 28, borderRadius: '50%', background: 'var(--accent-primary)', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Camera size={14} />
              </button>
            </div>
            <h2 style={{ fontWeight: 700, marginBottom: 4 }}>{user.name}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.75rem' }}>{user.targetRole}</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <span className="badge badge-primary">Level {user.level}</span>
              <span className="badge badge-warning">🔥 {user.streak} day streak</span>
            </div>
            <div style={{ marginBottom: '0.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: 4 }}>
                <span>Level {user.level}</span>
                <span>Level {user.level + 1}</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${levelProgress}%` }} />
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>{user.xp % 500} / 500 XP</div>
            </div>
          </div>

          {/* Stats */}
          <div className="glass-card-static">
            <h3 style={{ fontWeight: 600, marginBottom: '1rem', fontSize: '0.95rem' }}>Statistics</h3>
            {[
              { icon: <Clock size={16} />, label: 'Member since', value: 'Jan 2026' },
              { icon: <Target size={16} />, label: 'Avg Score', value: `${user.avgScore}%` },
              { icon: <BookOpen size={16} />, label: 'Sessions', value: user.totalSessions },
              { icon: <Star size={16} />, label: 'XP Earned', value: user.xp.toLocaleString() },
              { icon: <Award size={16} />, label: 'Achievements', value: `${state.unlockedAchievements.length}/25` },
            ].map((s, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: i < 4 ? '1px solid var(--border-color)' : 'none' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{s.icon} {s.label}</span>
                <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{s.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right - Edit Form */}
        <div>
          <div className="glass-card-static">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
              <h3 className="heading-5">Personal Information</h3>
              <button className="btn btn-sm btn-secondary" onClick={() => editing ? handleSave() : setEditing(true)}>
                {editing ? <><Save size={14} /> Save</> : <><Edit3 size={14} /> Edit</>}
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
              <div className="input-group">
                <label>Full Name</label>
                <input className="input" value={form.name} disabled={!editing} onChange={(e) => setForm({...form, name: e.target.value})} />
              </div>
              <div className="input-group">
                <label>Email</label>
                <input className="input" value={form.email} disabled={!editing} onChange={(e) => setForm({...form, email: e.target.value})} />
              </div>
              <div className="input-group">
                <label>Target Role</label>
                <input className="input" value={form.targetRole} disabled={!editing} onChange={(e) => setForm({...form, targetRole: e.target.value})} />
              </div>
              <div className="input-group">
                <label>Experience Level</label>
                <select className="input select" value={form.experience} disabled={!editing} onChange={(e) => setForm({...form, experience: e.target.value})}>
                  <option>Entry Level</option>
                  <option>Mid Level</option>
                  <option>Senior</option>
                  <option>Lead</option>
                  <option>Executive</option>
                </select>
              </div>
              <div className="input-group">
                <label>Location</label>
                <input className="input" value={form.location} disabled={!editing} onChange={(e) => setForm({...form, location: e.target.value})} />
              </div>
              <div className="input-group">
                <label>LinkedIn</label>
                <input className="input" placeholder="linkedin.com/in/..." value={form.linkedin} disabled={!editing} onChange={(e) => setForm({...form, linkedin: e.target.value})} />
              </div>
            </div>

            <div className="input-group" style={{ marginTop: 'var(--space-lg)' }}>
              <label>Bio</label>
              <textarea className="input textarea" style={{ minHeight: 80 }} value={form.bio} disabled={!editing} onChange={(e) => setForm({...form, bio: e.target.value})} />
            </div>
          </div>

          {/* Recent Achievements on Profile */}
          <div className="glass-card-static" style={{ marginTop: 'var(--space-lg)' }}>
            <h3 className="heading-5" style={{ marginBottom: 'var(--space-lg)' }}>Recent Achievements</h3>
            <div className="grid grid-3" style={{ gap: 'var(--space-md)' }}>
              {[
                { icon: '🎯', title: 'First Session', desc: 'Completed first interview' },
                { icon: '🔥', title: 'Streak Starter', desc: '3 day streak' },
                { icon: '⭐', title: 'Rising Star', desc: 'Scored 80%+' },
              ].map((a, i) => (
                <div key={i} style={{ padding: '1rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', textAlign: 'center', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{a.icon}</div>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{a.title}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{a.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
