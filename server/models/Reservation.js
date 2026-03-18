const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Links this reservation to a specific User
    required: true,
  },
  parkingArea: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ParkingArea', // Links to a specific Parking Area
    required: true,
  },
  slotNumber: {
    type: String,
    required: true,
  },
  startTime: {
    type: Date,
    required: true,
  },
  endTime: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled'],
    default: 'active',
  }
}, { timestamps: true });

module.exports = mongoose.model('Reservation', reservationSchema);