const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  subject: { type: String, required: true },
  content: { type: String, required: true },
  // Optional: link to a permission request context
  relatedRequest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PermissionRequest',
    default: null,
  },
  isRead: { type: Boolean, default: false },
  readAt: { type: Date, default: null },
  messageType: {
    type: String,
    enum: ['GENERAL', 'APPROVAL_UPDATE', 'SIGNATURE_REQUEST', 'REJECTION', 'QUERY'],
    default: 'GENERAL',
  },
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);
