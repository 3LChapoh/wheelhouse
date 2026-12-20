require('dotenv').config();

const mongoose = require('mongoose');
const Vehicle = require('./models/Vehicle');

const data = [
  {
    title: 'Toyota Land Cruiser V8',
    type: 'car',
    listing: 'sale',
    make: 'Toyota',
    model: 'Land Cruiser V8',
    year: 2019,
    price: 9500000,
    fuel: 'Diesel',
    transmission: 'Automatic',
    featured: true,
    description: 'Premium four-wheel-drive vehicle.'
  },
  {
    title: 'Custom Cafe Racer 250',
    type: 'motorbike',
    listing: 'sale',
    isCustom: true,
    make: 'Honda',
    year: 2020,
    price: 450000,
    featured: true,
    description: 'Custom cafe racer build.'
  },
  {
    title: 'Matte Black Fixie',
    type: 'bicycle',
    listing: 'sale',
    isCustom: true,
    price: 45000,
    description: 'Custom fixed-gear bicycle.'
  },
  {
    title: 'Subaru Forester Rental',
    type: 'car',
    listing: 'rent',
    make: 'Subaru',
    model: 'Forester',
    year: 2018,
    price: 8000,
    description: 'Daily rental vehicle.'
  }
];

async function seed() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seeding is disabled in production.');
  }

  if (process.env.ALLOW_DEVELOPMENT_SEED !== 'true') {
    throw new Error('Set ALLOW_DEVELOPMENT_SEED=true to enable seeding.');
  }

  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing.');
  }

  const databaseName = decodeURIComponent(
    new URL(process.env.MONGO_URI).pathname.replace(/^\/+/, '').split('/')[0]
  );

  if (!/(?:^|[_-])(dev|development|test|testing)$/i.test(databaseName)) {
    throw new Error(
      `Refusing to seed database "${databaseName}". Use a separate database ending in _dev or _test.`
    );
  }

  await mongoose.connect(process.env.MONGO_URI);

  for (const item of data) {
    await Vehicle.updateOne(
      { title: item.title },
      { $setOnInsert: item },
      { upsert: true, runValidators: true }
    );
  }

  console.log(`Development vehicle seed complete: ${data.length} sample entries checked.`);
}

seed()
  .catch(error => {
    console.error('Vehicle seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
