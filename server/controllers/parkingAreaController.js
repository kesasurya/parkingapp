const ParkingArea = require('../models/ParkingArea');
const { logAudit } = require('../utils/auditLogger');

const emitAreaChange = (req, payload) => {
  const io = req.app.get('io');
  if (!io) return;

  io.to('global').emit('parking:area-changed', payload);
  io.to('role:admin').emit('admin:stats-changed', { at: new Date().toISOString() });
};

// 1. Create a new parking area (Admin only)
exports.createParkingArea = async (req, res) => {
  try {
    const { name, location, totalSlots } = req.body;
    const normalizedName = String(name || '').trim();
    const normalizedLocation = String(location || '').trim();
    const normalizedTotalSlots = Number(totalSlots);

    if (!normalizedName || !normalizedLocation || !Number.isInteger(normalizedTotalSlots)) {
      return res.status(400).json({ message: 'Name, location and a valid slot count are required' });
    }

    if (normalizedTotalSlots < 1 || normalizedTotalSlots > 1000) {
      return res.status(400).json({ message: 'Total slots must be between 1 and 1000' });
    }

    const slots = [];
    for (let i = 1; i <= normalizedTotalSlots; i++) {
      slots.push({
        slotNumber: `A${i}`,
        isAvailable: true
      });
    }

    const parkingArea = new ParkingArea({
      name: normalizedName,
      location: normalizedLocation,
      totalSlots: normalizedTotalSlots,
      slots 
    });

    await parkingArea.save();

    res.status(201).json({ 
      message: 'Parking area created successfully!', 
      parkingArea 
    });

    await logAudit({
      actor: req.user.userId,
      actorRole: req.user.role,
      action: 'parking_area.created',
      entityType: 'ParkingArea',
      entityId: parkingArea._id,
      details: {
        name: normalizedName,
        location: normalizedLocation,
        totalSlots: normalizedTotalSlots,
      },
    });

    emitAreaChange(req, {
      action: 'created',
      parkingAreaId: parkingArea._id,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error while creating parking area' });
  }
};

// 2. Get all parking areas and their current slot status (Public/Users)
exports.getAllParkingAreas = async (req, res) => {
  try {
    const parkingAreas = await ParkingArea.find();
    res.status(200).json(parkingAreas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error while fetching parking areas' });
  }
};

// 3. NEW: Delete a parking area (Admin only)
exports.deleteParkingArea = async (req, res) => {
  try {
    const areaId = req.params.id;
    
    const deletedArea = await ParkingArea.findByIdAndDelete(areaId);
    if (!deletedArea) {
      return res.status(404).json({ message: 'Parking area not found' });
    }

    res.status(200).json({ message: 'Parking area deleted successfully' });

    await logAudit({
      actor: req.user.userId,
      actorRole: req.user.role,
      action: 'parking_area.deleted',
      entityType: 'ParkingArea',
      entityId: deletedArea._id,
      details: {
        name: deletedArea.name,
        location: deletedArea.location,
      },
    });

    emitAreaChange(req, {
      action: 'deleted',
      parkingAreaId: deletedArea._id,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error while deleting parking area' });
  }
};