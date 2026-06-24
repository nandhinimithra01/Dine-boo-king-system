const mongoose = require('mongoose');
const { getModel } = require('../config/db');

const ReservationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  table: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', required: true },
  date: { type: String, required: true }, // Format: YYYY-MM-DD
  slot: { type: String, required: true }, // e.g. "06:00 PM"
  guestCount: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'confirmed', 'checked-in', 'completed', 'cancelled'], 
    default: 'confirmed' 
  },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'paid' },
  paymentId: { type: String }
}, { timestamps: true });

module.exports = getModel('Reservation', ReservationSchema, 'reservations');
