const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;
const Package = require('./models/Package');

const samplePackages = [
  {
    _id: 'fallback-1',
    name: 'Kerala Backwater Escape',
    days: 4,
    destinations: ['Alleppey', 'Kochi', 'Munnar'],
    price: 7999,
    description: 'Relax on houseboats and enjoy the lush backwaters of Kerala.',
    image_url: 'https://images.pexels.com/photos/3215767/pexels-photo-3215767.jpeg',
    itinerary: [
      { day: 1, title: 'Arrival in Kochi', description: 'Meet at Kochi and transfer to the houseboat.' },
      { day: 2, title: 'Backwater Cruise', description: 'Explore the canals and villages by boat.' },
      { day: 3, title: 'Culture & Relaxation', description: 'Visit local markets and enjoy a traditional meal.' },
      { day: 4, title: 'Departure', description: 'Return to Kochi and depart.' },
    ],
    highlights: ['Houseboat stay', 'Village tour', 'Sunset cruise'],
    available: true,
    category: 'leisure',
  },
  {
    _id: 'fallback-2',
    name: 'Munnar Hill Station Retreat',
    days: 3,
    destinations: ['Munnar', 'Tea Gardens', 'Mattupetty'],
    price: 9999,
    description: 'Experience tea gardens and cool hill weather in Munnar.',
    image_url: 'https://images.pexels.com/photos/10942142/pexels-photo-10942142.jpeg',
    itinerary: [
      { day: 1, title: 'Arrival in Munnar', description: 'Check into your hotel and unwind.' },
      { day: 2, title: 'Tea Garden Visit', description: 'Tour the lush tea estates and waterfalls.' },
      { day: 3, title: 'Sightseeing & Departure', description: 'Explore local attractions before leaving.' },
    ],
    highlights: ['Tea estate tour', 'Cool weather', 'Waterfall visit'],
    available: true,
    category: 'leisure',
  },
];

app.locals.dbConnected = false;
app.locals.fallbackPackages = samplePackages;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/packages', require('./routes/packageRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));
app.use('/api/payment', require('./routes/paymentRoutes'));

// DB connect
const mongoUri = process.env.MONGO_URI && process.env.MONGO_URI !== 'your-mongodb-connection-string-here'
  ? process.env.MONGO_URI
  : 'mongodb://127.0.0.1:27017/rainbow_holidays';

async function startServer() {
  try {
    await mongoose.connect(mongoUri);
    app.locals.dbConnected = true;
    console.log(`DB connected to ${mongoUri.startsWith('mongodb://127.0.0.1') ? 'local MongoDB' : 'MongoDB'}`);

    const count = await Package.countDocuments();
    if (count === 0) {
      await Package.insertMany(samplePackages.map((pkg) => ({
        name: pkg.name,
        days: pkg.days,
        destinations: pkg.destinations,
        price: pkg.price,
        description: pkg.description,
        image_url: pkg.image_url,
        itinerary: pkg.itinerary,
        highlights: pkg.highlights,
        available: pkg.available,
        category: pkg.category,
      })));
      console.log('Seeded sample packages.');
    }
  } catch (err) {
    console.warn('MongoDB not available; using in-memory fallback packages.', err.message);
  }

  app.listen(port, () => console.log(`Server running on port ${port}`));
}

startServer();

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});
