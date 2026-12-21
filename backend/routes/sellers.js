const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Listing = require('../models/Listing');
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

router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const seller = await User.findById(req.params.id).select('-password').lean();
    if (!seller || seller.role !== 'seller') {
      return res.status(404).json({ error: 'Seller not found.' });
    }

    const listings = await Listing.find({ seller_id: seller._id, sold: false })
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      seller: {
        user_id: seller._id,
        email: seller.email,
        full_name: seller.full_name,
        role: seller.role,
        created_at: seller.createdAt,
      },
      listings: listings.map((l) => ({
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
    if (err.name === 'CastError') {
      return res.status(404).json({ error: 'Seller not found.' });
    }
    next(err);
  }
});

module.exports = router;
