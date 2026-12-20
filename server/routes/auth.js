const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const User = require('../models/User');
const AdminSetup = require('../models/AdminSetup');

const validEmail = email =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const validateCredentials = ({ name, email, password }, requireName = false) => {
  if (
    (requireName && (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80)) ||
    typeof email !== 'string' ||
    !validEmail(email.trim()) ||
    typeof password !== 'string' ||
    password.length < 10 ||
    Buffer.byteLength(password, 'utf8') > 72
  ) {
    return 'Provide a valid name, email and password (10–72 bytes).';
  }

  return null;
};

const signToken = user => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }

  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

const publicUser = user => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role
});

// One-time administrator initialization.
router.post('/setup-admin', async (req, res) => {
  const { setupKey, name, email, password } = req.body || {};

  if (!process.env.ADMIN_SETUP_KEY) {
    return res.status(503).json({ message: 'Admin setup is not configured' });
  }

  if (typeof setupKey !== 'string') {
    return res.status(401).json({ message: 'Invalid setup credentials' });
  }

  const expected = Buffer.from(process.env.ADMIN_SETUP_KEY);
  const supplied = Buffer.from(setupKey);

  if (expected.length !== supplied.length || !crypto.timingSafeEqual(expected, supplied)) {
    return res.status(401).json({ message: 'Invalid setup credentials' });
  }

  const validationError = validateCredentials({ name, email, password }, true);

  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  if (await User.countDocuments({ role: 'admin' })) {
    return res.status(409).json({ message: 'An administrator is already configured' });
  }

  // A unique MongoDB _id ensures only one setup request can acquire this lock.
  try {
    await AdminSetup.create({ _id: 'initial-admin' });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Administrator setup has already been used' });
    }
    throw error;
  }

  try {
    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: await bcrypt.hash(password, 12),
      role: 'admin'
    });

    return res.status(201).json({
      message: 'Administrator account created successfully',
      token: signToken(user),
      user: publicUser(user)
    });
  } catch (error) {
    // Release the lock if account creation failed.
    await AdminSetup.deleteOne({ _id: 'initial-admin' });
    throw error;
  }
});

// Public registration always creates a customer account.
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};

  const validationError = validateCredentials({ name, email, password }, true);

  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (await User.exists({ email: normalizedEmail })) {
    return res.status(409).json({ message: 'Email is already registered' });
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: await bcrypt.hash(password, 12),
    role: 'customer'
  });

  res.status(201).json({
    message: 'Registration successful',
    token: signToken(user),
    user: publicUser(user)
  });
});

// Login.
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};

  if (
    typeof email !== 'string' ||
    !validEmail(email.trim()) ||
    typeof password !== 'string' ||
    !password.length
  ) {
    return res.status(400).json({ message: 'Valid email and password are required' });
  }

  const user = await User.findOne({
    email: email.trim().toLowerCase()
  }).select('+password');

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  res.json({
    message: 'Login successful',
    token: signToken(user),
    user: publicUser(user)
  });
});

module.exports = router;
