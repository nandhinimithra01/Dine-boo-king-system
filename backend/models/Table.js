const mongoose = require('mongoose');
const { getModel } = require('../config/db');

const TableSchema = new mongoose.Schema({
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  tableNumber: { type: String, required: true },
  capacity: { type: Number, required: true }, // e.g. 2, 4, 6, 8 seats
  position: {
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 }
  }
}, { timestamps: true });

module.exports = getModel('Table', TableSchema, 'tables');
