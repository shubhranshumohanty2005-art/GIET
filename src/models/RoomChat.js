import mongoose from 'mongoose';

const MessageSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  userName: {
    type: String,
    required: true,
  },
  text: {
    type: String,
    required: true,
    maxlength: 500,
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

const RoomChatSchema = new mongoose.Schema({
  roomId: {
    type: Number,
    required: true,
    index: true,
  },
  messages: {
    type: [MessageSchema],
    default: [],
  },
}, {
  timestamps: true,
});

// Auto-expire room chats after 24 hours of inactivity
RoomChatSchema.index({ updatedAt: 1 }, { expireAfterSeconds: 86400 });

export default mongoose.models.RoomChat || mongoose.model('RoomChat', RoomChatSchema);
