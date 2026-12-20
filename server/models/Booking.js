const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  kind: {
    type: String,
    enum: ['service', 'rental', 'test-drive'],
    required: true
  },
  service: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service'
  },
  vehicle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle'
  },
  customerName: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 100
  },
  phone: {
    type: String,
    required: true,
    trim: true,
    maxlength: 20
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    maxlength: 254
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: Date,
  notes: {
    type: String,
    trim: true,
    maxlength: 2000,
    default: ''
  },
  total: {
    type: Number,
    min: 0,
    required: true,
    default: 0
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'completed', 'cancelled'],
    default: 'pending'
  }
}, { timestamps: true });

bookingSchema.index({
  vehicle: 1,
  kind: 1,
  status: 1,
  startDate: 1,
  endDate: 1
});

module.exports = mongoose.model('Booking', bookingSchema);
