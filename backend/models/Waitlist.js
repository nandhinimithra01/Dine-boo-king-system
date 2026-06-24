const mongoose = require('mongoose');
const { getModel } = require('../config/db');

const WaitlistSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  date: { type: String, required: true }, // Format: YYYY-MM-DD
  slot: { type: String, required: true }, // e.g. "06:00 PM"
  guestCount: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['waiting', 'promoted', 'cancelled'], 
    default: 'waiting' 
  },
  queuePosition: { type: Number, required: true }
}, { timestamps: true });

module.exports = getModel('Waitlist', WaitlistSchema, 'waitlists');
