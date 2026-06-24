const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');
const { protect } = require('../middleware/authMiddleware');
const { v4: uuidv4 } = require('uuid');

// @desc    Initiate a mock payment session
// @route   POST /api/payments/create-session
// @access  Private
router.post('/create-session', protect, async (req, res) => {
  const { amount } = req.body;
  if (!amount) {
    return res.status(400).json({ message: 'Amount is required' });
  }

  try {
    const sessionDetails = {
      orderId: `ORDER_${uuidv4().substring(0, 8).toUpperCase()}`,
      amount: amount,
      currency: 'INR',
      merchantName: 'Dine Booking Premium'
    };
    res.json(sessionDetails);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Verify mock payment transaction
// @route   POST /api/payments/verify
// @access  Private
router.post('/verify', protect, async (req, res) => {
  const { amount, transactionId, status, method } = req.body;

  try {
    const payment = await Payment.create({
      user: req.user._id,
      amount,
      status: status || 'completed',
      transactionId: transactionId || `TXN_${uuidv4().substring(0, 10).toUpperCase()}`,
      method: method || 'mock'
    });

    res.status(201).json({ success: true, payment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
