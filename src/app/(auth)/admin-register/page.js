'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Shield, Mail, Lock, Eye, EyeOff, User, Key, Loader2, AlertCircle, Briefcase } from 'lucide-react';
import MeshGradient from '@/components/MeshGradient';
import { useApp } from '@/lib/store';

export default function AdminRegisterPage() {
  const router = useRouter();
  const { dispatch } = useApp();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: '', email: '', password: '', adminSecret: '', targetRole: '', experience: 'Mid-Level' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (step === 1) {
      if (!form.name || !form.email || !form.password) {
        setError('All fields are required');
        return;
      }
      if (form.password.length < 8) {
        setError('Password must be at least 8 characters');
        return;
      }
      if (!form.adminSecret) {
        setError('Admin secret key is required');
        return;
      }
      setStep(2);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/admin-register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
          adminSecret: form.adminSecret,
          targetRole: form.targetRole,
          experienceLevel: form.experience,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed');
        if (data.error?.includes('secret')) setStep(1);
        setLoading(false);
        return;
      }
      // Update the store with admin user data BEFORE navigating
      dispatch({ type: 'LOAD_USER_DATA', payload: { user: data.user, sessions: [] } });
      router.push('/admin');
      router.refresh();
    } catch {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  const update = (field, value) => setForm(p => ({ ...p, [field]: value }));

  const experienceLevels = ['Entry-Level', 'Mid-Level', 'Senior', 'Lead / Manager'];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
      <MeshGradient />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{
          width: '100%', maxWidth: 440, padding: '2.5rem',
          background: 'rgba(10, 14, 26, 0.85)', backdropFilter: 'blur(24px)',
          border: '1px solid rgba(239,68,68,0.2)', borderRadius: 20,
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', position: 'relative', zIndex: 2,
        }}
      >
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: 52, height: 52, borderRadius: 14,
            background: 'linear-gradient(135deg, #ef4444, #dc2626)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1rem',
          }}>
            <Shield size={26} color="white" />
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.25rem' }}>
            Admin <span style={{ color: '#ef4444' }}>Registration</span>
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {step === 1 ? 'Create your admin account' : 'Set your profile preferences'}
          </p>
          {/* Step indicator */}
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '1rem' }}>
            {[1, 2].map(s => (
              <div key={s} style={{
                width: 32, height: 4, borderRadius: 2,
                background: step >= s ? '#ef4444' : 'rgba(255,255,255,0.1)',
                transition: 'background 0.3s',
              }} />
            ))}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem',
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
            borderRadius: 10, marginBottom: '1rem', fontSize: '0.85rem', color: '#ef4444',
          }}>
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {step === 1 ? (
            <>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }}>Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input className="input" placeholder="John Doe" value={form.name}
                    onChange={e => update('name', e.target.value)} style={{ paddingLeft: 38 }} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }}>Email</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input className="input" type="email" placeholder="admin@example.com" value={form.email}
                    onChange={e => update('email', e.target.value)} style={{ paddingLeft: 38 }} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input className="input" type={showPassword ? 'text' : 'password'} placeholder="Min 8 characters" value={form.password}
                    onChange={e => update('password', e.target.value)} style={{ paddingLeft: 38, paddingRight: 38 }} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 6, color: '#ef4444' }}>🔑 Admin Secret Key</label>
                <div style={{ position: 'relative' }}>
                  <Key size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#ef4444' }} />
                  <input className="input" type="password" placeholder="Enter admin secret key" value={form.adminSecret}
                    onChange={e => update('adminSecret', e.target.value)}
                    style={{ paddingLeft: 38, borderColor: 'rgba(239,68,68,0.3)' }} />
                </div>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  Contact the platform owner for the admin secret key
                </p>
              </div>
            </>
          ) : (
            <>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }}>Target Role / Job Title</label>
                <div style={{ position: 'relative' }}>
                  <Briefcase size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input className="input" placeholder="e.g. Platform Administrator" value={form.targetRole}
                    onChange={e => update('targetRole', e.target.value)} style={{ paddingLeft: 38 }} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }}>Experience Level</label>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {experienceLevels.map(lvl => (
                    <button key={lvl} type="button"
                      className={`btn btn-sm ${form.experience === lvl ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => update('experience', lvl)}
                      style={form.experience === lvl ? { background: 'linear-gradient(135deg, #ef4444, #dc2626)' } : {}}
                    >{lvl}</button>
                  ))}
                </div>
              </div>
            </>
          )}

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
            {step === 2 && (
              <button type="button" className="btn btn-secondary" onClick={() => setStep(1)} style={{ flex: 1 }}>Back</button>
            )}
            <button type="submit" className="btn btn-primary" disabled={loading}
              style={{ flex: 1, padding: '0.85rem', background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}>
              {loading ? <><Loader2 size={18} className="spin" /> Creating...</> : step === 1 ? 'Continue' : <><Shield size={18} /> Create Admin Account</>}
            </button>
          </div>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Already have an admin account?{' '}
          <Link href="/admin-login" style={{ color: '#ef4444', fontWeight: 600 }}>Admin Login</Link>
        </div>
        <div style={{ textAlign: 'center', marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <Link href="/register" style={{ color: 'var(--accent-primary)' }}>← Register as User instead</Link>
        </div>
      </motion.div>
    </div>
  );
}
