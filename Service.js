const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Service name is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Service description is required']
  },
  category: {
    type: String,
    enum: ['telemedicine', 'counseling', 'wellness_workshop', 'health_screening', 'nutrition', 'fitness', 'mental_health'],
    required: [true, 'Service category is required']
  },
  provider: {
    name: {
      type: String,
      required: [true, 'Provider name is required']
    },
    credentials: String,
    contactInfo: {
      email: String,
      phone: String
    }
  },
  duration: {
    type: Number, // in minutes
    required: [true, 'Service duration is required']
  },
  cost: {
    type: Number,
    default: 0
  },
  isVirtual: {
    type: Boolean,
    default: false
  },
  location: {
    name: String,
    address: String,
    room: String
  },
  requirements: [String],
  maxParticipants: {
    type: Number,
    default: 1
  },
  isActive: {
    type: Boolean,
    default: true
  },
  tags: [String],
  imageUrl: String
}, {
  timestamps: true
});

module.exports = mongoose.model('Service', serviceSchema);
