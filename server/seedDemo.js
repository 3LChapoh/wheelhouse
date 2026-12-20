require('dotenv').config({
  path: '.env.demo',
  override: true
});

const mongoose = require('mongoose');
const Vehicle = require('./models/Vehicle');
const Service = require('./models/Service');

const vehicles = [
  {
    title: 'Toyota Prado TX Demo',
    type: 'car',
    listing: 'sale',
    make: 'Toyota',
    model: 'Land Cruiser Prado TX',
    year: 2019,
    price: 5800000,
    mileage: 72000,
    fuel: 'Diesel',
    transmission: 'Automatic',
    featured: true,
    isDemo: true,
    images: ['/images/suv.jpg'],
    description: 'DEMO LISTING. Illustrative stock photograph; this is not an actual vehicle available for sale.'
  },
  {
    title: 'Mazda CX-5 AWD Demo',
    type: 'car',
    listing: 'sale',
    make: 'Mazda',
    model: 'CX-5',
    year: 2020,
    price: 4200000,
    mileage: 54000,
    fuel: 'Petrol',
    transmission: 'Automatic',
    featured: true,
    isDemo: true,
    images: ['/images/suv.jpg'],
    description: 'DEMO LISTING. Illustrative stock photograph; specifications and price are sample data.'
  },
  {
    title: 'Subaru Forester Rental Demo',
    type: 'car',
    listing: 'rent',
    make: 'Subaru',
    model: 'Forester',
    year: 2018,
    price: 8000,
    mileage: 68000,
    fuel: 'Petrol',
    transmission: 'Automatic',
    featured: true,
    isDemo: true,
    images: ['/images/suv.jpg'],
    description: 'DEMO RENTAL LISTING. Sample daily rental rate and illustrative stock photograph.'
  },
  {
    title: 'Nissan Note Demo',
    type: 'car',
    listing: 'sale',
    make: 'Nissan',
    model: 'Note',
    year: 2019,
    price: 1450000,
    mileage: 61000,
    fuel: 'Petrol',
    transmission: 'Automatic',
    isDemo: true,
    images: ['/images/suv.jpg'],
    description: 'DEMO LISTING. Sample vehicle information and illustrative stock photograph.'
  },
  {
    title: 'Yamaha MT-07 Demo',
    type: 'motorbike',
    listing: 'sale',
    make: 'Yamaha',
    model: 'MT-07',
    year: 2021,
    price: 850000,
    mileage: 12000,
    fuel: 'Petrol',
    transmission: 'Manual',
    featured: true,
    isDemo: true,
    images: ['/images/motorcycle.jpg'],
    description: 'DEMO LISTING. Illustrative motorcycle photograph; not an actual available motorcycle.'
  },
  {
    title: 'Honda Cafe Racer Custom Demo',
    type: 'motorbike',
    listing: 'sale',
    isCustom: true,
    make: 'Honda',
    model: 'CB Custom Cafe Racer',
    year: 2020,
    price: 480000,
    fuel: 'Petrol',
    transmission: 'Manual',
    featured: true,
    isDemo: true,
    images: ['/images/cafe-racer.jpg'],
    description: 'DEMO CUSTOM BUILD. Illustrative stock photograph and sample specifications.'
  },
  {
    title: 'Yamaha FZ Rental Demo',
    type: 'motorbike',
    listing: 'rent',
    make: 'Yamaha',
    model: 'FZ',
    year: 2022,
    price: 2500,
    fuel: 'Petrol',
    transmission: 'Manual',
    isDemo: true,
    images: ['/images/motorcycle.jpg'],
    description: 'DEMO RENTAL LISTING. Sample daily rate and illustrative stock photograph.'
  },
  {
    title: 'Trek Mountain Bike Demo',
    type: 'bicycle',
    listing: 'sale',
    make: 'Trek',
    model: 'Marlin',
    year: 2022,
    price: 95000,
    featured: true,
    isDemo: true,
    images: ['/images/bicycle.jpg'],
    description: 'DEMO LISTING. Illustrative bicycle photograph and sample specifications.'
  },
  {
    title: 'Urban Fixie Custom Demo',
    type: 'bicycle',
    listing: 'sale',
    isCustom: true,
    make: 'Custom',
    model: 'Fixed Gear',
    year: 2024,
    price: 65000,
    featured: true,
    isDemo: true,
    images: ['/images/bicycle.jpg'],
    description: 'DEMO CUSTOM BUILD. Illustrative stock photograph and sample pricing.'
  }
];

