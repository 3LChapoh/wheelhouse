require('dotenv').config({
  path: '.env.demo',
  override: true
});

const mongoose = require('mongoose');
const Vehicle = require('./models/Vehicle');

const imageMap = {
  'Toyota Prado TX Demo': ['/images/prado.jpg'],
  'Mazda CX-5 AWD Demo': ['/images/cx5.jpg'],
  'Subaru Forester Rental Demo': ['/images/forester.jpg'],
  'Nissan Note Demo': ['/images/nissan-note.jpg'],
  'Yamaha MT-07 Demo': ['/images/mt07.jpg'],
  'Honda Cafe Racer Custom Demo': ['/images/cafe-racer.jpg'],
  'Yamaha FZ Rental Demo': ['/images/motorcycle.jpg'],
  'Trek Mountain Bike Demo': ['/images/trek-mtb.jpg'],
  'Urban Fixie Custom Demo': ['/images/fixie.jpg']
};

async function main() {
  if (process.env.NODE_ENV !== 'development') {
    throw new Error('Refusing to run outside development.');
  }

  if (process.env.ALLOW_DEVELOPMENT_SEED !== 'true') {
    throw new Error('Demo permission is not enabled.');
  }

  if (!process.env.MONGO_URI) {
    throw new Error('Demo database URI is missing.');
  }

  const parsed = new URL(process.env.MONGO_URI);
  const databaseName = decodeURIComponent(
    parsed.pathname.replace(/^\/+/, '')
  );

  if (databaseName !== 'wheelhouse_demo_dev') {
    throw new Error('Refusing database: ' + databaseName);
  }

  const apply = process.argv.includes('--apply');

  console.log('Verified database:', databaseName);
  console.log('Mode:', apply ? 'APPLY CHANGES' : 'DRY RUN');
  console.log('Connecting...');

  await mongoose.connect(process.env.MONGO_URI);

  const titles = Object.keys(imageMap);

  const vehicles = await Vehicle.find({
    title: { $in: titles }
  }).select('title isDemo images');

  if (vehicles.length !== titles.length) {
    throw new Error(
      `Expected ${titles.length} vehicles, found ${vehicles.length}. No changes made.`
    );
  }

  for (const vehicle of vehicles) {
    if (vehicle.isDemo !== true) {
      throw new Error(
        `Refusing non-demo vehicle: ${vehicle.title}. No changes made.`
      );
    }
  }

  console.log('\n========== IMAGE CHANGE REVIEW ==========');

  for (const vehicle of vehicles) {
    console.log('\n' + vehicle.title);
    console.log('Current:', vehicle.images || []);
    console.log('New:    ', imageMap[vehicle.title]);
  }

  if (!apply) {
    console.log('\nDRY RUN COMPLETE. No database changes made.');
    console.log('Review the mappings before applying.');
    return;
  }

  console.log('\n========== APPLYING IMAGE-ONLY UPDATES ==========');

  for (const vehicle of vehicles) {
    const result = await Vehicle.updateOne(
      { _id: vehicle._id, isDemo: true },
      { $set: { images: imageMap[vehicle.title] } },
      { runValidators: true }
    );

    if (result.matchedCount !== 1) {
      throw new Error('Update verification failed: ' + vehicle.title);
    }

    console.log('Updated:', vehicle.title);
  }

  console.log('\nIMAGE UPDATE COMPLETE.');
  console.log('Only the images field of nine demo vehicles was targeted.');
  console.log('Bookings, users, services and other vehicle fields were untouched.');
}

main()
  .catch(error => {
    console.error('\nIMAGE UPDATE FAILED:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
