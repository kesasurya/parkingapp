const Vehicle = require('../models/Vehicle');

exports.getMyVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ user: req.user.userId }).sort({ isPrimary: -1, createdAt: -1 });
    res.status(200).json(vehicles);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error while fetching vehicles' });
  }
};

exports.createVehicle = async (req, res) => {
  try {
    const { plateNumber, vehicleType, color, model, isPrimary } = req.body;
    const normalizedPlate = String(plateNumber || '').trim().toUpperCase();

    if (!normalizedPlate) {
      return res.status(400).json({ message: 'Plate number is required' });
    }

    if (isPrimary) {
      await Vehicle.updateMany({ user: req.user.userId }, { $set: { isPrimary: false } });
    }

    const vehicle = await Vehicle.create({
      user: req.user.userId,
      plateNumber: normalizedPlate,
      vehicleType: vehicleType || 'car',
      color: color || '',
      model: model || '',
      isPrimary: Boolean(isPrimary),
    });

    res.status(201).json(vehicle);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Vehicle plate already exists in your profile' });
    }

    console.error(error);
    res.status(500).json({ message: 'Server error while creating vehicle' });
  }
};

exports.deleteVehicle = async (req, res) => {
  try {
    const deleted = await Vehicle.findOneAndDelete({ _id: req.params.id, user: req.user.userId });
    if (!deleted) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    res.status(200).json({ message: 'Vehicle removed successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error while deleting vehicle' });
  }
};
