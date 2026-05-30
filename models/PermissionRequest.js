const mongoose = require('mongoose');

const signatureSchema = new mongoose.Schema({
  professor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  professorName: { type: String, required: true },
  professorTitle: { type: String, required: true },
  status: {
    type: String,
    enum: ['PENDING', 'SIGNED', 'REJECTED'],
    default: 'PENDING',
  },
  remarks: { type: String, default: '' },
  signedAt: { type: Date, default: null },
});

const permissionRequestSchema = new mongoose.Schema({
  requestedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  clubName: { type: String, required: true },
  eventTitle: { type: String, required: true },
  eventDescription: { type: String, required: true },
  requestedVenue: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Venue',
    required: true,
  },
  requestedDate: { type: Date, required: true },
  startTime: { type: String, required: true },
  endTime:   { type: String, required: true },
  estimatedAttendees: { type: Number, required: true },
  registrationFee: { type: Number, default: 0 },
  category: {
    type: String,
    enum: ['Cultural', 'Technical', 'Sports', 'Literary', 'Workshop', 'Other'],
    default: 'Other',
  },
  additionalRequirements: { type: String, default: '' },
  // Multi-level approval chain
  signatures: [signatureSchema],
  overallStatus: {
    type: String,
    enum: ['DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'PARTIALLY_APPROVED', 'APPROVED', 'REJECTED'],
    default: 'DRAFT',
  },
  // Reference to created event (after approval)
  linkedEvent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    default: null,
  },
  rejectionReason: { type: String, default: '' },
  submittedAt: { type: Date, default: null },
}, { timestamps: true });

module.exports = mongoose.model('PermissionRequest', permissionRequestSchema);
