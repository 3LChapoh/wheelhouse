const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 120
  },
  category: {
    type: String,
    enum: ['wash', 'servicing', 'repair', 'custom'],
    required: true
  },
  appliesTo: [{
    type: String,
    enum: ['car', 'motorbike', 'bicycle']
  }],
  price: {
    type: Number,
    min: 0
  },
  durationMins: {
    type: Number,
    min: 1
  },
  description: {
    type: String,
    maxlength: 2000,
    default: ''
  },
  isDemo: {
    type: Boolean,
    default: false
  },
  active: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);
