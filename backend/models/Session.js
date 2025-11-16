const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  role: {
    type: String,
    required: [true, 'Please provide a role'],
    trim: true,
  },
  experience: {
    type: String,
    required: [true, 'Please provide experience level'],
    trim: true,
  },
  topicsToFocus: {
    type: String,
    required: [true, 'Please provide topics to focus on'],
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  aiResponse: {
    type: String,
    default: '',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Session', sessionSchema);

