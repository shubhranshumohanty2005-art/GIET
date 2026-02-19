'use client';
import { useState } from 'react';
import { useApp } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Bell, Moon, Sun, Globe, Volume2, VolumeX, Shield, Key, Trash2, Download, Save, ToggleLeft, ToggleRight, Palette, X, Eye, EyeOff, CheckCircle, AlertCircle, Loader2, Accessibility } from 'lucide-react';
import { generatePDF } from '@/lib/pdfGenerator';
import { achievements } from '@/data/achievements';

export default function SettingsPage() {
  const { state, dispatch } = useApp();
  const [settings, setSettings] = useState({
    notifications: true, emailNotifications: true,
    soundEffects: true, autoSave: true, voiceGuidance: true,
    language: 'English', timezone: 'America/Los_Angeles',
    difficulty: 'Medium', sessionDuration: 30, questionsPerSession: 8,
    highContrast: false, largeText: false, reducedMotion: false, screenReaderOptimized: false,
  });
  const [saved, setSaved] = useState(false);
  const [exporting, setExporting] = useState(false);
  
  // Password change state
  const [showPwModal, setShowPwModal] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState(false);

  const isDark = state.theme === 'dark';

  const toggle = (key) => setSettings(prev => ({ ...prev, [key]: !prev[key] }));

  const toggleTheme = () => {
    dispatch({ type: 'SET_THEME', payload: isDark ? 'light' : 'dark' });
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      // Try fetching from API first, fallback to client state
      let userSessions = state.sessions || [];
      try {
        const res = await fetch('/api/sessions');
        const data = await res.json();
        if (data.sessions && data.sessions.length > 0) {
          userSessions = data.sessions;
        }
      } catch {
        // API failed — use state sessions
      }
      
      generatePDF(state.user, userSessions, achievements, state.unlockedAchievements || []);
      
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export data. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const openPwModal = () => {
    setShowPwModal(true);
    setCurrentPw('');
    setNewPw('');
    setConfirmPw('');
    setPwError('');
    setPwSuccess(false);
  };

  const handleChangePassword = async () => {
    setPwError('');

    if (!currentPw) { setPwError('Current password is required'); return; }
    if (!newPw) { setPwError('New password is required'); return; }
    if (newPw.length < 8) { setPwError('New password must be at least 8 characters'); return; }
    if (newPw !== confirmPw) { setPwError('Passwords do not match'); return; }
    if (currentPw === newPw) { setPwError('New password must be different from current password'); return; }

    setPwLoading(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
      });
      const data = await res.json();

      if (res.ok) {
        setPwSuccess(true);
        setTimeout(() => { setShowPwModal(false); setPwSuccess(false); }, 2000);
      } else {
        setPwError(data.error || 'Failed to change password');
      }
    } catch {
      setPwError('Network error. Please try again.');
    }
    setPwLoading(false);
  };

  const Toggle = ({ on, onClick }) => (
    <button onClick={onClick} style={{ background: 'none', border: 'none', cursor: 'pointer', color: on ? 'var(--accent-primary)' : 'var(--text-muted)' }}>
      {on ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
    </button>
  );

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">Settings</h1>
            <p className="page-subtitle">Customize your interview practice experience</p>
          </div>
          <button className="btn btn-primary" onClick={handleSave}>
            <Save size={16} /> {saved ? '✓ Saved!' : 'Save Changes'}
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 800, display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
        {/* Appearance */}
        <div className="glass-card-static">
          <h3 className="heading-5" style={{ marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Palette size={18} /> Appearance
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><div style={{ fontWeight: 500, marginBottom: 2 }}>Dark Mode</div><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Use dark theme for the interface</div></div>
              <Toggle on={isDark} onClick={toggleTheme} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><div style={{ fontWeight: 500, marginBottom: 2 }}>Language</div><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Interface language</div></div>
              <select className="input select" style={{ width: 160 }} value={settings.language} onChange={(e) => setSettings({...settings, language: e.target.value})}>
                <option>English</option><option>Spanish</option><option>French</option><option>German</option><option>Hindi</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="glass-card-static">
          <h3 className="heading-5" style={{ marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Bell size={18} /> Notifications
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><div style={{ fontWeight: 500, marginBottom: 2 }}>Push Notifications</div><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Receive browser notifications</div></div>
              <Toggle on={settings.notifications} onClick={() => toggle('notifications')} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><div style={{ fontWeight: 500, marginBottom: 2 }}>Email Notifications</div><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Receive updates via email</div></div>
              <Toggle on={settings.emailNotifications} onClick={() => toggle('emailNotifications')} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><div style={{ fontWeight: 500, marginBottom: 2 }}>Sound Effects</div><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Play sounds for actions</div></div>
              <Toggle on={settings.soundEffects} onClick={() => toggle('soundEffects')} />
            </div>
          </div>
        </div>

        {/* Interview Defaults */}
        <div className="glass-card-static">
          <h3 className="heading-5" style={{ marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Settings size={18} /> Interview Defaults
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
            <div className="input-group">
              <label>Default Difficulty</label>
              <select className="input select" value={settings.difficulty} onChange={(e) => setSettings({...settings, difficulty: e.target.value})}>
                <option>Easy</option><option>Medium</option><option>Hard</option>
              </select>
            </div>
            <div className="input-group">
              <label>Session Duration (min)</label>
              <select className="input select" value={settings.sessionDuration} onChange={(e) => setSettings({...settings, sessionDuration: parseInt(e.target.value)})}>
                <option value={15}>15</option><option value={30}>30</option><option value={45}>45</option><option value={60}>60</option>
              </select>
            </div>
            <div className="input-group">
              <label>Questions per Session</label>
              <input type="number" className="input" min={3} max={20} value={settings.questionsPerSession} onChange={(e) => setSettings({...settings, questionsPerSession: parseInt(e.target.value)})} />
            </div>
            <div className="input-group">
              <label>Timezone</label>
              <select className="input select" value={settings.timezone} onChange={(e) => setSettings({...settings, timezone: e.target.value})}>
                <option>America/Los_Angeles</option><option>America/New_York</option><option>Europe/London</option><option>Asia/Kolkata</option><option>Asia/Tokyo</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: 'var(--space-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><div style={{ fontWeight: 500, marginBottom: 2 }}>Voice Guidance</div><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Read questions aloud</div></div>
              <Toggle on={settings.voiceGuidance} onClick={() => toggle('voiceGuidance')} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><div style={{ fontWeight: 500, marginBottom: 2 }}>Auto-save Answers</div><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Automatically save your responses</div></div>
              <Toggle on={settings.autoSave} onClick={() => toggle('autoSave')} />
            </div>
          </div>
        </div>

        {/* Accessibility */}
        <div className="glass-card-static">
          <h3 className="heading-5" style={{ marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Accessibility size={18} /> Accessibility
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><div style={{ fontWeight: 500, marginBottom: 2 }}>High Contrast Mode</div><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Increase contrast for better visibility</div></div>
              <Toggle on={settings.highContrast} onClick={() => toggle('highContrast')} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><div style={{ fontWeight: 500, marginBottom: 2 }}>Large Text</div><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Increase font sizes across the app</div></div>
              <Toggle on={settings.largeText} onClick={() => toggle('largeText')} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><div style={{ fontWeight: 500, marginBottom: 2 }}>Reduced Motion</div><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Minimize animations for comfort</div></div>
              <Toggle on={settings.reducedMotion} onClick={() => toggle('reducedMotion')} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><div style={{ fontWeight: 500, marginBottom: 2 }}>Screen Reader Optimized</div><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Add ARIA labels and improve screen reader compatibility</div></div>
              <Toggle on={settings.screenReaderOptimized} onClick={() => toggle('screenReaderOptimized')} />
            </div>
          </div>
        </div>

        {/* Account Actions */}
        <div className="glass-card-static">
          <h3 className="heading-5" style={{ marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Shield size={18} /> Account
          </h3>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button className="btn btn-secondary" onClick={openPwModal}><Key size={16} /> Change Password</button>
            <button className="btn btn-secondary" onClick={handleExport} disabled={exporting}>
              {exporting ? <Loader2 size={16} className="spin" /> : <Download size={16} />} 
              {exporting ? 'Exporting...' : 'Export Data'}
            </button>
            <button className="btn btn-danger"><Trash2 size={16} /> Delete Account</button>
          </div>
        </div>
      </div>

      {/* ── Change Password Modal ─────────────────────────────────── */}
      <AnimatePresence>
        {showPwModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
            onClick={() => setShowPwModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-card"
              style={{ width: '100%', maxWidth: 440, padding: '2rem', position: 'relative' }}
              onClick={(e) => e.stopPropagation()}
            >
              <button onClick={() => setShowPwModal(false)} style={{ position: 'absolute', top: 12, right: 12, background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--accent-primary-alpha)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Key size={20} color="var(--accent-primary)" />
                </div>
                <div>
                  <h3 style={{ fontWeight: 600, fontSize: '1.1rem' }}>Change Password</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Enter your current and new password</p>
                </div>
              </div>

              {pwSuccess ? (
                <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                  <CheckCircle size={48} color="#10b981" style={{ marginBottom: '1rem' }} />
                  <h4 style={{ fontWeight: 600, marginBottom: 4 }}>Password Changed!</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Your password has been updated successfully.</p>
                </div>
              ) : (
                <>
                  {pwError && (
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', padding: '0.75rem 1rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, marginBottom: '1rem', fontSize: '0.85rem', color: '#ef4444' }}>
                      <AlertCircle size={16} /> {pwError}
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className="input-group">
                      <label style={{ fontSize: '0.85rem', fontWeight: 500 }}>Current Password</label>
                      <div style={{ position: 'relative' }}>
                        <input
                          type={showCurrentPw ? 'text' : 'password'}
                          className="input"
                          placeholder="Enter current password"
                          value={currentPw}
                          onChange={(e) => setCurrentPw(e.target.value)}
                          style={{ paddingRight: 40 }}
                        />
                        <button onClick={() => setShowCurrentPw(!showCurrentPw)} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                          {showCurrentPw ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    <div className="input-group">
                      <label style={{ fontSize: '0.85rem', fontWeight: 500 }}>New Password</label>
                      <div style={{ position: 'relative' }}>
                        <input
                          type={showNewPw ? 'text' : 'password'}
                          className="input"
                          placeholder="Enter new password (min 8 chars)"
                          value={newPw}
                          onChange={(e) => setNewPw(e.target.value)}
                          style={{ paddingRight: 40 }}
                        />
                        <button onClick={() => setShowNewPw(!showNewPw)} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                          {showNewPw ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                      {newPw && newPw.length < 8 && (
                        <span style={{ fontSize: '0.75rem', color: '#ef4444' }}>Must be at least 8 characters</span>
                      )}
                    </div>

                    <div className="input-group">
                      <label style={{ fontSize: '0.85rem', fontWeight: 500 }}>Confirm New Password</label>
                      <input
                        type="password"
                        className="input"
                        placeholder="Re-enter new password"
                        value={confirmPw}
                        onChange={(e) => setConfirmPw(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleChangePassword()}
                      />
                      {confirmPw && confirmPw !== newPw && (
                        <span style={{ fontSize: '0.75rem', color: '#ef4444' }}>Passwords do not match</span>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
                    <button className="btn btn-secondary" onClick={() => setShowPwModal(false)}>Cancel</button>
                    <button
                      className="btn btn-primary"
                      onClick={handleChangePassword}
                      disabled={pwLoading || !currentPw || !newPw || !confirmPw || newPw !== confirmPw || newPw.length < 8}
                      style={{ opacity: (pwLoading || !currentPw || !newPw || !confirmPw || newPw !== confirmPw || newPw.length < 8) ? 0.5 : 1 }}
                    >
                      {pwLoading ? 'Changing...' : 'Change Password'}
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
