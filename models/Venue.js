const mongoose = require('mongoose');

const venueSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Venue name is required'],
    unique: true,
    trim: true,
  },
  location: { type: String, required: true },
  capacity: { type: Number, required: true },
  facilities: [String], // ['Projector', 'AC', 'Sound System', etc.]
  isAvailable: { type: Boolean, default: true },
  image: {
    public_id: { type: String, default: 'default' },
    secure_url: { type: String, default: 'https://via.placeholder.com/400x200?text=Venue' },
  },
  managedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // professor
    default: null,
  },
  bookedDates: [{
    date: Date,
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' },
    startTime: String,
    endTime: String,
  }],
}, { timestamps: true });

module.exports = mongoose.model('Venue', venueSchema);
