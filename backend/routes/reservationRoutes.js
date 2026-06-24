const express = require('express');
const router = express.Router();
const Reservation = require('../models/Reservation');
const Table = require('../models/Table');
const Waitlist = require('../models/Waitlist');
const { protect } = require('../middleware/authMiddleware');

// @desc    Get user's reservations
// @route   GET /api/reservations/user
// @access  Private
router.get('/user', protect, async (req, res) => {
  try {
    const reservations = await Reservation.find({ user: req.user._id })
      .populate('restaurant')
      .populate('table');
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get occupied tables for a restaurant on date and slot
// @route   GET /api/reservations/restaurant/:restaurantId/occupied
// @access  Public
router.get('/restaurant/:restaurantId/occupied', async (req, res) => {
  const { date, slot } = req.query;
  if (!date || !slot) {
    return res.status(400).json({ message: 'Date and slot are required parameters' });
  }

  try {
    const activeReservations = await Reservation.find({
      restaurant: req.params.restaurantId,
      date,
      slot,
      status: { $in: ['pending', 'confirmed', 'checked-in'] }
    });

    const occupiedTableIds = activeReservations.map(resv => {
      // Handle fallback objects vs standard mongoose objectIDs
      return typeof resv.table === 'object' ? (resv.table._id || resv.table.id) : resv.table;
    });

    res.json(occupiedTableIds);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a reservation (with concurrency check)
// @route   POST /api/reservations
// @access  Private
router.post('/', protect, async (req, res) => {
  const { restaurant, table, date, slot, guestCount, paymentId } = req.body;

  try {
    // Check if table exists
    const tableObj = await Table.findById(table);
    if (!tableObj) {
      return res.status(404).json({ message: 'Table not found' });
    }

    // CONCURRENCY CHECK: Verify if table is already booked for date and slot
    const existingReservation = await Reservation.findOne({
      table,
      date,
      slot,
      status: { $in: ['pending', 'confirmed', 'checked-in'] }
    });

    if (existingReservation) {
      return res.status(400).json({ 
        message: 'This table has already been booked by another user for this slot. Please choose another table.' 
      });
    }

    const reservation = await Reservation.create({
      user: req.user._id,
      restaurant,
      table,
      date,
      slot,
      guestCount,
      paymentStatus: 'paid',
      paymentId: paymentId || `MOCK_TXN_${Date.now()}`
    });

    // Fetch populated reservation for Socket response
    const populated = await Reservation.findById(reservation._id)
      .populate('restaurant')
      .populate('table');

    // Notify clients about updated table availability
    const io = req.app.get('io');
    if (io) {
      io.emit('tableBooked', {
        restaurantId: restaurant,
        tableId: table,
        date,
        slot,
        reservation: populated
      });
    }

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Cancel a reservation
// @route   POST /api/reservations/:id/cancel
// @access  Private
router.post('/:id/cancel', protect, async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    // Auth check (either owner or admin/staff)
    const isOwner = reservation.user.toString() === req.user._id.toString();
    const isStaff = req.user.role === 'staff' || req.user.role === 'admin';
    if (!isOwner && !isStaff) {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    reservation.status = 'cancelled';
    reservation.paymentStatus = 'refunded';
    await reservation.save();

    // Trigger Socket update
    const io = req.app.get('io');
    if (io) {
      io.emit('tableReleased', {
        restaurantId: reservation.restaurant,
        tableId: reservation.table,
        date: reservation.date,
        slot: reservation.slot
      });
    }

    // WAITLIST CHECK: Find first waiting customer for this slot and restaurant
    const nextInWaitlist = await Waitlist.findOne({
      restaurant: reservation.restaurant,
      date: reservation.date,
      slot: reservation.slot,
      status: 'waiting'
    });

    if (nextInWaitlist) {
      // Promote waitlisted customer (notify or auto-promote them)
      nextInWaitlist.status = 'promoted';
      await nextInWaitlist.save();

      // Send socket alert that someone on waitlist was promoted
      if (io) {
        io.emit('waitlistPromoted', {
          waitlistId: nextInWaitlist._id,
          userId: nextInWaitlist.user,
          restaurantId: reservation.restaurant,
          date: reservation.date,
          slot: reservation.slot
        });
      }
    }

    res.json({ message: 'Reservation cancelled successfully', reservation });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
