const mongoose = require('mongoose');

const adminSetupSchema = new mongoose.Schema({
  _id: { type: String, default: 'initial-admin' },
  completedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AdminSetup', adminSetupSchema);
