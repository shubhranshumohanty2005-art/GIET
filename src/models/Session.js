import mongoose from 'mongoose';

const SessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
  type: {
    type: String,
    enum: ['Behavioral', 'Technical', 'Situational', 'HR', 'Mixed'],
    required: true,
  },
  questions: {
    type: Number,
    required: true,
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  duration: {
    type: Number,
    required: true, // in minutes
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium',
  },
  feedback: {
    type: String,
    default: '',
  },
  answers: {
    type: [{
      questionId: String,
      questionText: String,
      category: String,
      answer: String,
      score: Number,
      strengths: [String],
      improvements: [String],
      tips: [String],
    }],
    default: [],
  },
  bodyLanguage: {
    avgMotionScore: { type: Number, default: 0, min: 0, max: 100 },
    shakeCount: { type: Number, default: 0 },
    fidgetScore: { type: Number, default: 0, min: 0, max: 100 },
    stillnessPercent: { type: Number, default: 100, min: 0, max: 100 },
    warningCount: { type: Number, default: 0 },
    bodyLanguageScore: { type: Number, default: 100, min: 0, max: 100 },
    timeline: [{
      minute: Number,
      motionScore: Number,
    }],
  },
}, {
  timestamps: true,
});

export default mongoose.models.Session || mongoose.model('Session', SessionSchema);
