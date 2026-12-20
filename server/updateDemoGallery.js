const path = require('path');
const fs = require('fs');

require('dotenv').config({
  path: path.join(__dirname, '.env.demo')
});

const mongoose = require('mongoose');
const Vehicle = require('./models/Vehicle');

const imageDir = path.join(__dirname, '../client/public/images');

const galleryMap = {
  'Toyota Prado TX Demo': [
    'prado.jpg',
    'car-side.jpg',
    'car-interior.jpg',
    'car-rear.jpg'
  ],
  'Mazda CX-5 AWD Demo': [
    'cx5.jpg',
    'car-side.jpg',
    'car-interior.jpg',
    'car-rear.jpg'
  ],
  'Subaru Forester Rental Demo': [
    'forester.jpg',
    'car-side.jpg',
    'car-interior.jpg',
    'car-rear.jpg'
  ],
  'Nissan Note Demo': [
    'nissan-note.jpg',
    'car-side.jpg',
    'car-interior.jpg',
    'car-rear.jpg'
  ],
  'Yamaha MT-07 Demo': [
    'mt07.jpg',
    'motorbike-front.jpg',
    'motorbike-engine.jpg',
    'motorbike-side.jpg'
  ],
  'Honda Cafe Racer Custom Demo': [
    'cafe-racer.jpg',
    'motorbike-front.jpg',
    'motorbike-engine.jpg',
    'motorbike-side.jpg'
  ],
  'Yamaha FZ Rental Demo': [
    'motorcycle.jpg',
    'motorbike-front.jpg',
    'motorbike-engine.jpg',
    'motorbike-side.jpg'
  ],
  'Trek Mountain Bike Demo': [
    'trek-mtb.jpg',
    'bicycle-handlebars.jpg',
    'bicycle-front-wheel.jpg',
    'bicycle-drivetrain.jpg'
  ],
  'Urban Fixie Custom Demo': [
    'fixie.jpg',
    'bicycle-handlebars.jpg',
    'bicycle-front-wheel.jpg',
    'bicycle-drivetrain.jpg'
  ]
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
  const database = decodeURIComponent(
    parsed.pathname.replace(/^\/+/, '')
  );

  if (database !== 'wheelhouse_demo_dev') {
    throw new Error('Wrong database. No changes made.');
  }

  const apply = process.argv.includes('--apply');
  const titles = Object.keys(galleryMap);

  for (const [title, files] of Object.entries(galleryMap)) {
    if (files.length !== 4 || new Set(files).size !== 4) {
      throw new Error('Invalid four-image gallery: ' + title);
    }

    for (const file of files) {
      if (!fs.existsSync(path.join(imageDir, file))) {
        throw new Error('Missing image: ' + file);
      }
    }
  }

  console.log('Database:', database);
  console.log('Mode:', apply ? 'APPLY CHANGES' : 'DRY RUN');
  console.log('All 36 local image files: PASS');

  await mongoose.connect(process.env.MONGO_URI);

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
        'Refusing non-demo vehicle: ' + vehicle.title
      );
    }
  }

  console.log('\n========== GALLERY REVIEW ==========');

  for (const title of titles) {
    console.log('\n' + title);
    console.log('Current:', galleryMap[title].length ? 'Existing gallery' : 'None');
    console.log('New gallery:');

    galleryMap[title].forEach((file, index) => {
      console.log(`  ${index + 1}. /images/${file}`);
    });
  }

  if (!apply) {
    console.log('\nDRY RUN COMPLETE. No database changes made.');
    console.log('Review the mappings before applying.');
    return;
  }

  console.log('\n========== APPLYING IMAGE-ONLY UPDATES ==========');

  for (const [title, files] of Object.entries(galleryMap)) {
    const images = files.map(file => '/images/' + file);

    const result = await Vehicle.updateOne(
      { title, isDemo: true },
      { $set: { images } },
      { runValidators: true }
    );

    if (result.matchedCount !== 1) {
      throw new Error('Update verification failed: ' + title);
    }

    console.log('Updated:', title);
  }

  console.log('\nGALLERY UPDATE COMPLETE.');
  console.log('Only the images field of nine demo vehicles was targeted.');
  console.log('Bookings, users, services and other vehicle fields were untouched.');
}

main()
  .catch(error => {
    console.error('\nGALLERY UPDATE FAILED:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
