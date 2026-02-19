import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
  },
  password: {
    type: String,
    required: false,
    minlength: [8, 'Password must be at least 8 characters'],
    select: false, // Don't include password in queries by default
  },
  provider: {
    type: String,
    enum: ['credentials', 'google', 'github', 'linkedin'],
    default: 'credentials',
  },
  providerId: {
    type: String,
    default: null,
  },
  avatar: {
    type: String,
    default: null,
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },
  targetRole: {
    type: String,
    default: '',
  },
  experienceLevel: {
    type: String,
    enum: ['Entry-Level', 'Mid-Level', 'Senior', 'Lead/Principal', 'Executive'],
    default: 'Mid-Level',
  },
  xp: {
    type: Number,
    default: 0,
  },
  level: {
    type: Number,
    default: 1,
  },
  streak: {
    type: Number,
    default: 0,
  },
  totalSessions: {
    type: Number,
    default: 0,
  },
  avgScore: {
    type: Number,
    default: 0,
  },
  lastActiveDate: {
    type: Date,
    default: null,
  },
  bookmarkedQuestions: {
    type: [String],
    default: [],
  },
  unlockedAchievements: {
    type: [String],
    default: [],
  },
  categoryScores: {
    type: Map,
    of: Number,
    default: {},
  },
  weeklyScores: {
    type: [{ week: String, score: Number }],
    default: [],
  },
  scheduledSessions: {
    type: [new mongoose.Schema({
      id: String,
      date: String,
      time: String,
      type: String,     // Interview Type (Technical, Behavioral, etc.)
      duration: String, // standardized as string "30m 0s"
      reminder: Boolean,
    }, { _id: false })],
    default: [],
  },
  joinedDate: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

// Calculate level from XP
UserSchema.methods.calculateLevel = function () {
  // Every 500 XP = 1 level
  this.level = Math.floor(this.xp / 500) + 1;
  return this.level;
};

// Update streak
UserSchema.methods.updateStreak = function () {
  const now = new Date();
  const lastActive = this.lastActiveDate;

  if (!lastActive) {
    this.streak = 1;
  } else {
    const diffDays = Math.floor((now - lastActive) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      this.streak += 1;
    } else if (diffDays > 1) {
      this.streak = 1;
    }
    // If same day, no change
  }

  this.lastActiveDate = now;
  return this.streak;
};

// Force recompilation of model in dev mode to apply schema changes
if (mongoose.models.User) {
  delete mongoose.models.User;
}

export default mongoose.model('User', UserSchema);
