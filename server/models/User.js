import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: false,
  },
  provider: {
    type: String,
    enum: ['local', 'google'],
    default: 'local',
  },
  googleId: {
    type: String,
    sparse: true,
  },
  selectedMascot: {
    type: String,
    default: 'The go-getter',
  },
  onboardingCompleted: {
    type: Boolean,
    default: false,
  },
  educationLevel: {
    type: String,
    default: '',
  },
  fieldOfStudy: {
    type: String,
    default: '',
  },
  role: {
    type: String,
    enum: ['Student', 'Guest', 'Admin'],
    default: 'Student',
  },
  status: {
    type: String,
    enum: ['Active', 'Pending', 'Suspended'],
    default: 'Active',
  },
  points: {
    type: Number,
    default: 0,
  },
  streak: {
    type: Number,
    default: 0,
  },
  lastActive: {
    type: Date,
    default: Date.now,
  },
  studyPreferences: {
    mainGoal: { type: String, default: '' },
    dailyGoal: { type: String, default: '20 minutes' },
    firstSubject: { type: String, default: '' },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export const User = mongoose.models.User || mongoose.model('User', userSchema);
