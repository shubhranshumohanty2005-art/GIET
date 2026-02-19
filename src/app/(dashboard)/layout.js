'use client';
import { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useApp } from '@/lib/store';
import SplineBackground from './SplineBackground';
import {
  LayoutDashboard, HelpCircle, Mic, BarChart3, FileText, Building2,
  Calendar, MessageCircle, Users, Trophy, Medal, User, Settings,
  Zap, Bell, Search, Menu, X, ChevronRight, LogOut, History, ListChecks, Rss,
  Target, Compass, Swords, Accessibility, Flame, Layers, Building, BookOpen, Lightbulb, Shield, Briefcase
} from 'lucide-react';

const navItems = [
  { section: 'Main' },
  { href: '/dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
  { href: '/daily-challenge', icon: <Flame size={20} />, label: 'Daily Challenge', badge: 'NEW' },
  { href: '/questions', icon: <HelpCircle size={20} />, label: 'Question Bank' },
  { href: '/interview', icon: <Mic size={20} />, label: 'Practice Interview' },
  { href: '/history', icon: <History size={20} />, label: 'Interview History' },
  { href: '/analytics', icon: <BarChart3 size={20} />, label: 'Analytics' },
  { section: 'Tools' },
  { href: '/resume', icon: <FileText size={20} />, label: 'Resume Analysis' },
  { href: '/company-prep', icon: <Building2 size={20} />, label: 'Company Prep' },
  { href: '/company-simulator', icon: <Building size={20} />, label: 'Company Simulator', badge: 'NEW' },
  { href: '/weakness-tracker', icon: <Target size={20} />, label: 'Weakness Tracker', badge: 'NEW' },
  { href: '/career-recommender', icon: <Compass size={20} />, label: 'Career Guide', badge: 'NEW' },
  { href: '/flashcards', icon: <Layers size={20} />, label: 'Flashcards', badge: 'NEW' },
  { href: '/study-plan', icon: <BookOpen size={20} />, label: 'Study Plan', badge: 'NEW' },
  { href: '/tips', icon: <Lightbulb size={20} />, label: 'Interview Tips', badge: 'NEW' },
  { href: '/schedule', icon: <Calendar size={20} />, label: 'Schedule' },
  { href: '/checklist', icon: <ListChecks size={20} />, label: 'Checklist' },
  { href: '/ai-coach', icon: <MessageCircle size={20} />, label: 'AI Coach' },
  { section: 'Community' },
  { href: '/practice-rooms', icon: <Users size={20} />, label: 'Practice Rooms' },
  { href: '/peer-battle', icon: <Swords size={20} />, label: 'Peer Battle', badge: 'NEW' },
  { href: '/community', icon: <Rss size={20} />, label: 'Community Feed' },
  { href: '/achievements', icon: <Trophy size={20} />, label: 'Achievements' },
  { href: '/leaderboard', icon: <Medal size={20} />, label: 'Leaderboard' },
  { section: 'Account' },
  { href: '/profile', icon: <User size={20} />, label: 'Profile' },
  { href: '/settings', icon: <Settings size={20} />, label: 'Settings' },
];

const adminNavItems = [
  { section: 'Admin Panel' },
  { href: '/admin', icon: <Shield size={20} />, label: 'Dashboard', badge: 'ADMIN' },
  { section: 'Management' },
  { href: '/admin', icon: <Users size={20} />, label: 'User Management', tab: 'users' },
  { href: '/admin', icon: <Briefcase size={20} />, label: 'Recruitment Portal', tab: 'recruitment', badge: 'NEW' },
  { href: '/questions', icon: <HelpCircle size={20} />, label: 'Questions' },
  { href: '/company-simulator', icon: <Building size={20} />, label: 'Companies' },
  { href: '/history', icon: <History size={20} />, label: 'All Sessions' },
  { section: 'Community' },
  { href: '/practice-rooms', icon: <Users size={20} />, label: 'Practice Rooms' },
  { section: 'Settings' },
  { href: '/profile', icon: <User size={20} />, label: 'Profile' },
  { href: '/settings', icon: <Settings size={20} />, label: 'Settings' },
];

function Sidebar({ mobileOpen, setMobileOpen }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { state, dispatch } = useApp();
  const userName = state.user?.name || 'User';
  const userInitials = userName.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      dispatch({ type: 'LOGOUT' });
      router.push('/login');
      router.refresh();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return (
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo"><Zap size={20} color="white" /></div>
        <span className="sidebar-brand">Interview<span className="text-gradient">AI</span></span>
        <button className="btn-icon-sm btn-ghost" onClick={() => setMobileOpen(false)} style={{ marginLeft: 'auto', display: 'none' }}>
          <X size={18} />
        </button>
      </div>

      <nav className="sidebar-nav">
        {(state.user?.role === 'admin' ? adminNavItems : navItems).map((item, i) => {
          if (item.section) {
            return (
              <div key={i} className="sidebar-section">
                <span className="sidebar-section-title">{item.section}</span>
              </div>
            );
          }
          
          // Handle tab-based active state
          const currentTab = searchParams.get('tab');
          let isActive = false;
          let finalHref = item.href;
          
          if (item.tab) {
            finalHref = `${item.href}?tab=${item.tab}`;
            isActive = pathname === item.href && currentTab === item.tab;
          } else {
            // If it's a base link (like /admin), only active if NO tab is selected (or default)
            isActive = pathname === item.href && !currentTab && !item.tab;
            // Allow /admin to match nested paths too if needed, but for now exact match + no tab
            if (item.href === '/admin' && pathname === '/admin' && !currentTab) isActive = true;
          }

          return (
            <Link
              key={item.href + '-' + i}
              href={finalHref}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={(e) => {
                if (typeof window !== 'undefined' && window.__interviewActive) {
                  e.preventDefault();
                  alert('⚠️ You cannot navigate away during an active interview. Please finish or end the session first.');
                  return;
                }
                setMobileOpen(false);
              }}
            >
              <span className="nav-item-icon">{item.icon}</span>
              <span>{item.label}</span>
              {item.badge && <span className={`badge ${item.badge === 'ADMIN' ? 'badge-danger' : 'badge-warning'}`} style={{ fontSize: '0.55rem', padding: '1px 6px', marginLeft: 'auto' }}>{item.badge}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="avatar avatar-sm">{userInitials}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '0.875rem', fontWeight: 600 }} className="truncate">{userName}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }} className="truncate">
              {state.user?.role === 'admin' ? '🛡️ Administrator' : `Level ${state.user.level}`}
            </div>
          </div>
          <button onClick={handleLogout} style={{ color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}><LogOut size={16} /></button>
        </div>
      </div>
    </aside>
  );
}

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { state, dispatch } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const unreadCount = state.notifications.filter(n => !n.read).length;
  const userName = state.user?.name || 'User';
  const userInitials = userName.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
  const isAdmin = state.user?.role === 'admin';

  // Redirect admin users away from user dashboard to admin dashboard
  useEffect(() => {
    if (isAdmin && pathname === '/dashboard') {
      router.replace('/admin');
    }
  }, [isAdmin, pathname, router]);

  // Admin real-time alert popup
  const [adminAlertPopup, setAdminAlertPopup] = useState(null);
  const lastAlertIdRef = useRef(null);

  useEffect(() => {
    if (!isAdmin) return;

    const pollAlerts = async () => {
      try {
        const res = await fetch('/api/admin/alerts?unread=true&limit=1');
        const data = await res.json();
        if (data.alerts && data.alerts.length > 0) {
          const latest = data.alerts[0];
          const latestId = latest._id || `${latest.timestamp}`;
          if (lastAlertIdRef.current && lastAlertIdRef.current !== latestId) {
            // New alert detected — show popup & play sound
            setAdminAlertPopup(latest);
            try {
              const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
              audio.volume = 0.5;
              audio.play().catch(e => console.log('Audio play failed', e));
            } catch (e) { /* ignore audio errors */ }
            setTimeout(() => setAdminAlertPopup(null), 6000);
          }
          lastAlertIdRef.current = latestId;
        }
      } catch (e) { /* ignore */ }
    };

    pollAlerts();
    const interval = setInterval(pollAlerts, 15000);
    return () => clearInterval(interval);
  }, [isAdmin]);

  if (state.loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div className="loading-spinner" style={{ width: 40, height: 40 }} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', position: 'relative' }}>
      {/* 3D Spline Background */}
      <SplineBackground />

      {/* Sidebar */}
      <Suspense fallback={<aside className="sidebar" style={{ width: 260, background: 'var(--bg-secondary)' }} />}>
        <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      </Suspense>

      {/* Main Content */}
      <div className="main-content" style={{ flex: 1 }}>
        {/* Top Header */}
        <header className="top-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button className="btn btn-ghost btn-icon-sm" onClick={() => setMobileOpen(true)} style={{ display: 'none' }}>
              <Menu size={20} />
            </button>
            <div className="search-bar">
              <Search size={16} color="var(--text-muted)" />
              <input placeholder="Search questions, features..." />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {state.user?.role === 'admin' ? (
              <div className="badge badge-danger" style={{ gap: '4px' }}>
                🛡️ Admin Mode
              </div>
            ) : (
              <>
                {/* Streak */}
                <div className="badge badge-warning" style={{ gap: '4px' }}>
                  🔥 {state.user.streak || 0} day streak
                </div>
                {/* XP */}
                <div className="badge badge-primary">
                  ⚡ {state.user.xp || 0} XP
                </div>
              </>
            )}

            {/* Notifications */}
            <div style={{ position: 'relative' }}>
              <button
                className="btn btn-ghost btn-icon"
                onClick={() => setShowNotifications(!showNotifications)}
                style={{ position: 'relative' }}
              >
                <Bell size={20} />
                {unreadCount > 0 && <span className="notification-dot" />}
              </button>

              {showNotifications && (
                <div style={{
                  position: 'absolute', top: '100%', right: 0, marginTop: 8,
                  width: 340, background: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)', zIndex: 200,
                  overflow: 'hidden',
                }}>
                  <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-color)', fontWeight: 600 }}>
                    Notifications
                  </div>
                  {state.notifications.map(n => (
                    <div
                      key={n.id}
                      style={{
                        padding: '0.75rem 1.25rem', borderBottom: '1px solid var(--border-color)',
                        background: n.read ? 'transparent' : 'rgba(99,102,241,0.05)',
                        cursor: 'pointer', fontSize: '0.875rem',
                      }}
                      onClick={() => dispatch({ type: 'MARK_NOTIFICATION_READ', payload: n.id })}
                    >
                      <div style={{ color: n.read ? 'var(--text-secondary)' : 'var(--text-primary)' }}>{n.text}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>{n.date}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* User */}
            <Link href="/profile">
              <div className="avatar avatar-sm">{userInitials}</div>
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="page-content">
          <Suspense fallback={<div className="loading-spinner" style={{ margin: '2rem auto' }} />}>
            {children}
          </Suspense>
        </main>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99 }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Admin Alert Popup Toast */}
      {adminAlertPopup && isAdmin && (
        <div
          style={{
            position: 'fixed',
            bottom: '1.5rem',
            right: '1.5rem',
            zIndex: 9999,
            background: 'rgba(239, 68, 68, 0.95)',
            color: '#fff',
            padding: '1rem 1.25rem',
            borderRadius: 'var(--radius-lg, 12px)',
            boxShadow: '0 8px 32px rgba(239, 68, 68, 0.4)',
            maxWidth: '380px',
            animation: 'fadeInUp 0.35s ease-out',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255,255,255,0.15)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '1.5rem' }}>🚨</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: '2px' }}>
                Interview Alert
              </div>
              <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>
                <strong>{adminAlertPopup.userName}</strong>: {adminAlertPopup.message}
              </div>
            </div>
            <button
              onClick={() => setAdminAlertPopup(null)}
              style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1rem', padding: '4px', opacity: 0.7 }}
            >✕</button>
          </div>
        </div>
      )}
    </div>
  );
}
