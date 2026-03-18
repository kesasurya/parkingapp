const Reservation = require('../models/Reservation');
const ParkingArea = require('../models/ParkingArea');
const Notification = require('../models/Notification');
const { logAudit } = require('../utils/auditLogger');

const emitRealtimeUpdates = (req, payload) => {
  const io = req.app.get('io');
  if (!io) return;

  io.to('global').emit('parking:slot-updated', payload);
  io.to('role:admin').emit('admin:stats-changed', { at: new Date().toISOString() });
};

const createNotification = async ({ userId, type, title, message, metadata }) => {
  try {
    await Notification.create({
      user: userId,
      type,
      title,
      message,
      metadata: metadata || {},
    });
  } catch (error) {
    console.error('Notification write failed:', error.message);
  }
};

// --- MODULE 4: Create a new reservation ---
exports.createReservation = async (req, res) => {
  try {
    const { parkingAreaId, slotNumber, startTime, endTime } = req.body;
    const userId = req.user.userId; 

    if (!parkingAreaId || !slotNumber || !startTime || !endTime) {
      return res.status(400).json({ message: 'All reservation fields are required' });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      return res.status(400).json({ message: 'Invalid reservation time range' });
    }

    const areaExists = await ParkingArea.exists({ _id: parkingAreaId, 'slots.slotNumber': slotNumber });
    if (!areaExists) {
      return res.status(404).json({ message: 'Parking area or slot not found' });
    }

    const parkingArea = await ParkingArea.findOneAndUpdate(
      {
        _id: parkingAreaId,
        'slots.slotNumber': slotNumber,
        'slots.isAvailable': true
      },
      { $set: { 'slots.$.isAvailable': false } },
      { new: true }
    );

    if (!parkingArea) {
      return res.status(400).json({ message: 'Sorry, this slot is already booked!' });
    }

    const reservation = new Reservation({
      user: userId,
      parkingArea: parkingAreaId,
      slotNumber,
      startTime: start,
      endTime: end
    });

    try {
      await reservation.save();
    } catch (saveError) {
      await ParkingArea.updateOne(
        { _id: parkingAreaId, 'slots.slotNumber': slotNumber },
        { $set: { 'slots.$.isAvailable': true } }
      );
      throw saveError;
    }

    res.status(201).json({
      message: 'Parking slot reserved successfully!',
      reservation
    });

    await createNotification({
      userId,
      type: 'reservation_created',
      title: 'Reservation Confirmed',
      message: `Your reservation for slot ${slotNumber} is active.`,
      metadata: {
        reservationId: String(reservation._id),
        parkingAreaId,
        slotNumber,
      },
    });

    await logAudit({
      actor: userId,
      actorRole: req.user.role,
      action: 'reservation.created',
      entityType: 'Reservation',
      entityId: reservation._id,
      details: { parkingAreaId, slotNumber },
    });

    emitRealtimeUpdates(req, {
      action: 'booked',
      parkingAreaId,
      slotNumber,
      reservationId: reservation._id,
      status: 'occupied',
    });

    const io = req.app.get('io');
    if (io) {
      io.to('role:admin').emit('reservation:created', {
        reservationId: reservation._id,
        userId,
      });
      io.to(`user:${userId}`).emit('reservation:created', { reservationId: reservation._id });
      io.to(`user:${userId}`).emit('notification:new', { type: 'reservation_created' });
    }

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error while creating reservation' });
  }
};

// --- MODULE 5: Get booking history for the logged-in user ---
exports.getUserReservations = async (req, res) => {
  try {
    const { status = 'active' } = req.query;
    const allowedStatus = new Set(['active', 'cancelled', 'all']);

    if (!allowedStatus.has(status)) {
      return res.status(400).json({ message: 'Invalid status filter' });
    }

    const query = { user: req.user.userId };
    if (status !== 'all') {
      query.status = status;
    }

    // .populate('parkingArea') is a MERN "superpower" that joins the 
    // parking lot details (name, location) into the booking data automatically.
    const history = await Reservation.find(query)
      .populate('parkingArea')
      .sort({ createdAt: -1 });
    
    res.status(200).json(history);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error while fetching history' });
  }
}; 

