const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema({
  slotNumber: {
    type: String,
    required: true,
  },
  isAvailable: {
    type: Boolean,
    default: true,
  }
});

const parkingAreaSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  location: {
    type: String,
    required: true,
  },
  totalSlots: {
    type: Number,
    required: true,
  },
  // We embed the slot details directly into the parking area
  slots: [slotSchema] 
}, { timestamps: true });

module.exports = mongoose.model('ParkingArea', parkingAreaSchema);