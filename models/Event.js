const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Event description is required'],
  },
  club: {
    type: String,
    required: [true, 'Club name is required'],
  },
  clubHead: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  venue: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Venue',
    default: null,
  },
  venueName: { type: String, default: '' }, // denormalized for display
  date: {
    type: Date,
    required: [true, 'Event date is required'],
  },
  startTime: { type: String, required: true }, // "10:00 AM"
  endTime:   { type: String, required: true },
  registrationFee: {
    type: Number,
    default: 0,
    min: [0, 'Fee cannot be negative'],
  },
  maxParticipants: { type: Number, default: 100 },
  category: {
    type: String,
    enum: ['Cultural', 'Technical', 'Sports', 'Literary', 'Workshop', 'Other'],
    default: 'Other',
  },
  thumbnail: {
    public_id: { type: String, default: 'default' },
    secure_url: { type: String, default: 'https://via.placeholder.com/400x200?text=Event' },
  },
  status: {
    type: String,
    enum: ['PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'CANCELLED', 'COMPLETED'],
    default: 'PENDING_APPROVAL',
  },
  registeredStudents: [{
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    registeredAt: { type: Date, default: Date.now },
    paymentStatus: { type: String, enum: ['PAID', 'FREE', 'PENDING'], default: 'PENDING' },
  }],
  tags: [String],
  isPublished: { type: Boolean, default: false },
  approvalDocumentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PermissionRequest',
    default: null,
  },
}, { timestamps: true });

// Virtual: registered count
eventSchema.virtual('registeredCount').get(function () {
  return this.registeredStudents.length;
});

eventSchema.set('toJSON', { virtuals: true });
eventSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Event', eventSchema);
