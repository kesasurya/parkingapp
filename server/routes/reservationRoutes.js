const express = require('express');
const router = express.Router();

// 1. Added the new Admin functions to the imports
const { 
  createReservation, 
  getUserReservations,
  cancelReservation,
  getAdminStats,      // <-- NEW
  getAllReservations,  // <-- NEW
  getAdminAnalytics
} = require('../controllers/reservationController');

// 2. Make sure to import adminOnly so regular users can't snoop!
const { protect, adminOnly } = require('../middleware/authMiddleware');

// --- USER ROUTES ---
// Book a slot
router.post('/', protect, createReservation);

// Get my bookings
router.get('/my-bookings', protect, getUserReservations);

// --- ADMIN ROUTES (MODULE 6) ---
// Get system statistics
router.get('/admin-stats', protect, adminOnly, getAdminStats);

// Get all reservations for all users
router.get('/all', protect, adminOnly, getAllReservations);

// Get advanced analytics for admin dashboard
router.get('/admin-analytics', protect, adminOnly, getAdminAnalytics);

// --- DELETE ROUTE ---
// Cancel a reservation
router.delete('/:id', protect, cancelReservation);

module.exports = router;