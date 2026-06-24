const mongoose = require('mongoose');
const { getModel } = require('../config/db');

const PaymentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'completed', 'refunded'], 
    default: 'pending' 
  },
  transactionId: { type: String, required: true },
  method: { type: String, default: 'mock' }
}, { timestamps: true });

module.exports = getModel('Payment', PaymentSchema, 'payments');
