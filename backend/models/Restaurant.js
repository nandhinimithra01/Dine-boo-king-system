const mongoose = require('mongoose');
const { getModel } = require('../config/db');

const RestaurantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  cuisine: { type: String, required: true },
  rating: { type: Number, default: 4.5 },
  image: { type: String },
  address: { type: String },
  phone: { type: String },
  priceRange: { type: String, default: '$$' },
  slots: [{ type: String }] // e.g. ["12:00 PM", "02:00 PM", "06:00 PM", "08:00 PM", "10:00 PM"]
}, { timestamps: true });

module.exports = getModel('Restaurant', RestaurantSchema, 'restaurants');
