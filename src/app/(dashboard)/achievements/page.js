'use client';
import { useEffect } from 'react';
import { useApp } from '@/lib/store';
import { achievements } from '@/data/achievements';
import { checkAchievements } from '@/lib/achievementChecker';
import { motion } from 'framer-motion';
import { Trophy, Lock, Star, Zap, Flame, Target, Award, Medal, Clock } from 'lucide-react';

export default function AchievementsPage() {
  const { state, dispatch } = useApp();
  const unlocked = state.unlockedAchievements;
  const totalXP = achievements.reduce((sum, a) => unlocked.includes(a.id) ? sum + a.xp : sum, 0);

  // Retroactively check achievements on page load
  useEffect(() => {
    checkAchievements(state, dispatch);
  }, [state.sessions.length, state.user.totalSessions, state.user.streak]);

  const grouped = {};
  achievements.forEach(a => { if (!grouped[a.category]) grouped[a.category] = []; grouped[a.category].push(a); });

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Achievements</h1>
        <p className="page-subtitle">{unlocked.length} of {achievements.length} unlocked · {totalXP} XP earned</p>
      </div>

      {/* Summary Bar */}
      <div className="grid grid-4" style={{ gap: 'var(--space-md)', marginBottom: 'var(--space-2xl)' }}>
        {[
          { icon: <Trophy size={20} />, label: 'Unlocked', value: unlocked.length, color: '#f59e0b' },
          { icon: <Lock size={20} />, label: 'Locked', value: achievements.length - unlocked.length, color: '#64748b' },
          { icon: <Zap size={20} />, label: 'Total XP', value: totalXP, color: '#6366f1' },
          { icon: <Target size={20} />, label: 'Completion', value: `${Math.round((unlocked.length / achievements.length) * 100)}%`, color: '#10b981' },
        ].map((s, i) => (
          <div key={i} className="glass-card stat-card" style={{ textAlign: 'center' }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: `${s.color}15`, color: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.75rem' }}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Achievement Categories */}
      {Object.entries(grouped).map(([category, items]) => (
        <div key={category} style={{ marginBottom: 'var(--space-2xl)' }}>
          <h2 className="heading-5" style={{ marginBottom: 'var(--space-lg)' }}>{category}</h2>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 'var(--space-md)' }}>
            {items.map((ach, i) => {
              const isUnlocked = unlocked.includes(ach.id);
              return (
                <motion.div
                  key={ach.id}
                  className={`glass-card ${isUnlocked ? '' : 'locked'}`}
                  style={{ opacity: isUnlocked ? 1 : 0.5, position: 'relative', overflow: 'hidden' }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: isUnlocked ? 1 : 0.5, y: 0 }}
                  transition={{ delay: Math.min(i * 0.05, 0.3) }}
                >
                  {isUnlocked && (
                    <div style={{ position: 'absolute', top: 8, right: 8 }}>
                      <Star size={16} color="var(--accent-warning)" fill="var(--accent-warning)" />
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={{ fontSize: '2rem', width: 48, textAlign: 'center', filter: isUnlocked ? 'none' : 'grayscale(1)' }}>{ach.icon}</div>
                    <div>
                      <h3 style={{ fontWeight: 600, marginBottom: 2 }}>{ach.name}</h3>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 6 }}>{ach.description}</p>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>+{ach.xp} XP</span>
                        <span className={`badge ${ach.rarity === 'Common' ? 'badge-success' : ach.rarity === 'Rare' ? 'badge-info' : ach.rarity === 'Epic' ? 'badge-purple' : 'badge-warning'}`} style={{ fontSize: '0.7rem' }}>{ach.rarity}</span>
                      </div>
                    </div>
                  </div>
                  {!isUnlocked && (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.3)' }}>
                      <Lock size={24} color="var(--text-muted)" />
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
