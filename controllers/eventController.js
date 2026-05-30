const Event = require('../models/Event');
const Venue = require('../models/Venue');

// @GET /api/v1/events  - public: list all approved+published events
exports.getAllEvents = async (req, res, next) => {
  try {
    const { category, search, page = 1, limit = 12, sortBy = 'date' } = req.query;

    const filter = { status: 'APPROVED', isPublished: true };
    if (category) filter.category = category;
    if (search) filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { club: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Event.countDocuments(filter);

    const events = await Event.find(filter)
      .populate('clubHead', 'name email avatar')
      .populate('venue', 'name location capacity')
      .sort({ [sortBy]: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      data: { events, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (err) {
    next(err);
  }
};

// @GET /api/v1/events/:id
exports.getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('clubHead', 'name email avatar phone')
      .populate('venue', 'name location capacity facilities image');

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    res.status(200).json({ success: true, data: { event } });
  } catch (err) {
    next(err);
  }
};

// @POST /api/v1/events  - CLUB_HEAD only (creates after permission approved)
exports.createEvent = async (req, res, next) => {
  try {
    const { title, description, club, venue, date, startTime, endTime,
      registrationFee, maxParticipants, category, tags } = req.body;

    const venueDoc = await Venue.findById(venue);
    const event = await Event.create({
      title, description, club, venue,
      venueName: venueDoc ? venueDoc.name : '',
      date, startTime, endTime,
      registrationFee: registrationFee || 0,
      maxParticipants: maxParticipants || 100,
      category: category || 'Other',
      tags: tags || [],
      clubHead: req.user._id,
      status: 'PENDING_APPROVAL',
      isPublished: false,
    });

    res.status(201).json({ success: true, message: 'Event created, pending approval.', data: { event } });
  } catch (err) {
    next(err);
  }
};

// @PUT /api/v1/events/:id  - CLUB_HEAD (own events) or admin
exports.updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });

    if (req.user.role === 'CLUB_HEAD' && event.clubHead.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only update your own events.' });
    }

    const updated = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.status(200).json({ success: true, message: 'Event updated.', data: { event: updated } });
  } catch (err) {
    next(err);
  }
};

// @DELETE /api/v1/events/:id
exports.deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });

    if (req.user.role === 'CLUB_HEAD' && event.clubHead.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    await event.deleteOne();
    res.status(200).json({ success: true, message: 'Event deleted.' });
  } catch (err) {
    next(err);
  }
};

// @POST /api/v1/events/:id/register  - STUDENT
exports.registerForEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });
    if (event.status !== 'APPROVED') return res.status(400).json({ success: false, message: 'Event is not open for registration.' });

    const alreadyRegistered = event.registeredStudents.find(
      (r) => r.student.toString() === req.user._id.toString()
    );
    if (alreadyRegistered) return res.status(409).json({ success: false, message: 'Already registered.' });

    if (event.registeredStudents.length >= event.maxParticipants) {
      return res.status(400).json({ success: false, message: 'Event is full.' });
    }

    event.registeredStudents.push({
      student: req.user._id,
      paymentStatus: event.registrationFee === 0 ? 'FREE' : 'PENDING',
    });
    await event.save();

    res.status(200).json({ success: true, message: 'Registered successfully!' });
  } catch (err) {
    next(err);
  }
};

// @DELETE /api/v1/events/:id/register  - STUDENT unregister
exports.unregisterFromEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });

    event.registeredStudents = event.registeredStudents.filter(
      (r) => r.student.toString() !== req.user._id.toString()
    );
    await event.save();

    res.status(200).json({ success: true, message: 'Unregistered successfully.' });
  } catch (err) {
    next(err);
  }
};

// @GET /api/v1/events/my-events  - CLUB_HEAD: their events
exports.getMyEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ clubHead: req.user._id })
      .populate('venue', 'name location')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: { events } });
  } catch (err) {
    next(err);
  }
};

// @GET /api/v1/events/registered  - STUDENT: events they registered for
exports.getRegisteredEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ 'registeredStudents.student': req.user._id })
      .populate('venue', 'name location')
      .sort({ date: 1 });
    res.status(200).json({ success: true, data: { events } });
  } catch (err) {
    next(err);
  }
};

// @PATCH /api/v1/events/:id/publish  - PROFESSOR: approve/publish event
exports.publishEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { isPublished: true, status: 'APPROVED' },
      { new: true }
    );
    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });
    res.status(200).json({ success: true, message: 'Event published.', data: { event } });
  } catch (err) {
    next(err);
  }
};
