const cron = require('node-cron');
const Reservation = require('../models/Reservation');
const ParkingArea = require('../models/ParkingArea');
const Notification = require('../models/Notification');
const { logAudit } = require('../utils/auditLogger');

exports.startReservationExpiryJob = (app) => {
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      const expiredReservations = await Reservation.find({
        status: 'active',
        endTime: { $lte: now },
      }).limit(200);

      if (expiredReservations.length === 0) return;

      const io = app.get('io');

      for (const reservation of expiredReservations) {
        await Reservation.updateOne(
          { _id: reservation._id, status: 'active' },
          { $set: { status: 'completed' } }
        );

        await ParkingArea.updateOne(
          { _id: reservation.parkingArea, 'slots.slotNumber': reservation.slotNumber },
          { $set: { 'slots.$.isAvailable': true } }
        );

        await Notification.create({
          user: reservation.user,
          type: 'reservation_completed',
          title: 'Reservation Completed',
          message: `Your parking reservation for slot ${reservation.slotNumber} has ended and the slot is now released.`,
          metadata: {
            reservationId: String(reservation._id),
            parkingAreaId: String(reservation.parkingArea),
          },
        });

        await logAudit({
          action: 'reservation.auto_completed',
          entityType: 'Reservation',
          entityId: reservation._id,
          details: {
            parkingAreaId: reservation.parkingArea,
            slotNumber: reservation.slotNumber,
          },
        });

        if (io) {
          io.to('global').emit('parking:slot-updated', {
            action: 'auto_completed',
            parkingAreaId: String(reservation.parkingArea),
            slotNumber: reservation.slotNumber,
            reservationId: String(reservation._id),
            status: 'available',
          });
          io.to(`user:${reservation.user}`).emit('reservation:completed', {
            reservationId: String(reservation._id),
          });
          io.to('role:admin').emit('admin:stats-changed', { at: new Date().toISOString() });
        }
      }
    } catch (error) {
      console.error('Reservation expiry job error:', error.message);
    }
  });
};
