const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const Listing = require('../models/Listing');
const { authenticate, requireRole } = require('../middleware/auth');

router.post('/:listingId', authenticate, requireRole('buyer'), async (req, res, next) => {
  try {
    const { listingId } = req.params;
    const { body } = req.body;

    if (!body || !body.trim()) {
      return res.status(400).json({ error: 'Message cannot be empty.' });
    }
    if (body.trim().length > 1000) {
      return res.status(400).json({ error: 'Message must be 1000 characters or fewer.' });
    }

    const listing = await Listing.findById(listingId);
    if (!listing || listing.sold) {
      return res.status(404).json({ error: 'This listing does not exist or has been sold.' });
    }

    const message = await Message.create({
      listing: listingId,
      sender_id: req.user._id,
      sender_name: req.user.full_name,
      body: body.trim(),
    });

    res.status(201).json({
      id: message._id,
      listing_id: message.listing,
      listing_title: listing.title,
      sender_id: message.sender_id,
      sender_name: message.sender_name,
      body: message.body,
      created_at: message.createdAt,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/', authenticate, async (req, res, next) => {
  try {
    const messages = await Message.find({
      $or: [
        { sender_id: req.user._id },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const listings = await Listing.find({ seller_id: req.user._id }).select('_id').lean();
    const listingIds = listings.map((l) => l._id);

    const receivedMessages = await Message.find({
      listing: { $in: listingIds },
      sender_id: { $ne: req.user._id },
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const all = [...messages, ...receivedMessages].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 100);

    res.json({
      results: all.map((m) => ({
        id: m._id,
        listing_id: m.listing,
        sender_id: m.sender_id,
        sender_name: m.sender_name,
        body: m.body,
        created_at: m.createdAt,
        direction: String(m.sender_id) === String(req.user._id) ? 'sent' : 'received',
      })),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
