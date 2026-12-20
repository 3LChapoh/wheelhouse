const router = require('express').Router();
const mongoose = require('mongoose');

const Service = require('../models/Service');
const { protect, adminOnly } = require('../middleware/auth');

const categories = ['wash', 'servicing', 'repair', 'custom'];
const vehicleTypes = ['car', 'motorbike', 'bicycle'];

const allowedFields = [
  'name',
  'category',
  'appliesTo',
  'price',
  'durationMins',
  'description',
  'active'
];

function validateService(data, partial = false) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return 'Invalid service data';
  }

  if (!partial || data.name !== undefined) {
    if (
      typeof data.name !== 'string' ||
      data.name.trim().length < 2 ||
      data.name.trim().length > 120
    ) return 'Service name must contain 2–120 characters';
  }

  if (!partial || data.category !== undefined) {
    if (!categories.includes(data.category)) {
      return 'Invalid service category';
    }
  }

  if (data.appliesTo !== undefined) {
    if (
      !Array.isArray(data.appliesTo) ||
      data.appliesTo.some(type => !vehicleTypes.includes(type))
    ) return 'Invalid vehicle types';
  }

  if (data.price !== undefined) {
    if (typeof data.price !== 'number' || !Number.isFinite(data.price) || data.price < 0) {
      return 'Price must be a non-negative number';
    }
  }

  if (data.durationMins !== undefined) {
    if (
      typeof data.durationMins !== 'number' ||
      !Number.isInteger(data.durationMins) ||
      data.durationMins < 1
    ) return 'Duration must be a positive whole number of minutes';
  }

  if (data.description !== undefined) {
    if (typeof data.description !== 'string' || data.description.length > 2000) {
      return 'Description must be 2000 characters or fewer';
    }
  }

  if (data.active !== undefined && typeof data.active !== 'boolean') {
    return 'Active must be true or false';
  }

  return null;
}

function pickFields(data) {
  return Object.fromEntries(
    allowedFields
      .filter(field => data[field] !== undefined)
      .map(field => [field, data[field]])
  );
}

function validId(id) {
  return mongoose.isValidObjectId(id);
}

// Public: active services only.
router.get('/', async (req, res) => {
  const query = { active: true };

  if (req.query.category) {
    if (!categories.includes(req.query.category)) {
      return res.status(400).json({ message: 'Invalid service category' });
    }

    query.category = req.query.category;
  }

  const services = await Service.find(query).sort('category price');

  res.json(services);
});

// Admin: view all services, including inactive ones.
router.get('/admin/all', protect, adminOnly, async (req, res) => {
  const services = await Service.find().sort('category name');
  res.json(services);
});

// Admin: create a service.
router.post('/', protect, adminOnly, async (req, res) => {
  const error = validateService(req.body);

  if (error) return res.status(400).json({ message: error });

  const service = await Service.create(pickFields(req.body));

  res.status(201).json({
    message: 'Service created successfully',
    service
  });
});

// Admin: update a service.
router.put('/:id', protect, adminOnly, async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid service ID' });
  }

  const error = validateService(req.body, true);

  if (error) return res.status(400).json({ message: error });

  const service = await Service.findById(req.params.id);

  if (!service) {
    return res.status(404).json({ message: 'Service not found' });
  }

  Object.assign(service, pickFields(req.body));
  await service.save();

  res.json({
    message: 'Service updated successfully',
    service
  });
});

// Admin: delete a service.
router.delete('/:id', protect, adminOnly, async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid service ID' });
  }

  const service = await Service.findByIdAndDelete(req.params.id);

  if (!service) {
    return res.status(404).json({ message: 'Service not found' });
  }

  res.json({ message: 'Service deleted successfully' });
});

module.exports = router;
