const mongoose = require('mongoose');
module.exports = mongoose.model('Vehicle', new mongoose.Schema({
title: { type: String, required: true },
type: { type: String, enum: ['car', 'motorbike', 'bicycle'], required: true },
listing: { type: String, enum: ['sale', 'rent'], default: 'sale' },
isCustom: { type: Boolean, default: false },
 isDemo: { type: Boolean, default: false },
make: String, model: String, year: Number,
price: Number, mileage: Number, fuel: String, transmission: String,
description: String, images: [String],
featured: { type: Boolean, default: false },
status: { type: String, enum: ['available', 'sold', 'rented'], default: 'available' },
bookingLockVersion: { type: Number, default: 0, select: false }
}, { timestamps: true }));
