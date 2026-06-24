const express = require('express');
const router = express.Router();
const Reservation = require('../models/Reservation');
const Restaurant = require('../models/Restaurant');
const Table = require('../models/Table');
const Waitlist = require('../models/Waitlist');
const Payment = require('../models/Payment');
const { protect, staffOrAdmin } = require('../middleware/authMiddleware');

// @desc    Get dashboard metrics (counts, revenue, occupancy)
// @route   GET /api/admin/metrics
// @access  Private/Staff
router.get('/metrics', protect, staffOrAdmin, async (req, res) => {
  try {
    const totalReservations = await Reservation.countDocuments({ status: { $ne: 'cancelled' } });
    const pendingReservations = await Reservation.countDocuments({ status: 'confirmed' });
    const checkedInReservations = await Reservation.countDocuments({ status: 'checked-in' });
    const waitlistCount = await Waitlist.countDocuments({ status: 'waiting' });
    
    // Revenue sum
    const completedPayments = await Payment.find({ status: 'completed' });
    const totalRevenue = completedPayments.reduce((acc, pay) => acc + pay.amount, 0);

    // Total tables vs booked tables
    const totalTables = await Table.countDocuments();
    const activeBookings = await Reservation.countDocuments({ 
      status: { $in: ['confirmed', 'checked-in'] }
    });

    const occupancyRate = totalTables > 0 ? Math.round((activeBookings / totalTables) * 100) : 0;

    // Get live reservation lists
    const liveReservations = await Reservation.find({})
      .populate('restaurant')
      .populate('table')
      .populate('user');

    // Get waitlist queue details
    const liveWaitlist = await Waitlist.find({ status: 'waiting' })
      .populate('restaurant')
      .populate('user');

    res.json({
      metrics: {
        totalReservations,
        pendingReservations,
        checkedInReservations,
        waitlistCount,
        totalRevenue,
        occupancyRate
      },
      liveReservations: liveReservations.reverse(),
      liveWaitlist
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get analytics for graphs
// @route   GET /api/admin/analytics
// @access  Private/Staff
router.get('/analytics', protect, staffOrAdmin, async (req, res) => {
  try {
    const reservations = await Reservation.find({ status: { $ne: 'cancelled' } }).populate('restaurant');

    // Peak hours calculation (bookings count per slot)
    const slotCounts = {};
    // Cuisine revenue distribution
    const cuisineRevenue = {};
    
    // Process reservations
    for (const r of reservations) {
      // Slot tracking
      slotCounts[r.slot] = (slotCounts[r.slot] || 0) + 1;
      
      // Cuisine revenue tracking (approximate by summing transaction amounts associated or base amount of 1000 per booking)
      if (r.restaurant && r.restaurant.cuisine) {
        const cuisine = r.restaurant.cuisine;
        cuisineRevenue[cuisine] = (cuisineRevenue[cuisine] || 0) + 1000; // Mock: 1000 per booking
      }
    }

    const peakHoursData = Object.keys(slotCounts).map(slot => ({
      slot,
      bookings: slotCounts[slot]
    }));

    const cuisineData = Object.keys(cuisineRevenue).map(cuisine => ({
      cuisine,
      revenue: cuisineRevenue[cuisine]
    }));

    res.json({
      peakHours: peakHoursData,
      cuisineRevenue: cuisineData
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update reservation status (check-in, check-out, cancel)
// @route   PUT /api/admin/reservations/:id
// @access  Private/Staff
router.put('/reservations/:id', protect, staffOrAdmin, async (req, res) => {
  const { status } = req.body;
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    reservation.status = status;
    await reservation.save();

    // Notify sockets
    const io = req.app.get('io');
    if (io) {
      io.emit('reservationStatusChanged', {
        reservationId: reservation._id,
        status: status,
        restaurantId: reservation.restaurant,
        tableId: reservation.table,
        date: reservation.date,
        slot: reservation.slot
      });
      
      // If completed or cancelled, release the table
      if (status === 'completed' || status === 'cancelled') {
        io.emit('tableReleased', {
          restaurantId: reservation.restaurant,
          tableId: reservation.table,
          date: reservation.date,
          slot: reservation.slot
        });
      }
    }

    res.json(reservation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
