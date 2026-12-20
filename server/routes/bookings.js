const router = require('express').Router();
const mongoose = require('mongoose');

const Booking = require('../models/Booking');
const Service = require('../models/Service');
const Vehicle = require('../models/Vehicle');
const { protect, adminOnly } = require('../middleware/auth');

const bookingKinds = ['service', 'rental', 'test-drive'];
const bookingStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];

function validId(id) {
  return typeof id === 'string' && mongoose.isValidObjectId(id);
}

function parseDate(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function validateCustomer(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return 'Invalid booking data';
  }

  if (
    typeof data.customerName !== 'string' ||
    data.customerName.trim().length < 2 ||
    data.customerName.trim().length > 100
  ) {
    return 'Customer name must contain 2–100 characters';
  }

  if (typeof data.phone !== 'string') {
    return 'A valid phone number is required';
  }

  const phone = data.phone.trim();
  const digits = phone.replace(/\D/g, '');

  if (!/^\+?[0-9\s()-]+$/.test(phone) || digits.length < 7 || digits.length > 15) {
    return 'Enter a valid phone number';
  }

  if (data.email !== undefined && data.email !== '') {
    if (
      typeof data.email !== 'string' ||
      data.email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())
    ) {
      return 'Enter a valid email address';
    }
  }

  if (
    data.notes !== undefined &&
    (typeof data.notes !== 'string' || data.notes.length > 2000)
  ) {
    return 'Notes must be 2000 characters or fewer';
  }

  return null;
}

function bookingPayload(data, startDate, endDate, service, vehicle, total) {
  return {
    kind: data.kind,
    service: service ? service._id : undefined,
    vehicle: vehicle ? vehicle._id : undefined,
    customerName: data.customerName.trim(),
    phone: data.phone.trim(),
    email: data.email ? data.email.trim().toLowerCase() : undefined,
    startDate,
    endDate: endDate || undefined,
    notes: typeof data.notes === 'string' ? data.notes.trim() : '',
    total,
    status: 'pending'
  };
}

function sendBookingSuccess(res, booking) {
  return res.status(201).json({
    message: 'Booking request submitted successfully',
    booking: {
      id: booking._id,
      kind: booking.kind,
      total: booking.total,
      status: booking.status
    }
  });
}

// Public: create a booking.
router.post('/', async (req, res) => {
  const data = req.body;
  const customerError = validateCustomer(data);

  if (customerError) {
    return res.status(400).json({ message: customerError });
  }

  if (!bookingKinds.includes(data.kind)) {
    return res.status(400).json({ message: 'Invalid booking type' });
  }

  const startDate = parseDate(data.startDate);

  if (!startDate) {
    return res.status(400).json({ message: 'A valid start date is required' });
  }

  let endDate = null;
  let service = null;
  let vehicle = null;
  let total = 0;

  if (data.kind === 'rental') {
    if (!validId(data.vehicle)) {
      return res.status(400).json({ message: 'A valid vehicle is required' });
    }

    endDate = parseDate(data.endDate);

    if (!endDate || endDate <= startDate) {
      return res.status(400).json({
        message: 'A valid rental end date after the start date is required'
      });
    }

    const session = await mongoose.startSession();
    let booking;

    try {
      await session.withTransaction(async () => {
        // A write to the vehicle document serializes competing rental attempts.
        const lock = await Vehicle.updateOne(
          {
            _id: data.vehicle,
            listing: 'rent',
            status: 'available'
          },
          { $inc: { bookingLockVersion: 1 } },
          { session }
        );

        if (lock.matchedCount !== 1) {
          const error = new Error('Vehicle is not currently available for rent');
          error.statusCode = 400;
          throw error;
        }

        vehicle = await Vehicle.findById(data.vehicle).session(session);

        if (!vehicle || !Number.isFinite(vehicle.price) || vehicle.price <= 0) {
          const error = new Error('Rental price is not configured for this vehicle');
          error.statusCode = 400;
          throw error;
        }

        const clash = await Booking.findOne({
          vehicle: vehicle._id,
          kind: 'rental',
          status: { $in: ['pending', 'confirmed'] },
          startDate: { $lt: endDate },
          endDate: { $gt: startDate }
        }).session(session);

        if (clash) {
          const error = new Error('Vehicle already has a booking for those dates');
          error.statusCode = 409;
          throw error;
        }

        const days = Math.ceil((endDate - startDate) / 86400000);
        total = days * vehicle.price;

        const payload = bookingPayload(
          data, startDate, endDate, null, vehicle, total
        );

        const created = await Booking.create([payload], { session });
        booking = created[0];
      });
    } catch (error) {
      if (error.statusCode) {
        return res.status(error.statusCode).json({ message: error.message });
      }
      throw error;
    } finally {
      await session.endSession();
    }

    return sendBookingSuccess(res, booking);
  }

  if (data.kind === 'service') {
    if (!validId(data.service) || !validId(data.vehicle)) {
      return res.status(400).json({
        message: 'A valid service and vehicle are required'
      });
    }

    service = await Service.findById(data.service);

    if (!service || !service.active) {
      return res.status(400).json({ message: 'Selected service is unavailable' });
    }

    vehicle = await Vehicle.findById(data.vehicle);

    if (!vehicle || vehicle.status !== 'available') {
      return res.status(400).json({ message: 'Selected vehicle is unavailable' });
    }

    if (
      service.appliesTo &&
      service.appliesTo.length > 0 &&
      !service.appliesTo.includes(vehicle.type)
    ) {
      return res.status(400).json({
        message: 'This service is not available for the selected vehicle type'
      });
    }

    total = Number.isFinite(service.price) ? service.price : 0;
  }

  if (data.kind === 'test-drive') {
    if (!validId(data.vehicle)) {
      return res.status(400).json({ message: 'A valid vehicle is required' });
    }

    vehicle = await Vehicle.findById(data.vehicle);

    if (!vehicle || vehicle.status !== 'available') {
      return res.status(400).json({
        message: 'Selected vehicle is unavailable for a test drive'
      });
    }
  }

  const payload = bookingPayload(
    data, startDate, endDate, service, vehicle, total
  );

  const booking = await Booking.create(payload);
  return sendBookingSuccess(res, booking);
});

