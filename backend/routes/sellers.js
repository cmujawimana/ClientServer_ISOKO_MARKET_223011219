const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, async (req, res, next) => {
  try {
    const sellers = await User.find({ role: 'seller' }).sort({ full_name: 1, email: 1 }).select('-password').lean();
    res.json({
      results: sellers.map((s) => ({
        user_id: s._id,
        email: s.email,
        full_name: s.full_name,
        role: s.role,
        created_at: s.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
