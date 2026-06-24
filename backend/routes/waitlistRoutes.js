const express = require('express');
const router = express.Router();
const Waitlist = require('../models/Waitlist');
const { protect } = require('../middleware/authMiddleware');

// @desc    Join waitlist for a restaurant and slot
// @route   POST /api/waitlist/join
// @access  Private
router.post('/join', protect, async (req, res) => {
  const { restaurant, date, slot, guestCount } = req.body;

  try {
    // Check if user is already on the waitlist for this slot
    const existingWait = await Waitlist.findOne({
      user: req.user._id,
      restaurant,
      date,
      slot,
      status: 'waiting'
    });

    if (existingWait) {
      return res.status(400).json({ message: 'You are already on the waitlist for this slot' });
    }

    // Get current queue count for this restaurant, date, slot
    const queueCount = await Waitlist.countDocuments({
      restaurant,
      date,
      slot,
      status: 'waiting'
    });

    const waitlist = await Waitlist.create({
      user: req.user._id,
      restaurant,
      date,
      slot,
      guestCount,
      queuePosition: queueCount + 1
    });

    const populated = await Waitlist.findById(waitlist._id)
      .populate('restaurant')
      .populate('user');

    // Notify sockets
    const io = req.app.get('io');
    if (io) {
      io.emit('waitlistUpdated', {
        restaurantId: restaurant,
        date,
        slot
      });
    }

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get user's waitlist entries
// @route   GET /api/waitlist/user
// @access  Private
router.get('/user', protect, async (req, res) => {
  try {
    const list = await Waitlist.find({ user: req.user._id, status: 'waiting' })
      .populate('restaurant');
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Cancel waitlist entry
// @route   POST /api/waitlist/:id/cancel
// @access  Private
router.post('/:id/cancel', protect, async (req, res) => {
  try {
    const waitlist = await Waitlist.findById(req.params.id);
    if (!waitlist) {
      return res.status(404).json({ message: 'Waitlist entry not found' });
    }

    if (waitlist.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    waitlist.status = 'cancelled';
    await waitlist.save();

    // Adjust positions of remaining items in queue
    const remainingQueue = await Waitlist.find({
      restaurant: waitlist.restaurant,
      date: waitlist.date,
      slot: waitlist.slot,
      status: 'waiting',
      queuePosition: { $gt: waitlist.queuePosition }
    });

    for (const item of remainingQueue) {
      item.queuePosition -= 1;
      await item.save();
    }

    // Notify sockets
    const io = req.app.get('io');
    if (io) {
      io.emit('waitlistUpdated', {
        restaurantId: waitlist.restaurant,
        date: waitlist.date,
        slot: waitlist.slot
      });
    }

    res.json({ message: 'Waitlist entry cancelled', waitlist });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