// Admin: list bookings.
router.get('/', protect, adminOnly, async (req, res) => {
  const bookings = await Booking.find()
    .populate('service')
    .populate('vehicle')
    .sort('-createdAt');

  res.json(bookings);
});

// Admin: update booking status.
router.patch('/:id', protect, adminOnly, async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid booking ID' });
  }

  if (
    !req.body ||
    typeof req.body !== 'object' ||
    Array.isArray(req.body) ||
    Object.keys(req.body).length !== 1 ||
    !bookingStatuses.includes(req.body.status)
  ) {
    return res.status(400).json({
      message: 'Provide one valid booking status'
    });
  }

  const nextStatus = req.body.status;
  const existing = await Booking.findById(req.params.id);

  if (!existing) {
    return res.status(404).json({ message: 'Booking not found' });
  }

  // Rental reactivation must be checked atomically against other bookings.
  if (
    existing.kind === 'rental' &&
    ['pending', 'confirmed'].includes(nextStatus)
  ) {
    const session = await mongoose.startSession();
    let updatedBooking;

    try {
      await session.withTransaction(async () => {
        const booking = await Booking.findById(req.params.id).session(session);

        if (!booking) {
          const error = new Error('Booking not found');
          error.statusCode = 404;
          throw error;
        }

        const lock = await Vehicle.updateOne(
          {
            _id: booking.vehicle,
            listing: 'rent',
            status: 'available'
          },
          { $inc: { bookingLockVersion: 1 } },
          { session }
        );

        if (lock.matchedCount !== 1) {
          const error = new Error('Vehicle is not currently available for rent');
          error.statusCode = 409;
          throw error;
        }

        const clash = await Booking.findOne({
          _id: { $ne: booking._id },
          vehicle: booking.vehicle,
          kind: 'rental',
          status: { $in: ['pending', 'confirmed'] },
          startDate: { $lt: booking.endDate },
          endDate: { $gt: booking.startDate }
        }).session(session);

        if (clash) {
          const error = new Error(
            'Cannot reactivate this rental because another booking occupies those dates'
          );
          error.statusCode = 409;
          throw error;
        }

        booking.status = nextStatus;
        await booking.save({ session });
        updatedBooking = booking;
      });
    } catch (error) {
      if (error.statusCode) {
        return res.status(error.statusCode).json({
          message: error.message
        });
      }
      throw error;
    } finally {
      await session.endSession();
    }

    return res.json({
      message: 'Booking status updated successfully',
      booking: updatedBooking
    });
  }

  existing.status = nextStatus;
  await existing.save();

  res.json({
    message: 'Booking status updated successfully',
    booking: existing
  });
});

module.exports = router;
