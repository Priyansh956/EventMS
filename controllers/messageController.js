const Message = require('../models/Message');
const User = require('../models/User');

// @POST /api/v1/messages  - send a message
exports.sendMessage = async (req, res, next) => {
  try {
    const { receiverId, subject, content, relatedRequest, messageType } = req.body;

    const receiver = await User.findById(receiverId);
    if (!receiver) return res.status(404).json({ success: false, message: 'Receiver not found.' });

    // Role restrictions: professors <-> club heads only
    const allowedPairs = [
      ['PROFESSOR', 'CLUB_HEAD'],
      ['CLUB_HEAD', 'PROFESSOR'],
    ];
    const pairOk = allowedPairs.some(([a, b]) => req.user.role === a && receiver.role === b);
    if (!pairOk) {
      return res.status(403).json({ success: false, message: 'Messages can only be exchanged between professors and club heads.' });
    }

    const message = await Message.create({
      sender: req.user._id,
      receiver: receiverId,
      subject, content,
      relatedRequest: relatedRequest || null,
      messageType: messageType || 'GENERAL',
    });

    await message.populate('sender', 'name avatar role');
    await message.populate('receiver', 'name avatar role');

    res.status(201).json({ success: true, message: 'Message sent.', data: { message } });
  } catch (err) {
    next(err);
  }
};

// @GET /api/v1/messages/inbox
exports.getInbox = async (req, res, next) => {
  try {
    const messages = await Message.find({ receiver: req.user._id })
      .populate('sender', 'name avatar role clubName professorTitle')
      .populate('relatedRequest', 'eventTitle overallStatus')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: { messages } });
  } catch (err) {
    next(err);
  }
};

// @GET /api/v1/messages/sent
exports.getSent = async (req, res, next) => {
  try {
    const messages = await Message.find({ sender: req.user._id })
      .populate('receiver', 'name avatar role clubName professorTitle')
      .populate('relatedRequest', 'eventTitle overallStatus')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: { messages } });
  } catch (err) {
    next(err);
  }
};

// @GET /api/v1/messages/:id
exports.getMessageById = async (req, res, next) => {
  try {
    const message = await Message.findById(req.params.id)
      .populate('sender', 'name avatar role clubName professorTitle')
      .populate('receiver', 'name avatar role')
      .populate('relatedRequest', 'eventTitle overallStatus');

    if (!message) return res.status(404).json({ success: false, message: 'Message not found.' });

    // Mark as read if receiver
    if (message.receiver._id.toString() === req.user._id.toString() && !message.isRead) {
      message.isRead = true;
      message.readAt = new Date();
      await message.save();
    }

    res.status(200).json({ success: true, data: { message } });
  } catch (err) {
    next(err);
  }
};

// @DELETE /api/v1/messages/:id
exports.deleteMessage = async (req, res, next) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) return res.status(404).json({ success: false, message: 'Message not found.' });

    if (message.sender.toString() !== req.user._id.toString() && message.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    await message.deleteOne();
    res.status(200).json({ success: true, message: 'Message deleted.' });
  } catch (err) {
    next(err);
  }
};

// @GET /api/v1/messages/unread-count
exports.getUnreadCount = async (req, res, next) => {
  try {
    const count = await Message.countDocuments({ receiver: req.user._id, isRead: false });
    res.status(200).json({ success: true, data: { count } });
  } catch (err) {
    next(err);
  }
};

// @GET /api/v1/messages/professors  - get list of professors (for club heads to message)
exports.getProfessors = async (req, res, next) => {
  try {
    const professors = await User.find({ role: 'PROFESSOR' }).select('name email professorTitle department avatar');
    res.status(200).json({ success: true, data: { professors } });
  } catch (err) {
    next(err);
  }
};
