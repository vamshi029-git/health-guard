const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Campaign title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Campaign description is required']
  },
  type: {
    type: String,
    enum: ['blood_drive', 'mental_health_awareness', 'vaccination', 'wellness', 'safety', 'nutrition', 'fitness'],
    required: [true, 'Campaign type is required']
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required']
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required']
  },
  location: {
    name: String,
    address: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Organizer is required']
  },
  targetAudience: {
    type: String,
    enum: ['students', 'community', 'all'],
    default: 'all'
  },
  maxParticipants: {
    type: Number
  },
  currentParticipants: {
    type: Number,
    default: 0
  },
  requirements: [String],
  benefits: [String],
  isVirtual: {
    type: Boolean,
    default: false
  },
  meetingLink: String,
  status: {
    type: String,
    enum: ['draft', 'active', 'completed', 'cancelled'],
    default: 'draft'
  },
  imageUrl: String,
  tags: [String],
  participants: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['registered', 'attended', 'completed'],
      default: 'registered'
    }
  }],
  resources: [{
    title: String,
    url: String,
    type: {
      type: String,
      enum: ['document', 'video', 'link', 'image']
    }
  }]
}, {
  timestamps: true
});

// Index for efficient queries
campaignSchema.index({ startDate: 1, endDate: 1 });
campaignSchema.index({ type: 1, status: 1 });

module.exports = mongoose.model('Campaign', campaignSchema);
