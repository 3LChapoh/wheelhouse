const router = require('express').Router();
const mongoose = require('mongoose');
const Vehicle = require('../models/Vehicle');
const { protect, adminOnly } = require('../middleware/auth');

const allowedTypes = ['car', 'motorbike', 'bicycle'];
const allowedListings = ['sale', 'rent'];
const allowedStatuses = ['available', 'sold', 'rented'];

router.get('/', async (req, res) => {
  const { type, listing, isCustom, featured, maxPrice, status } = req.query;
  const query = {};

  if (type !== undefined) {
    if (!allowedTypes.includes(type)) {
      return res.status(400).json({ message: 'Invalid vehicle type' });
    }
    query.type = type;
  }

  if (listing !== undefined) {
    if (!allowedListings.includes(listing)) {
      return res.status(400).json({ message: 'Invalid listing type' });
    }
    query.listing = listing;
  }

  for (const [key, value] of [['isCustom', isCustom], ['featured', featured]]) {
    if (value !== undefined) {
      if (!['true', 'false'].includes(value)) {
        return res.status(400).json({ message: `${key} must be true or false` });
      }
      query[key] = value === 'true';
    }
  }

  if (maxPrice !== undefined) {
    const price = Number(maxPrice);
    if (!Number.isFinite(price) || price < 0) {
      return res.status(400).json({ message: 'Invalid maximum price' });
    }
    query.price = { $lte: price };
  }

  if (status !== undefined) {
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid vehicle status' });
    }
    query.status = status;
  }

  const vehicles = await Vehicle.find(query).sort({ createdAt: -1 });
  res.json({ count: vehicles.length, vehicles });
});

router.get('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid vehicle ID' });
  }

  const vehicle = await Vehicle.findById(req.params.id);

  if (!vehicle) {
    return res.status(404).json({ message: 'Vehicle not found' });
  }

  res.json(vehicle);
});

router.post('/', protect, adminOnly, async (req, res) => {
  const vehicle = await Vehicle.create(req.body);
  res.status(201).json(vehicle);
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid vehicle ID' });
  }

  const vehicle = await Vehicle.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  if (!vehicle) {
    return res.status(404).json({ message: 'Vehicle not found' });
  }

  res.json(vehicle);
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid vehicle ID' });
  }

  const vehicle = await Vehicle.findByIdAndDelete(req.params.id);

  if (!vehicle) {
    return res.status(404).json({ message: 'Vehicle not found' });
  }

  res.json({ message: 'Vehicle deleted successfully' });
});

module.exports = router;
