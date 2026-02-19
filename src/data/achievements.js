// Achievements and gamification data
export const achievements = [
  // Practice achievements
  { id: 'first-interview', name: 'First Steps', description: 'Complete your first interview session', icon: '🎯', category: 'Practice', xp: 50, requirement: 1 },
  { id: '10-interviews', name: 'Getting Started', description: 'Complete 10 interview sessions', icon: '📝', category: 'Practice', xp: 100, requirement: 10 },
  { id: '50-interviews', name: 'Dedicated Practitioner', description: 'Complete 50 interview sessions', icon: '💪', category: 'Practice', xp: 300, requirement: 50 },
  { id: '100-interviews', name: 'Interview Machine', description: 'Complete 100 interview sessions', icon: '🏆', category: 'Practice', xp: 500, requirement: 100 },
  { id: 'speed-demon', name: 'Speed Demon', description: 'Complete an interview in under 15 minutes', icon: '⚡', category: 'Practice', xp: 150, requirement: 1 },
  { id: 'marathon', name: 'Marathon Runner', description: 'Complete a 60-minute interview session', icon: '🏃', category: 'Practice', xp: 200, requirement: 1 },

  // Mastery achievements
  { id: 'perfect-score', name: 'Perfect Score', description: 'Score 100% on any question', icon: '🌟', category: 'Mastery', xp: 200, requirement: 1 },
  { id: 'star-master', name: 'STAR Master', description: 'Get perfect STAR method scores on 10 questions', icon: '⭐', category: 'Mastery', xp: 300, requirement: 10 },
  { id: 'all-categories', name: 'Well-Rounded', description: 'Practice questions from every category', icon: '🎪', category: 'Mastery', xp: 250, requirement: 4 },
  { id: 'hard-mode', name: 'Challenger', description: 'Complete 20 hard difficulty questions', icon: '🔥', category: 'Mastery', xp: 400, requirement: 20 },
  { id: 'avg-80', name: 'High Achiever', description: 'Maintain an average score above 80%', icon: '📈', category: 'Mastery', xp: 350, requirement: 80 },
  { id: 'avg-90', name: 'Elite Performer', description: 'Maintain an average score above 90%', icon: '💎', category: 'Mastery', xp: 500, requirement: 90 },
  { id: 'improvement', name: 'Growth Mindset', description: 'Improve your score by 20% over a month', icon: '📊', category: 'Mastery', xp: 300, requirement: 20 },

  // Streak achievements
  { id: '3-day-streak', name: 'Three in a Row', description: 'Practice for 3 consecutive days', icon: '🔥', category: 'Streak', xp: 100, requirement: 3 },
  { id: '7-day-streak', name: 'Week Warrior', description: 'Practice for 7 consecutive days', icon: '📅', category: 'Streak', xp: 200, requirement: 7 },
  { id: '30-day-streak', name: 'Monthly Commitment', description: 'Practice for 30 consecutive days', icon: '🏅', category: 'Streak', xp: 500, requirement: 30 },
  { id: '100-day-streak', name: 'Centurion', description: 'Practice for 100 consecutive days', icon: '👑', category: 'Streak', xp: 1000, requirement: 100 },

  // Social achievements
  { id: 'first-room', name: 'Social Butterfly', description: 'Join your first practice room', icon: '🦋', category: 'Social', xp: 100, requirement: 1 },
  { id: 'host-room', name: 'Room Host', description: 'Create and host a practice room', icon: '🏠', category: 'Social', xp: 150, requirement: 1 },
  { id: 'peer-feedback', name: 'Helpful Critic', description: 'Give feedback to 10 peers', icon: '💬', category: 'Social', xp: 200, requirement: 10 },
  { id: 'coach-chat', name: 'Coachable', description: 'Have 20 conversations with AI coach', icon: '🤖', category: 'Social', xp: 250, requirement: 20 },

  // Feature achievements
  { id: 'resume-upload', name: 'Resume Ready', description: 'Upload and analyze your resume', icon: '📄', category: 'Feature', xp: 100, requirement: 1 },
  { id: 'company-prep', name: 'Company Researcher', description: 'Complete prep for 5 different companies', icon: '🏢', category: 'Feature', xp: 200, requirement: 5 },
  { id: 'video-interview', name: 'Camera Ready', description: 'Complete an interview with video recording', icon: '📹', category: 'Feature', xp: 150, requirement: 1 },
  { id: 'voice-answer', name: 'Voice of Confidence', description: 'Answer 20 questions using voice recording', icon: '🎙️', category: 'Feature', xp: 200, requirement: 20 },
  { id: 'schedule-master', name: 'Organized Prep', description: 'Schedule and complete 10 sessions', icon: '📆', category: 'Feature', xp: 250, requirement: 10 },
];

export const levels = [
  { level: 1, name: 'Beginner', minXP: 0, maxXP: 200 },
  { level: 2, name: 'Novice', minXP: 200, maxXP: 500 },
  { level: 3, name: 'Learner', minXP: 500, maxXP: 1000 },
  { level: 4, name: 'Practitioner', minXP: 1000, maxXP: 1800 },
  { level: 5, name: 'Intermediate', minXP: 1800, maxXP: 3000 },
  { level: 6, name: 'Advanced', minXP: 3000, maxXP: 4500 },
  { level: 7, name: 'Expert', minXP: 4500, maxXP: 6500 },
  { level: 8, name: 'Master', minXP: 6500, maxXP: 9000 },
  { level: 9, name: 'Grandmaster', minXP: 9000, maxXP: 12000 },
  { level: 10, name: 'Legend', minXP: 12000, maxXP: Infinity },
];

export const dailyGoals = [
  { id: 'daily-practice', text: 'Complete 1 practice session', xp: 25, type: 'practice' },
  { id: 'daily-questions', text: 'Answer 5 questions', xp: 30, type: 'questions' },
  { id: 'daily-review', text: 'Review 3 past answers', xp: 15, type: 'review' },
  { id: 'daily-coach', text: 'Chat with AI Coach', xp: 20, type: 'coach' },
];
