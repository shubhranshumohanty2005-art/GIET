import mongoose from 'mongoose';

const QuestionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Question title is required'],
    trim: true,
  },
  category: {
    type: String,
    required: true,
    enum: ['Behavioral', 'Technical', 'Situational', 'HR', 'System Design', 'Problem Solving'],
  },
  difficulty: {
    type: String,
    required: true,
    enum: ['Easy', 'Medium', 'Hard'],
  },
  industry: {
    type: String,
    default: 'General',
  },
  hint: {
    type: String,
    default: '',
  },
  answer: {
    type: String,
    default: '',
  },
  tags: {
    type: [String],
    default: [],
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

export default mongoose.models.Question || mongoose.model('Question', QuestionSchema);
