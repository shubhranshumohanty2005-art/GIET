import mongoose from 'mongoose';

const CompanySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
  },
  logo: {
    type: String,
    default: '🏢',
  },
  color: {
    type: String,
    default: '#6366f1',
  },
  rounds: {
    type: [String],
    default: [],
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium',
  },
  interviewStyle: {
    type: String,
    default: '',
  },
  culture: {
    type: String,
    default: '',
  },
  techStack: {
    type: [String],
    default: [],
  },
  sampleQuestions: {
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

export default mongoose.models.Company || mongoose.model('Company', CompanySchema);
