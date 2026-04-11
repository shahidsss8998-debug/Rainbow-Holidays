'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { createRazorpayOrder, verifyRazorpayPayment } from '@/lib/api';
import type { Vehicle, Package } from '@/lib/types';
import { Calendar, MapPin, Users, Phone, Mail, User, CircleCheck as CheckCircle, ArrowRight, Car, Package as PackageIcon, MessageCircle } from 'lucide-react';

const keralaLocations = [
  'Kochi', 'Munnar', 'Alleppey', 'Wayanad', 'Kovalam', 'Thekkady',
  'Thrissur', 'Kozhikode', 'Trivandrum', 'Palakkad', 'Pattambi', 'Guruvayur',
];

function loadRazorpayScript(src: string) {
  return new Promise<boolean>((resolve) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function BookingForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const vehicleId = searchParams.get('vehicleId');
  const packageId = searchParams.get('packageId');
  const initialType = (searchParams.get('type') as 'vehicle' | 'package') || (vehicleId ? 'vehicle' : packageId ? 'package' : 'vehicle');

  const [bookingType, setBookingType] = useState<'vehicle' | 'package'>(initialType);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<string>(vehicleId || '');
  const [selectedPackage, setSelectedPackage] = useState<string>(packageId || '');
  const [fromLocation, setFromLocation] = useState(searchParams.get('from') || '');
  const [toLocation, setToLocation] = useState(searchParams.get('to') || '');
  const [travelDate, setTravelDate] = useState(searchParams.get('date') || '');
  const [returnDate, setReturnDate] = useState('');
  const [numDays, setNumDays] = useState(1);
  const [passengers, setPassengers] = useState(Number(searchParams.get('passengers')) || 2);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    supabase.from('vehicles').select('*').eq('available', true).order('price_per_day').then(({ data }) => setVehicles((data as Vehicle[]) ?? []));
    supabase.from('packages').select('*').eq('available', true).order('price').then(({ data }) => setPackages((data as Package[]) ?? []));
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUserId(session.user.id);
        supabase.from('profiles').select('full_name, phone').eq('id', session.user.id).maybeSingle().then(({ data }) => {
          if (data) {
            setCustomerName(data.full_name || '');
            setCustomerPhone(data.phone || '');
          }
          setCustomerEmail(session.user?.email || '');
        });
      }
    });
  }, []);

  useEffect(() => {
    if (travelDate && returnDate) {
      const diff = Math.ceil((new Date(returnDate).getTime() - new Date(travelDate).getTime()) / (1000 * 3600 * 24));
      setNumDays(Math.max(1, diff));
    }
  }, [travelDate, returnDate]);

  const selectedVehicleObj = vehicles.find((v) => v.id === selectedVehicle);
  const selectedPackageObj = packages.find((p) => p.id === selectedPackage);

  const totalPrice = bookingType === 'vehicle'
    ? (selectedVehicleObj?.price_per_day || 0) * numDays
    : (selectedPackageObj?.price || 0) * passengers;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customerName || !customerPhone) {
      setError('Please fill in all required fields.');
      return;
    }
    if (bookingType === 'vehicle' && !selectedVehicle) {
      setError('Please select a vehicle.');
      return;
    }
    if (bookingType === 'package' && !selectedPackage) {
      setError('Please select a package.');
      return;
    }
    if (!travelDate) {
      setError('Please select a travel date.');
      return;
    }

    setLoading(true);
    setError('');

    const bookingData = {
      user_id: userId,
      booking_type: bookingType,
      vehicle_id: bookingType === 'vehicle' ? selectedVehicle || null : null,
      package_id: bookingType === 'package' ? selectedPackage || null : null,
      from_location: fromLocation,
      to_location: toLocation,
      travel_date: travelDate,
      return_date: returnDate || null,
      num_passengers: passengers,
      total_price: totalPrice,
      status: 'pending',
      payment_status: 'pending',
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_email: customerEmail,
      notes,
    };

    try {
      const order = await createRazorpayOrder({
        amount: Math.round(totalPrice * 100),
        currency: 'INR',
        receipt: `receipt_${Date.now()}`,
        notes: {
          bookingType,
          customerName,
          customerEmail,
          customerPhone,
        },
      });

      const scriptLoaded = await loadRazorpayScript('https://checkout.razorpay.com/v1/checkout.js');
      if (!scriptLoaded) {
        throw new Error('Unable to load Razorpay checkout');
      }

      const RazorpayClass = (window as any).Razorpay;
      if (!RazorpayClass) {
        throw new Error('Razorpay SDK not available');
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? '',
        amount: order.amount,
        currency: order.currency,
        name: 'Rainbow Holidays',
        description: 'Booking payment',
        order_id: order.id,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        theme: { color: '#16a34a' },
        handler: async (response: any) => {
          try {
            const verification = await verifyRazorpayPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              booking: bookingData,
            });

            if (verification.valid) {
              setSuccess(true);
            } else {
              setError('Payment verification failed. Please contact support.');
            }
          } catch (err) {
            console.error(err);
            setError('Payment verification failed. Please try again.');
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },
      };

      const rzp = new RazorpayClass(options);
      rzp.on('payment.failed', (response: any) => {
        console.error('Razorpay payment failed:', response);
        setError('Payment failed. Please try another payment method or contact support.');
        setLoading(false);
      });

      rzp.open();
    } catch (err) {
      console.error(err);
      setError((err as Error).message || 'Failed to process payment. Please try again.');
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl shadow-xl p-10 max-w-lg w-full text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} className="text-green-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-3">Booking Confirmed!</h2>
          <p className="text-gray-600 mb-2">
            Thank you, <span className="font-semibold">{customerName}</span>! Your booking request has been received.
          </p>
          <p className="text-gray-500 text-sm mb-6">
            Our team will contact you on <span className="font-semibold text-green-700">{customerPhone}</span> within 2 hours to confirm your booking.
          </p>
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 text-left">
            <div className="text-sm text-gray-600 space-y-1.5">
              <div className="flex justify-between"><span>Booking Type:</span><span className="font-semibold capitalize">{bookingType}</span></div>
              <div className="flex justify-between"><span>Travel Date:</span><span className="font-semibold">{travelDate}</span></div>
              <div className="flex justify-between"><span>Total Amount:</span><span className="font-bold text-green-700">₹{totalPrice.toLocaleString('en-IN')}</span></div>
            </div>
          </div>
          <div className="flex gap-3">
            <a href={`https://wa.me/919876543210?text=Hi!%20I%20just%20booked%20a%20${bookingType}.%20My%20name%20is%20${encodeURIComponent(customerName)}.%20Please%20confirm%20my%20booking.`} target="_blank" rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold py-3 rounded-xl transition-all">
              <MessageCircle size={16} />WhatsApp Us
            </a>
            <Link href="/" className="flex-1 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-xl transition-all">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const minDate = new Date().toISOString().split('T')[0];

  return (
    <div className="pt-[105px] md:pt-[145px] min-h-screen bg-gray-50">
      <div className="bg-green-800 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Book Your Journey</h1>
          <p className="text-green-200">Fill in the details below and we'll confirm your booking shortly</p>
          <nav className="flex items-center gap-2 mt-3 text-sm text-green-300">
            <Link href="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <span className="text-white">Booking</span>
          </nav>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 space-y-5">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-bold text-gray-800 text-lg mb-4">What are you booking?</h2>
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setBookingType('vehicle')}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${bookingType === 'vehicle' ? 'border-green-600 bg-green-50' : 'border-gray-200 hover:border-green-300'}`}>
                  <Car size={24} className={bookingType === 'vehicle' ? 'text-green-600' : 'text-gray-400'} />
                  <span className={`text-sm font-semibold ${bookingType === 'vehicle' ? 'text-green-700' : 'text-gray-600'}`}>Vehicle Rental</span>
                </button>
                <button type="button" onClick={() => setBookingType('package')}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${bookingType === 'package' ? 'border-green-600 bg-green-50' : 'border-gray-200 hover:border-green-300'}`}>
                  <PackageIcon size={24} className={bookingType === 'package' ? 'text-green-600' : 'text-gray-400'} />
                  <span className={`text-sm font-semibold ${bookingType === 'package' ? 'text-green-700' : 'text-gray-600'}`}>Tour Package</span>
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-bold text-gray-800 text-lg mb-4">
                {bookingType === 'vehicle' ? 'Select Vehicle' : 'Select Package'}
              </h2>
              {bookingType === 'vehicle' ? (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {vehicles.map((v) => (
                    <label key={v.id} className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${selectedVehicle === v.id ? 'border-green-600 bg-green-50' : 'border-gray-100 hover:border-green-200'}`}>
                      <input type="radio" name="vehicle" value={v.id} checked={selectedVehicle === v.id} onChange={() => setSelectedVehicle(v.id)} className="accent-green-700" />
                      <img src={v.image_url} alt={v.name} className="w-16 h-12 object-cover rounded-lg" />
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-gray-800 text-sm truncate">{v.name}</div>
                        <div className="text-xs text-gray-500">{v.seating_capacity} seats • {v.ac ? 'AC' : 'Non-AC'}</div>
                      </div>
                      <div className="text-green-700 font-bold text-sm whitespace-nowrap">₹{v.price_per_day.toLocaleString('en-IN')}/day</div>
                    </label>
                  ))}
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {packages.map((p) => (
                    <label key={p.id} className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${selectedPackage === p.id ? 'border-green-600 bg-green-50' : 'border-gray-100 hover:border-green-200'}`}>
                      <input type="radio" name="package" value={p.id} checked={selectedPackage === p.id} onChange={() => setSelectedPackage(p.id)} className="accent-green-700" />
                      <img src={p.image_url} alt={p.name} className="w-16 h-12 object-cover rounded-lg" />
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-gray-800 text-sm truncate">{p.name}</div>
                        <div className="text-xs text-gray-500">{p.days} Days • {p.destinations.slice(0, 3).join(', ')}</div>
                      </div>
                      <div className="text-green-700 font-bold text-sm whitespace-nowrap">₹{p.price.toLocaleString('en-IN')}</div>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-bold text-gray-800 text-lg mb-4">Trip Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {bookingType === 'vehicle' && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">From Location</label>
                      <div className="relative">
                        <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-green-600" />
                        <input list="from-locs" value={fromLocation} onChange={(e) => setFromLocation(e.target.value)} placeholder="Pickup location" className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                        <datalist id="from-locs">{keralaLocations.map((l) => <option key={l} value={l} />)}</datalist>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">To Location</label>
                      <div className="relative">
                        <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-600" />
                        <input list="to-locs" value={toLocation} onChange={(e) => setToLocation(e.target.value)} placeholder="Drop location" className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                        <datalist id="to-locs">{keralaLocations.map((l) => <option key={l} value={l} />)}</datalist>
                      </div>
                    </div>
                  </>
                )}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Travel Date *</label>
                  <div className="relative">
                    <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-green-600" />
                    <input type="date" value={travelDate} min={minDate} onChange={(e) => setTravelDate(e.target.value)} required className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 text-gray-700" />
                  </div>
                </div>
                {bookingType === 'vehicle' && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Return Date</label>
                    <div className="relative">
                      <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-600" />
                      <input type="date" value={returnDate} min={travelDate || minDate} onChange={(e) => setReturnDate(e.target.value)} className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 text-gray-700" />
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Passengers *</label>
                  <div className="relative">
                    <Users size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-green-600" />
                    <select value={passengers} onChange={(e) => setPassengers(Number(e.target.value))} className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 appearance-none bg-white text-gray-700">
                      {[1,2,3,4,5,6,7,8,9,10,12,15,17,20,25,30,40,45].map(n => <option key={n} value={n}>{n} {n === 1 ? 'Person' : 'People'}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-bold text-gray-800 text-lg mb-4">Your Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Full Name *</label>
                  <div className="relative">
                    <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} required placeholder="Your full name" className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Phone Number *</label>
                  <div className="relative">
                    <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="tel" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} required placeholder="+91 XXXXX XXXXX" className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Email Address</label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} placeholder="your@email.com" className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Special Requests</label>
                  <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="Any special requirements, preferences, or questions..." className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" />
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm">{error}</div>
            )}
          </div>

          <div className="lg:w-72 flex-shrink-0">
            <div className="sticky top-40 space-y-4">
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-800 mb-4">Booking Summary</h3>
                {bookingType === 'vehicle' && selectedVehicleObj ? (
                  <div className="mb-4">
                    <img src={selectedVehicleObj.image_url} alt={selectedVehicleObj.name} className="w-full h-28 object-cover rounded-xl mb-3" />
                    <div className="font-semibold text-gray-800">{selectedVehicleObj.name}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{selectedVehicleObj.seating_capacity} seats • {selectedVehicleObj.ac ? 'AC' : 'Non-AC'}</div>
                  </div>
                ) : bookingType === 'package' && selectedPackageObj ? (
                  <div className="mb-4">
                    <img src={selectedPackageObj.image_url} alt={selectedPackageObj.name} className="w-full h-28 object-cover rounded-xl mb-3" />
                    <div className="font-semibold text-gray-800">{selectedPackageObj.name}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{selectedPackageObj.days} Days • {selectedPackageObj.destinations.slice(0,3).join(', ')}</div>
                  </div>
                ) : (
                  <div className="h-16 flex items-center justify-center bg-gray-50 rounded-xl mb-4 text-gray-400 text-sm">
                    Select a {bookingType}
                  </div>
                )}

                <div className="space-y-2 text-sm text-gray-600 border-t border-gray-100 pt-3">
                  {travelDate && <div className="flex justify-between"><span>Travel Date</span><span className="font-medium text-gray-800">{travelDate}</span></div>}
                  {bookingType === 'vehicle' && <div className="flex justify-between"><span>Duration</span><span className="font-medium text-gray-800">{numDays} {numDays === 1 ? 'Day' : 'Days'}</span></div>}
                  <div className="flex justify-between"><span>Passengers</span><span className="font-medium text-gray-800">{passengers}</span></div>
                  {bookingType === 'vehicle' && selectedVehicleObj && (
                    <div className="flex justify-between"><span>Rate</span><span className="font-medium">₹{selectedVehicleObj.price_per_day.toLocaleString('en-IN')}/day</span></div>
                  )}
                </div>

                {totalPrice > 0 && (
                  <div className="border-t border-gray-100 pt-3 mt-3">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-gray-800">Total</span>
                      <span className="font-extrabold text-green-700 text-xl">₹{totalPrice.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="text-xs text-gray-400 text-right mt-0.5">
                      {bookingType === 'vehicle' ? '+ GST & tolls' : 'per person'}
                    </div>
                  </div>
                )}
              </div>

              <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 disabled:opacity-70 text-white font-bold py-4 rounded-2xl transition-all hover:shadow-lg">
                {loading ? 'Submitting...' : (<><ArrowRight size={18} />Confirm Booking</>)}
              </button>

              <p className="text-center text-xs text-gray-400">
                By booking, you agree to our{' '}
                <span className="text-green-600 cursor-pointer hover:underline">Terms & Conditions</span>
              </p>

              <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
                <p className="text-xs text-gray-600 mb-2">Need help? Call or WhatsApp us</p>
                <a href="tel:+917592037434" className="text-green-700 font-bold text-sm">+91 75920 37434</a>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={
      <div className="pt-40 min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading booking form...</div>
      </div>
    }>
      <BookingForm />
    </Suspense>
  );
}
