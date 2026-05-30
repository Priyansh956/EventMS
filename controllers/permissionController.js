const PermissionRequest = require('../models/PermissionRequest');
const User = require('../models/User');
const Event = require('../models/Event');
const Venue = require('../models/Venue');
const sendEmail = require('../utils/sendEmail');

// @POST /api/v1/permissions  - CLUB_HEAD: create permission request
exports.createPermissionRequest = async (req, res, next) => {
  try {
    const {
      eventTitle, eventDescription, requestedVenue, requestedDate,
      startTime, endTime, estimatedAttendees, registrationFee,
      category, additionalRequirements,
    } = req.body;

    // Check duplicate eventTitle for this club that is NOT REJECTED
    const existing = await PermissionRequest.findOne({
      eventTitle,
      clubName: req.user.clubName,
      overallStatus: { $ne: 'REJECTED' }
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `An active proposal for "${eventTitle}" already exists (Status: ${existing.overallStatus}).`
      });
    }

    // Fetch all professors to set up approval chain
    const professors = await User.find({ role: 'PROFESSOR' });

    const signatures = professors.map(prof => ({
      professor: prof._id,
      professorName: prof.name,
      professorTitle: prof.professorTitle || 'Professor',
      status: 'PENDING',
    }));

    const request = await PermissionRequest.create({
      requestedBy: req.user._id,
      clubName: req.user.clubName,
      eventTitle, eventDescription, requestedVenue, requestedDate,
      startTime, endTime, estimatedAttendees,
      registrationFee: registrationFee || 0,
      category: category || 'Other',
      additionalRequirements: additionalRequirements || '',
      signatures,
      overallStatus: 'SUBMITTED',
      submittedAt: new Date(),
    });

    // Notify all professors by email
    await Promise.allSettled(professors.map(prof =>
      sendEmail({
        to: prof.email,
        subject: `New Permission Request: ${eventTitle}`,
        html: `<p>Hi ${prof.name},</p><p><strong>${req.user.name}</strong> from <strong>${req.user.clubName}</strong> has submitted a permission request for <strong>${eventTitle}</strong>.</p><p>Please log in to review and sign.</p>`,
      })
    ));

    await request.populate('requestedVenue', 'name location');
    res.status(201).json({ success: true, message: 'Permission request submitted.', data: { request } });
  } catch (err) {
    next(err);
  }
};

// @GET /api/v1/permissions/my-requests  - CLUB_HEAD: own requests
exports.getMyRequests = async (req, res, next) => {
  try {
    const requests = await PermissionRequest.find({ requestedBy: req.user._id })
      .populate('requestedVenue', 'name location capacity')
      .populate('signatures.professor', 'name professorTitle avatar')
      .populate('linkedEvent', 'title status')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: { requests } });
  } catch (err) {
    next(err);
  }
};

// @GET /api/v1/permissions  - PROFESSOR: all requests pending their sig
exports.getAllRequests = async (req, res, next) => {
  try {
    const filter = req.user.role === 'PROFESSOR'
      ? { 'signatures.professor': req.user._id }
      : {};

    const requests = await PermissionRequest.find(filter)
      .populate('requestedBy', 'name email clubName avatar')
      .populate('requestedVenue', 'name location capacity')
      .populate('signatures.professor', 'name professorTitle')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: { requests } });
  } catch (err) {
    next(err);
  }
};

// @GET /api/v1/permissions/:id
exports.getRequestById = async (req, res, next) => {
  try {
    const request = await PermissionRequest.findById(req.params.id)
      .populate('requestedBy', 'name email clubName avatar phone')
      .populate('requestedVenue', 'name location capacity facilities image')
      .populate('signatures.professor', 'name professorTitle department avatar');

    if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });

    res.status(200).json({ success: true, data: { request } });
  } catch (err) {
    next(err);
  }
};

// @PATCH /api/v1/permissions/:id/sign  - PROFESSOR: sign or reject
exports.signRequest = async (req, res, next) => {
  try {
    const { action, remarks } = req.body; // action: 'SIGN' | 'REJECT'
    const request = await PermissionRequest.findById(req.params.id)
      .populate('requestedBy', 'name email');

    if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });

    const sigIndex = request.signatures.findIndex(
      (s) => s.professor.toString() === req.user._id.toString()
    );

    if (sigIndex === -1) {
      return res.status(403).json({ success: false, message: 'You are not in the approval chain for this request.' });
    }

    request.signatures[sigIndex].status = action === 'SIGN' ? 'SIGNED' : 'REJECTED';
    request.signatures[sigIndex].remarks = remarks || '';
    request.signatures[sigIndex].signedAt = new Date();

    // Recalculate overall status
    const allSigned  = request.signatures.every(s => s.status === 'SIGNED');
    const anyRejected = request.signatures.some(s => s.status === 'REJECTED');

    if (anyRejected) {
      request.overallStatus = 'REJECTED';
      request.rejectionReason = remarks || 'Rejected by a professor.';
    } else if (allSigned) {
      request.overallStatus = 'APPROVED';
      // Auto-create the event
      const venue = await Venue.findById(request.requestedVenue);
      const event = await Event.create({
        title: request.eventTitle,
        description: request.eventDescription,
        club: request.clubName,
        clubHead: request.requestedBy._id,
        venue: request.requestedVenue,
        venueName: venue ? venue.name : '',
        date: request.requestedDate,
        startTime: request.startTime,
        endTime: request.endTime,
        registrationFee: request.registrationFee,
        category: request.category,
        status: 'APPROVED',
        isPublished: true,
        approvalDocumentId: request._id,
      });
      request.linkedEvent = event._id;
    } else {
      request.overallStatus = 'UNDER_REVIEW';
    }

    await request.save();

    // Notify club head
    const statusMsg = action === 'SIGN'
      ? `signed by ${req.user.name} (${req.user.professorTitle})`
      : `rejected by ${req.user.name} (${req.user.professorTitle})`;

    await sendEmail({
      to: request.requestedBy.email,
      subject: `Permission Request Update: ${request.eventTitle}`,
      html: `<p>Your request for <strong>${request.eventTitle}</strong> has been ${statusMsg}.</p>${remarks ? `<p>Remarks: ${remarks}</p>` : ''}${allSigned ? '<p>🎉 All signatures obtained! Your event is now live.</p>' : ''}`,
    });

    res.status(200).json({ success: true, message: `Request ${action === 'SIGN' ? 'signed' : 'rejected'} successfully.`, data: { request } });
  } catch (err) {
    next(err);
  }
};

// @DELETE /api/v1/permissions/:id  - CLUB_HEAD (own) or PROFESSOR
exports.deletePermissionRequest = async (req, res, next) => {
  try {
    const request = await PermissionRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });

    // Restrict so that club heads can only delete their own requests
    if (req.user.role === 'CLUB_HEAD' && request.requestedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this request.' });
    }

    await request.deleteOne();
    res.status(200).json({ success: true, message: 'Permission request deleted.' });
  } catch (err) {
    next(err);
  }
};
