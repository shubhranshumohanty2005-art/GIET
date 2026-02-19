import { achievements } from '@/data/achievements';

/**
 * Check all achievements against user stats and unlock any that are met.
 * Call this after session completion or on achievements page load.
 *
 * @param {object}   state    – the app state from useApp()
 * @param {function} dispatch – the dispatch function from useApp()
 */
export function checkAchievements(state, dispatch) {
  const { user, sessions, unlockedAchievements = [] } = state;
  const totalSessions = sessions.length || user.totalSessions || 0;
  const newlyUnlocked = [];

  // Helper – only unlock if not already unlocked
  function unlock(id) {
    if (!unlockedAchievements.includes(id) && !newlyUnlocked.includes(id)) {
      const ach = achievements.find(a => a.id === id);
      dispatch({ type: 'UNLOCK_ACHIEVEMENT', payload: id });
      if (ach) {
        dispatch({ type: 'UPDATE_XP', payload: ach.xp });
      }
      newlyUnlocked.push(id);
    }
  }

  // ── Practice achievements ──────────────────────────────────────
  if (totalSessions >= 1) unlock('first-interview');
  if (totalSessions >= 10) unlock('10-interviews');
  if (totalSessions >= 50) unlock('50-interviews');
  if (totalSessions >= 100) unlock('100-interviews');

  // Speed demon – any session under 15 minutes
  if (sessions.some(s => s.duration > 0 && s.duration < 15)) {
    unlock('speed-demon');
  }

  // Marathon – any session 60+ minutes
  if (sessions.some(s => s.duration >= 60)) {
    unlock('marathon');
  }

  // ── Mastery achievements ───────────────────────────────────────
  // Perfect score on any question
  if (sessions.some(s => s.score >= 100) ||
      sessions.some(s => s.answers?.some(a => a.score >= 100))) {
    unlock('perfect-score');
  }

  // High average scores
  const avgScore = user.avgScore || (sessions.length > 0
    ? Math.round(sessions.reduce((sum, s) => sum + (s.score || 0), 0) / sessions.length)
    : 0);
  if (avgScore >= 80 && totalSessions >= 3) unlock('avg-80');
  if (avgScore >= 90 && totalSessions >= 3) unlock('avg-90');

  // All categories – practiced in at least 4 different types
  const categories = new Set(sessions.map(s => s.type).filter(Boolean));
  if (categories.size >= 4) unlock('all-categories');

  // Hard mode – 20 sessions on hard difficulty
  const hardCount = sessions.filter(s => s.difficulty === 'Hard').length;
  if (hardCount >= 20) unlock('hard-mode');

  // STAR Master – 10 questions with score >= 90 (proxy for perfect STAR method)
  const highScoreAnswers = sessions.reduce((count, s) => {
    if (s.answers) {
      return count + s.answers.filter(a => a.score >= 90).length;
    }
    return s.score >= 90 ? count + (s.questions || 0) : count;
  }, 0);
  if (highScoreAnswers >= 10) unlock('star-master');

  // ── Streak achievements ────────────────────────────────────────
  const streak = user.streak || 0;
  if (streak >= 3) unlock('3-day-streak');
  if (streak >= 7) unlock('7-day-streak');
  if (streak >= 30) unlock('30-day-streak');
  if (streak >= 100) unlock('100-day-streak');

  // ── Social achievements ────────────────────────────────────────
  // These are unlocked by specific actions, check chat history length for coach
  const coachMessages = state.chatHistory?.length || 0;
  if (coachMessages >= 20) unlock('coach-chat');

  // ── Feature achievements ───────────────────────────────────────
  // Camera ready – any session where camera was presumably used (has answers)  
  if (sessions.some(s => s.answers?.length > 0)) {
    unlock('video-interview');
  }

  // Voice answers – count sessions with answers (voice input)
  const voiceAnswerCount = sessions.reduce((count, s) => count + (s.answers?.length || 0), 0);
  if (voiceAnswerCount >= 20) unlock('voice-answer');

  // ── Persist newly unlocked achievements to API ─────────────────
  if (newlyUnlocked.length > 0) {
    const allUnlocked = [...unlockedAchievements, ...newlyUnlocked];
    fetch('/api/user', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ unlockedAchievements: allUnlocked }),
    }).catch(err => console.error('Failed to save achievements:', err));
  }
}
