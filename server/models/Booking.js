const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user_id: { type: String },
  booking_type: { type: String, enum: ['vehicle', 'package'], required: true },
  vehicle_id: { type: String, default: null },
  package_id: { type: String, default: null },
  from_location: String,
  to_location: String,
  travel_date: Date,
  return_date: Date,
  num_passengers: Number,
  total_price: Number,
  status: { type: String, default: 'pending' },
  payment_status: { type: String, default: 'pending' },
  payment_id: String,
  razorpay_order_id: String,
  customer_name: String,
  customer_phone: String,
  customer_email: String,
  notes: String,
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
