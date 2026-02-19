'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

/**
 * This page handles the post-OAuth redirect.
 * After NextAuth processes the OAuth callback, the user lands here.
 * We call /api/auth/session-sync to set the custom JWT cookie,
 * then redirect to the dashboard.
 */
export default function AuthCallbackPage() {
  const router = useRouter();
  const [error, setError] = useState('');

  useEffect(() => {
    const syncSession = async () => {
      try {
        const res = await fetch('/api/auth/session-sync');
        const data = await res.json();

        if (res.ok && data.success) {
          router.push('/dashboard');
          router.refresh();
        } else {
          setError(data.error || 'Failed to sync session');
          // Fallback: redirect to login after delay
          setTimeout(() => router.push('/login'), 3000);
        }
      } catch {
        setError('Something went wrong. Redirecting...');
        setTimeout(() => router.push('/login'), 3000);
      }
    };

    syncSession();
  }, [router]);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      gap: '1.5rem',
    }}>
      {error ? (
        <>
          <div style={{
            padding: '1rem 1.5rem',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: 12,
            color: 'var(--accent-danger)',
            fontSize: '0.95rem',
          }}>
            {error}
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Redirecting to login...</p>
        </>
      ) : (
        <>
          <Loader2 size={32} className="animate-spin" style={{ color: 'var(--accent-primary)' }} />
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>Signing you in...</p>
        </>
      )}
    </div>
  );
}
