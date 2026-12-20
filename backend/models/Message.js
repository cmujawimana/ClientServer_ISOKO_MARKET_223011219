const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
  sender_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sender_name: { type: String, required: true },
  body: { type: String, required: true, maxlength: 1000 },
}, { timestamps: true });

messageSchema.index({ listing: 1, createdAt: -1 });
messageSchema.index({ sender_id: 1 });

module.exports = mongoose.model('Message', messageSchema);
