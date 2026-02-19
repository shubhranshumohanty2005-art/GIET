import mongoose from 'mongoose';

const MessageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['user', 'assistant'],
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const ChatHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  title: {
    type: String,
    default: 'New Conversation',
    maxlength: 120,
  },
  messages: {
    type: [MessageSchema],
    default: [],
    validate: {
      validator: function (arr) {
        return arr.length <= 200;
      },
      message: 'Conversation cannot exceed 200 messages',
    },
  },
}, {
  timestamps: true,
});

// Auto-generate title from first user message
ChatHistorySchema.pre('save', function (next) {
  if (this.title === 'New Conversation' && this.messages.length > 0) {
    const firstUserMsg = this.messages.find(m => m.role === 'user');
    if (firstUserMsg) {
      this.title = firstUserMsg.content.substring(0, 100) + (firstUserMsg.content.length > 100 ? '...' : '');
    }
  }
  next();
});

export default mongoose.models.ChatHistory || mongoose.model('ChatHistory', ChatHistorySchema);
