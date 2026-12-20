const express = require('express');
const router = express.Router();
const Listing = require('../models/Listing');
const User = require('../models/User');
const { authenticate, requireRole } = require('../middleware/auth');

const CATEGORIES = ['Electronics', 'Furniture', 'Clothing', 'Books', 'Home', 'Sports', 'Music', 'Other'];

router.get('/', async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const pageSize = Math.min(parseInt(req.query.page_size) || 8, 50);
    const category = req.query.category || '';
    const q = req.query.q || '';

    const filter = { sold: false };
    if (category && CATEGORIES.includes(category)) {
      filter.category = category;
    }
    if (q) {
      filter.$text = { $search: q };
    }

    const count = await Listing.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(count / pageSize));
    const start = (page - 1) * pageSize;

    const listings = await Listing.find(filter)
      .sort({ createdAt: -1 })
      .skip(start)
      .limit(pageSize)
      .lean();

    res.json({
      count,
      page,
      page_size: pageSize,
      total_pages: totalPages,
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

router.post('/', authenticate, requireRole('seller'), async (req, res, next) => {
  try {
    const { title, price, category, description, image_url } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Title is required.' });
    }
    if (!price || price <= 0) {
      return res.status(400).json({ error: 'Price must be greater than 0.' });
    }
    if (!category || !CATEGORIES.includes(category)) {
      return res.status(400).json({ error: `Category must be one of: ${CATEGORIES.join(', ')}.` });
    }

    const listing = await Listing.create({
      title: title.trim(),
      price: Number(price),
      category,
      description: description || '',
      image_url: image_url || '',
      seller_id: req.user._id,
      seller_name: req.user.full_name,
    });

    res.status(201).json({
      id: listing._id,
      title: listing.title,
      description: listing.description,
      category: listing.category,
      price: listing.price,
      seller_id: listing.seller_id,
      seller_name: listing.seller_name,
      image_url: listing.image_url,
      sold: listing.sold,
      created_at: listing.createdAt,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id).lean();
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found.' });
    }

    let isOwner = false;
    if (req.user && String(req.user._id) === String(listing.seller_id)) {
      isOwner = true;
    }

    if (listing.sold && !isOwner) {
      return res.status(404).json({ error: 'This listing does not exist or has been sold.' });
    }

    res.json({
      id: listing._id,
      title: listing.title,
      description: listing.description,
      category: listing.category,
      price: listing.price,
      seller_id: listing.seller_id,
      seller_name: listing.seller_name,
      image_url: listing.image_url,
      sold: listing.sold,
      created_at: listing.createdAt,
      is_owner: isOwner,
    });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(404).json({ error: 'Listing not found.' });
    }
    next(err);
  }
});

router.patch('/:id', authenticate, requireRole('seller'), async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found.' });
    }

    if (String(listing.seller_id) !== String(req.user._id)) {
      return res.status(403).json({ error: 'You can only edit or delete your own listings.' });
    }

    const { title, price, category, description, image_url, sold } = req.body;
    if (title !== undefined) listing.title = title.trim();
    if (price !== undefined) listing.price = Number(price);
    if (category !== undefined) listing.category = category;
    if (description !== undefined) listing.description = description;
    if (image_url !== undefined) listing.image_url = image_url;
    if (sold !== undefined) listing.sold = sold;

    await listing.save();

    res.json({
      id: listing._id,
      title: listing.title,
      description: listing.description,
      category: listing.category,
      price: listing.price,
      seller_id: listing.seller_id,
      seller_name: listing.seller_name,
      image_url: listing.image_url,
      sold: listing.sold,
      created_at: listing.createdAt,
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', authenticate, requireRole('seller'), async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found.' });
    }

    if (String(listing.seller_id) !== String(req.user._id)) {
      return res.status(403).json({ error: 'You can only delete your own listings.' });
    }

    await listing.deleteOne();
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    next(err);
  }
});

router.get('/my/listings', authenticate, requireRole('seller'), async (req, res, next) => {
  try {
    const listings = await Listing.find({ seller_id: req.user._id }).sort({ createdAt: -1 }).lean();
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

router.get('/categories', (req, res) => {
  res.json({ results: CATEGORIES });
});

module.exports = router;
