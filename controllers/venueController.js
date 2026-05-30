const Venue = require('../models/Venue');

exports.getAllVenues = async (req, res, next) => {
  try {
    const venues = await Venue.find().populate('managedBy', 'name email');
    res.status(200).json({ success: true, data: { venues } });
  } catch (err) { next(err); }
};

exports.getVenueById = async (req, res, next) => {
  try {
    const venue = await Venue.findById(req.params.id).populate('managedBy', 'name email');
    if (!venue) return res.status(404).json({ success: false, message: 'Venue not found.' });
    res.status(200).json({ success: true, data: { venue } });
  } catch (err) { next(err); }
};

exports.createVenue = async (req, res, next) => {
  try {
    const venue = await Venue.create({ ...req.body, managedBy: req.user._id });
    res.status(201).json({ success: true, data: { venue } });
  } catch (err) { next(err); }
};

exports.updateVenue = async (req, res, next) => {
  try {
    const venue = await Venue.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!venue) return res.status(404).json({ success: false, message: 'Venue not found.' });
    res.status(200).json({ success: true, data: { venue } });
  } catch (err) { next(err); }
};

exports.deleteVenue = async (req, res, next) => {
  try {
    const venue = await Venue.findByIdAndDelete(req.params.id);
    if (!venue) return res.status(404).json({ success: false, message: 'Venue not found.' });
    res.status(200).json({ success: true, message: 'Venue deleted.' });
  } catch (err) { next(err); }
};
