const mongoose = require('mongoose');

// Chat Messages Schema (Unstructured)
const chatMessageSchema = new mongoose.Schema({
  conversationId: {
    type: String,
    required: true,
    index: true
  },
  senderId: {
    type: Number,
    required: true
  },
  receiverId: {
    type: Number,
    required: true
  },
  senderRole: {
    type: String,
    enum: ['student', 'alumni', 'admin'],
    required: true
  },
  message: {
    type: String,
    required: true
  },
  messageType: {
    type: String,
    enum: ['text', 'file', 'image', 'video'],
    default: 'text'
  },
  fileUrl: String,
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Video Call Logs
const videoCallLogSchema = new mongoose.Schema({
  callId: {
    type: String,
    required: true,
    unique: true
  },
  mentorshipId: Number,
  initiatorId: {
    type: Number,
    required: true
  },
  participantId: {
    type: Number,
    required: true
  },
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: Date,
  duration: Number, // in seconds
  callQuality: {
    type: String,
    enum: ['excellent', 'good', 'fair', 'poor']
  },
  status: {
    type: String,
    enum: ['initiated', 'ongoing', 'completed', 'missed', 'rejected'],
    default: 'initiated'
  }
});

// Activity Logs (System logs, user activities)
const activityLogSchema = new mongoose.Schema({
  userId: Number,
  userRole: {
    type: String,
    enum: ['student', 'alumni', 'admin']
  },
  action: {
    type: String,
    required: true
  },
  entityType: String, // mentorship, event, payment, etc.
  entityId: Number,
  details: mongoose.Schema.Types.Mixed,
  ipAddress: String,
  userAgent: String,
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Event Details (Rich content, attendee interactions)
const eventDetailSchema = new mongoose.Schema({
  eventId: {
    type: Number,
    required: true,
    unique: true
  },
  agenda: [{
    time: String,
    topic: String,
    speaker: String
  }],
  resources: [{
    title: String,
    url: String,
    type: String
  }],
  recordings: [{
    title: String,
    url: String,
    duration: Number,
    uploadedAt: Date
  }],
  feedback: [{
    userId: Number,
    rating: Number,
    comment: String,
    submittedAt: {
      type: Date,
      default: Date.now
    }
  }],
  liveChat: [{
    userId: Number,
    userName: String,
    message: String,
    timestamp: Date
  }]
});

// Notifications
const notificationSchema = new mongoose.Schema({
  userId: {
    type: Number,
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['mentorship', 'event', 'badge', 'payment', 'message', 'system'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: String,
  data: mongoose.Schema.Types.Mixed,
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: Date,
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Gamification Achievements Log
const achievementLogSchema = new mongoose.Schema({
  userId: {
    type: Number,
    required: true,
    index: true
  },
  achievementType: {
    type: String,
    required: true
  },
  title: String,
  description: String,
  xpEarned: Number,
  metadata: mongoose.Schema.Types.Mixed,
  timestamp: {
    type: Date,
    default: Date.now
  }
});

// System Analytics (Time-series data)
const analyticsSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    index: true
  },
  metric: {
    type: String,
    required: true,
    index: true
  },
  value: Number,
  metadata: mongoose.Schema.Types.Mixed
});

// Create indexes
chatMessageSchema.index({ senderId: 1, receiverId: 1 });
chatMessageSchema.index({ createdAt: -1 });
notificationSchema.index({ userId: 1, isRead: 1 });
activityLogSchema.index({ userId: 1, timestamp: -1 });

// Export models
module.exports = {
  ChatMessage: mongoose.model('ChatMessage', chatMessageSchema),
  VideoCallLog: mongoose.model('VideoCallLog', videoCallLogSchema),
  ActivityLog: mongoose.model('ActivityLog', activityLogSchema),
  EventDetail: mongoose.model('EventDetail', eventDetailSchema),
  Notification: mongoose.model('Notification', notificationSchema),
  AchievementLog: mongoose.model('AchievementLog', achievementLogSchema),
  Analytics: mongoose.model('Analytics', analyticsSchema)
};