const services = [
  {
    name: 'Demo Express Car Wash',
    category: 'wash',
    appliesTo: ['car'],
    price: 700,
    durationMins: 40,
    isDemo: true,
    description: 'DEMO SERVICE. Exterior wash and interior vacuum.'
  },
  {
    name: 'Demo Premium Car Detailing',
    category: 'wash',
    appliesTo: ['car'],
    price: 4500,
    durationMins: 180,
    isDemo: true,
    description: 'DEMO SERVICE. Detailed interior and exterior cleaning.'
  },
  {
    name: 'Demo Bike Wash',
    category: 'wash',
    appliesTo: ['motorbike', 'bicycle'],
    price: 400,
    durationMins: 30,
    isDemo: true,
    description: 'DEMO SERVICE. Cleaning for motorcycles and bicycles.'
  },
  {
    name: 'Demo Full Car Service',
    category: 'servicing',
    appliesTo: ['car'],
    price: 7500,
    durationMins: 180,
    isDemo: true,
    description: 'DEMO SERVICE. Routine vehicle inspection and maintenance.'
  },
  {
    name: 'Demo Motorcycle Service',
    category: 'servicing',
    appliesTo: ['motorbike'],
    price: 2800,
    durationMins: 100,
    isDemo: true,
    description: 'DEMO SERVICE. Routine motorcycle maintenance.'
  },
  {
    name: 'Demo Bicycle Tune-up',
    category: 'servicing',
    appliesTo: ['bicycle'],
    price: 1000,
    durationMins: 60,
    isDemo: true,
    description: 'DEMO SERVICE. Brake, gear and drivetrain adjustment.'
  },
  {
    name: 'Demo Vehicle Repair Inspection',
    category: 'repair',
    appliesTo: ['car', 'motorbike', 'bicycle'],
    price: 1200,
    durationMins: 60,
    isDemo: true,
    description: 'DEMO SERVICE. Initial inspection and repair assessment.'
  },
  {
    name: 'Demo Custom Build Consultation',
    category: 'custom',
    appliesTo: ['motorbike', 'bicycle'],
    price: 0,
    durationMins: 45,
    isDemo: true,
    description: 'DEMO SERVICE. Consultation for custom motorcycle and bicycle builds.'
  }
];

async function seedDemo() {
  if (process.env.NODE_ENV !== 'development') {
    throw new Error('Refusing to run: NODE_ENV must be development.');
  }

  if (process.env.ALLOW_DEVELOPMENT_SEED !== 'true') {
    throw new Error('Refusing to run: demo seed permission is not enabled.');
  }

  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing from .env.demo.');
  }

  const parsed = new URL(process.env.MONGO_URI);
  const databaseName = decodeURIComponent(
    parsed.pathname.replace(/^\/+/, '')
  );

  if (databaseName !== 'wheelhouse_demo_dev') {
    throw new Error(
      `Refusing database "${databaseName}". Only wheelhouse_demo_dev is allowed.`
    );
  }

  console.log('Verified target database:', databaseName);
  console.log('Connecting to the isolated demo database...');

  await mongoose.connect(process.env.MONGO_URI);

  let vehicleInserted = 0;
  let vehicleExisting = 0;
  let serviceInserted = 0;
  let serviceExisting = 0;

  for (const item of vehicles) {
    const result = await Vehicle.updateOne(
      { title: item.title },
      { $setOnInsert: item },
      { upsert: true, runValidators: true }
    );

    if (result.upsertedCount) vehicleInserted++;
    else vehicleExisting++;
  }

  for (const item of services) {
    const result = await Service.updateOne(
      { name: item.name },
      { $setOnInsert: item },
      { upsert: true, runValidators: true }
    );

    if (result.upsertedCount) serviceInserted++;
    else serviceExisting++;
  }

  console.log('\nDEMO IMPORT COMPLETE');
  console.log('Vehicles inserted:', vehicleInserted);
  console.log('Vehicles already present:', vehicleExisting);
  console.log('Services inserted:', serviceInserted);
  console.log('Services already present:', serviceExisting);
  console.log('Bookings created: 0');
  console.log('Users created: 0');
}

seedDemo()
  .catch(error => {
    console.error('Demo import failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
