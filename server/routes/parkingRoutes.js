const express = require('express');
const router = express.Router();

// Notice we added deleteParkingArea to the imports
const { 
  createParkingArea, 
  getAllParkingAreas,
  deleteParkingArea // <-- ADDED THIS
} = require('../controllers/parkingAreaController');

const { protect, adminOnly } = require('../middleware/authMiddleware');

// POST request: Create a new area (Admin only)
router.post('/', protect, adminOnly, createParkingArea);

// GET request: Fetch all areas (Any logged-in user)
router.get('/', protect, getAllParkingAreas);

// DELETE request: Remove an area (Admin only)
router.delete('/:id', protect, adminOnly, deleteParkingArea); // <-- ADDED THIS ROUTE

module.exports = router;