require('dotenv').config();

const mongoose = require('mongoose');
const Service = require('./models/Service');

const data = [
  { name: 'Basic Car Wash', category: 'wash', appliesTo: ['car'], price: 500, durationMins: 30 },
  { name: 'Full Car Detail', category: 'wash', appliesTo: ['car'], price: 3500, durationMins: 180 },
  { name: 'Motorbike & Bicycle Wash', category: 'wash', appliesTo: ['motorbike', 'bicycle'], price: 300, durationMins: 30 },
  { name: 'Full Car Service', category: 'servicing', appliesTo: ['car'], price: 6500, durationMins: 240 },
  { name: 'Motorbike Service', category: 'servicing', appliesTo: ['motorbike'], price: 2500, durationMins: 120 },
  { name: 'Bicycle Tune-up', category: 'servicing', appliesTo: ['bicycle'], price: 800, durationMins: 60 },
  { name: 'Custom Build Consultation', category: 'custom', appliesTo: ['motorbike', 'bicycle'], price: 0, durationMins: 45 },
  { name: 'Vehicle Repair Inspection', category: 'repair', appliesTo: ['car', 'motorbike', 'bicycle'], price: 1000, durationMins: 60 }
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
    await Service.updateOne(
      { name: item.name },
      { $setOnInsert: item },
      { upsert: true, runValidators: true }
    );
  }

  console.log(`Development service seed complete: ${data.length} sample entries checked.`);
}

seed()
  .catch(error => {
    console.error('Service seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
