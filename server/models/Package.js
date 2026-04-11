const mongoose = require('mongoose');

const itineraryDaySchema = new mongoose.Schema({
  day: Number,
  title: String,
  description: String,
}, { _id: false });

const packageSchema = new mongoose.Schema({
  name: { type: String, required: true },
  days: { type: Number, required: true },
  destinations: { type: [String], default: [] },
  price: { type: Number, required: true },
  description: { type: String, default: '' },
  image_url: { type: String, default: '' },
  itinerary: { type: [itineraryDaySchema], default: [] },
  highlights: { type: [String], default: [] },
  available: { type: Boolean, default: true },
  category: { type: String, default: 'leisure' },
}, { timestamps: true });

module.exports = mongoose.model('Package', packageSchema);
