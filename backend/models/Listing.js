const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, default: '', maxlength: 2000 },
  category: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  seller_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  seller_name: { type: String, required: true },
  image_url: { type: String, default: '' },
  sold: { type: Boolean, default: false },
}, { timestamps: true });

listingSchema.index({ title: 'text', description: 'text' });
listingSchema.index({ category: 1, sold: 1 });
listingSchema.index({ seller_id: 1 });

module.exports = mongoose.model('Listing', listingSchema);
