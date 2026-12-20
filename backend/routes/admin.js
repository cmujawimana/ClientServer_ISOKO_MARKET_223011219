const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Listing = require('../models/Listing');
const Message = require('../models/Message');
const { authenticate, requireRole } = require('../middleware/auth');

router.get('/dashboard', authenticate, requireRole('admin'), async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const byRole = {};
    for (const role of ['buyer', 'seller', 'admin']) {
      byRole[role] = await User.countDocuments({ role });
    }
    const totalListings = await Listing.countDocuments();
    const activeListings = await Listing.countDocuments({ sold: false });
    const soldListings = await Listing.countDocuments({ sold: true });
    const totalMessages = await Message.countDocuments();

    // Listings per category
    const categoryStats = await Listing.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    const byCategory = {};
    categoryStats.forEach((c) => { byCategory[c._id] = c.count; });

    // Listings over time (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const listingsOverTime = await Listing.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      users: { total: totalUsers, by_role: byRole },
      listings: { total: totalListings, active: activeListings, sold: soldListings },
      messages: totalMessages,
      analytics: {
        by_category: byCategory,
        over_time: listingsOverTime,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/users', authenticate, requireRole('admin'), async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).select('-password').lean();
    res.json({
      results: users.map((u) => ({
        user_id: u._id,
        email: u.email,
        full_name: u.full_name,
        role: u.role,
        created_at: u.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/listings', authenticate, requireRole('admin'), async (req, res, next) => {
  try {
    const listings = await Listing.find().sort({ createdAt: -1 }).lean();
    res.json({
      results: listings.map((l) => ({
        id: l._id,
        title: l.title,
        description: l.description,
        category: l.category,
        price: l.price,
        seller_id: l.seller_id,
        seller_name: l.seller_name,
        image_url: l.image_url,
        sold: l.sold,
        created_at: l.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/messages', authenticate, requireRole('admin'), async (req, res, next) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 }).limit(200).lean();
    res.json({
      results: messages.map((m) => ({
        id: m._id,
        listing_id: m.listing,
        sender_id: m.sender_id,
        sender_name: m.sender_name,
        body: m.body,
        created_at: m.createdAt,
        direction: 'all',
      })),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