// --- MODULE 6: Cancel a reservation (NEW!) ---
exports.cancelReservation = async (req, res) => {
  try {
    const reservationId = req.params.id;
    const userId = req.user.userId;

    // 1. Find the reservation
    const reservation = await Reservation.findById(reservationId);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    // 2. Security Check: Make sure the user cancelling it actually owns it!
    if (reservation.user.toString() !== userId) {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    if (reservation.status === 'cancelled') {
      return res.status(400).json({ message: 'Reservation is already cancelled' });
    }

    // 3. Find the parking area and the specific slot to make it green (available) again
    const parkingArea = await ParkingArea.findById(reservation.parkingArea);
    if (parkingArea) {
      const slot = parkingArea.slots.find(s => s.slotNumber === reservation.slotNumber);
      if (slot) {
        slot.isAvailable = true; // Turn it back to green!
        await parkingArea.save();
      }
    }

    // 4. Mark the reservation as cancelled to preserve booking history
    reservation.status = 'cancelled';
    await reservation.save();

    res.status(200).json({ message: 'Booking cancelled successfully' });

    await createNotification({
      userId,
      type: 'reservation_cancelled',
      title: 'Reservation Cancelled',
      message: `Your reservation for slot ${reservation.slotNumber} was cancelled successfully.`,
      metadata: {
        reservationId: String(reservation._id),
        parkingAreaId: String(reservation.parkingArea),
      },
    });

    await logAudit({
      actor: userId,
      actorRole: req.user.role,
      action: 'reservation.cancelled',
      entityType: 'Reservation',
      entityId: reservation._id,
      details: {
        parkingAreaId: reservation.parkingArea,
        slotNumber: reservation.slotNumber,
      },
    });

    emitRealtimeUpdates(req, {
      action: 'cancelled',
      parkingAreaId: String(reservation.parkingArea),
      slotNumber: reservation.slotNumber,
      reservationId,
      status: 'available',
    });

    const io = req.app.get('io');
    if (io) {
      io.to('role:admin').emit('reservation:cancelled', { reservationId });
      io.to(`user:${userId}`).emit('reservation:cancelled', { reservationId });
      io.to(`user:${userId}`).emit('notification:new', { type: 'reservation_cancelled' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error while cancelling reservation' });
  }
};

// --- MODULE 6: Get Admin Statistics ---
exports.getAdminStats = async (req, res) => {
  try {
    const totalReservations = await Reservation.countDocuments();
    const areas = await ParkingArea.find();
    
    let totalSlots = 0;
    let occupiedSlots = 0;

    areas.forEach(area => {
      totalSlots += area.totalSlots;
      area.slots.forEach(slot => {
        if (!slot.isAvailable) occupiedSlots++;
      });
    });

    res.status(200).json({
      totalReservations,
      totalSlots,
      occupiedSlots,
      availableSlots: totalSlots - occupiedSlots,
      totalAreas: areas.length
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching stats' });
  }
};

// --- MODULE 6: Monitor ALL Reservations (Admin Only) ---
exports.getAllReservations = async (req, res) => {
  try {
    // We use .populate() to get the actual User's name/email and the Parking Area details
    const allReservations = await Reservation.find()
      .populate('user', 'name email') 
      .populate('parkingArea', 'name location')
      .sort({ createdAt: -1 }); // Sorts by newest first
      
    res.status(200).json(allReservations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error while fetching all reservations' });
  }
};

exports.getAdminAnalytics = async (req, res) => {
  try {
    const daysParam = Number(req.query.days) || 7;
    const days = [7, 30, 90].includes(daysParam) ? daysParam : 7;

    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - (days - 1));

    const reservationsByDayRaw = await Reservation.aggregate([
      { $match: { createdAt: { $gte: start } } },
      {
        $group: {
          _id: {
            date: {
              $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
            },
            status: '$status',
          },
          count: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: '$_id.date',
          total: { $sum: '$count' },
          cancelled: {
            $sum: {
              $cond: [{ $eq: ['$_id.status', 'cancelled'] }, '$count', 0],
            },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const dayIndex = new Map(
      reservationsByDayRaw.map((item) => [item._id, { total: item.total, cancelled: item.cancelled }])
    );

    const reservationsByDay = [];
    for (let i = 0; i < days; i += 1) {
      const cursor = new Date(start);
      cursor.setDate(start.getDate() + i);
      const key = cursor.toISOString().split('T')[0];
      const current = dayIndex.get(key) || { total: 0, cancelled: 0 };
      reservationsByDay.push({
        date: key,
        total: current.total,
        cancelled: current.cancelled,
        active: current.total - current.cancelled,
      });
    }

    const lotUtilizationRaw = await Reservation.aggregate([
      {
        $lookup: {
          from: 'parkingareas',
          localField: 'parkingArea',
          foreignField: '_id',
          as: 'area',
        },
      },
      {
        $unwind: {
          path: '$area',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $group: {
          _id: '$parkingArea',
          lotName: { $first: { $ifNull: ['$area.name', 'Deleted Lot'] } },
          bookings: { $sum: 1 },
          cancellations: {
            $sum: {
              $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0],
            },
          },
        },
      },
      { $sort: { bookings: -1 } },
      { $limit: 8 },
    ]);

    const areas = await ParkingArea.find({}, 'totalSlots slots');
    let totalSlots = 0;
    let occupiedSlots = 0;

    areas.forEach((area) => {
      totalSlots += area.totalSlots;
      area.slots.forEach((slot) => {
        if (!slot.isAvailable) occupiedSlots += 1;
      });
    });

    const totalReservations = await Reservation.countDocuments();
    const cancelledReservations = await Reservation.countDocuments({ status: 'cancelled' });

    res.status(200).json({
      reservationsByDay,
      lotUtilization: lotUtilizationRaw,
      occupancyBreakdown: {
        available: Math.max(totalSlots - occupiedSlots, 0),
        occupied: occupiedSlots,
      },
      summary: {
        totalReservations,
        cancelledReservations,
        cancellationRatePercent:
          totalReservations === 0 ? 0 : Number(((cancelledReservations / totalReservations) * 100).toFixed(2)),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error while fetching analytics' });
  }
};