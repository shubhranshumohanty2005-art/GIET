import mongoose from 'mongoose';

const ChecklistItemSchema = new mongoose.Schema({
  text: { type: String, required: true },
  completed: { type: Boolean, default: false },
});

const ChecklistSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200,
  },
  items: {
    type: [ChecklistItemSchema],
    default: [],
  },
  color: {
    type: String,
    default: '#6366f1',
  },
}, {
  timestamps: true,
});

export default mongoose.models.Checklist || mongoose.model('Checklist', ChecklistSchema);
