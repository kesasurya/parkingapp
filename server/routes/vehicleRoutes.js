const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const { getMyVehicles, createVehicle, deleteVehicle } = require('../controllers/vehicleController');

router.get('/', protect, getMyVehicles);
router.post('/', protect, createVehicle);
router.delete('/:id', protect, deleteVehicle);

module.exports = router;
