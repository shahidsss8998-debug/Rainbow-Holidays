const Razorpay = require('razorpay');
const crypto = require('crypto');
const Booking = require('../models/Booking');

const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;

function requireRazorpayConfig(res) {
  if (!razorpayKeyId || !razorpayKeySecret || razorpayKeyId.includes('your_key') || razorpayKeySecret.includes('your_key')) {
    res.status(500).json({ error: 'Razorpay keys are not configured. Update server .env with valid RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.' });
    return null;
  }
  return new Razorpay({ key_id: razorpayKeyId, key_secret: razorpayKeySecret });
}

exports.createOrder = async (req, res) => {
  const razorpay = requireRazorpayConfig(res);
  if (!razorpay) return;

  try {
    const { amount, currency = 'INR', receipt, notes = {} } = req.body;
    const order = await razorpay.orders.create({
      amount,
      currency,
      receipt,
      payment_capture: 1,
      notes,
    });

    res.json(order);
  } catch (error) {
    console.error('Razorpay order creation failed:', error);
    const message = error?.error?.description || error?.message || 'Unable to create payment order';
    res.status(500).json({ error: message });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, booking } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !booking) {
      return res.status(400).json({ valid: false, error: 'Missing payment fields' });
    }

    if (!razorpayKeySecret || razorpayKeySecret.includes('your_key')) {
      return res.status(500).json({ valid: false, error: 'Razorpay secret key is not configured.' });
    }

    const generatedSignature = crypto
      .createHmac('sha256', razorpayKeySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (generatedSignature !== razorpay_signature) {
      return res.status(400).json({ valid: false, error: 'Payment verification failed' });
    }

    const savedBooking = await Booking.create({
      ...booking,
      status: 'confirmed',
      payment_status: 'paid',
      payment_id: razorpay_payment_id,
      razorpay_order_id,
    });

    res.json({ valid: true, booking: savedBooking });
  } catch (error) {
    console.error('Payment verification failed:', error);
    const message = error?.message || 'Unable to verify payment';
    res.status(500).json({ valid: false, error: message });
  }
};
