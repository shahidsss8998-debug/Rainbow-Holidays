'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Phone, Mail, MapPin, Clock, MessageCircle, Send, CircleCheck as CheckCircle, User } from 'lucide-react';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !message) { setError('Name and message are required.'); return; }
    setLoading(true);
    setError('');
    const { error: err } = await supabase.from('contacts').insert([{ name, phone, email, message }]);
    setLoading(false);
    if (err) { setError('Failed to send message. Please try again.'); }
    else { setSuccess(true); setName(''); setPhone(''); setEmail(''); setMessage(''); }
  }

  return (
    <div className="pt-[105px] md:pt-[145px] min-h-screen bg-gray-50">
      <div className="bg-green-800 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Contact Us</h1>
          <p className="text-green-200">We're here to help plan your perfect Kerala trip</p>
          <nav className="flex items-center gap-2 mt-3 text-sm text-green-300">
            <Link href="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <span className="text-white">Contact</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-bold text-gray-800 text-xl mb-5">Get in Touch</h2>
              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                    <Phone size={18} className="text-green-700" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-800 text-sm mb-1">Phone Numbers</div>
                    <a href="tel:+917592037434" className="block text-gray-600 hover:text-green-700 text-sm transition-colors">+91 75920 37434</a>
                    <a href="tel:+917592037434" className="block text-gray-600 hover:text-green-700 text-sm transition-colors">+91 75920 37434</a>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                    <Mail size={18} className="text-green-700" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-800 text-sm mb-1">Email Address</div>
                    <a href="mailto:info@rainbowholidays.in" className="block text-gray-600 hover:text-green-700 text-sm transition-colors">info@rainbowholidays.in</a>
                    <a href="mailto:bookings@rainbowholidays.in" className="block text-gray-600 hover:text-green-700 text-sm transition-colors">bookings@rainbowholidays.in</a>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                    <MapPin size={18} className="text-green-700" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-800 text-sm mb-1">Office Address</div>
                    <p className="text-gray-600 text-sm leading-relaxed">Rainbow Holidays,<br />Near KSRTC Bus Stand,<br />Pattambi, Palakkad District,<br />Kerala - 679 303</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                    <Clock size={18} className="text-green-700" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-800 text-sm mb-1">Working Hours</div>
                    <p className="text-gray-600 text-sm">Monday - Sunday: 8:00 AM - 8:00 PM</p>
                    <p className="text-gray-500 text-xs mt-0.5">Emergency support: 24/7 available</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <a
                href="https://wa.me/919876543210?text=Hi%20Rainbow%20Holidays!%20I%20need%20help%20planning%20a%20trip."
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold px-4 py-4 rounded-2xl transition-all text-sm"
              >
                <MessageCircle size={22} />
                WhatsApp
              </a>
              <a
                href="tel:+917592037434"
                className="flex flex-col items-center gap-2 bg-green-700 hover:bg-green-800 text-white font-semibold px-4 py-4 rounded-2xl transition-all text-sm"
              >
                <Phone size={22} />
                Call Now
              </a>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
              <h4 className="font-bold text-amber-800 mb-2">Quick Enquiry</h4>
              <p className="text-amber-700 text-sm">For immediate assistance or quick quotes, WhatsApp us directly. We typically respond within 15 minutes!</p>
            </div>
          </div>

          <div className="lg:col-span-3">
            {success ? (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
                  <CheckCircle size={32} className="text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-3">Message Sent!</h3>
                <p className="text-gray-600 mb-5">Thank you for reaching out. Our team will get back to you within 2-4 hours.</p>
                <div className="flex gap-3 justify-center">
                  <button onClick={() => setSuccess(false)} className="bg-green-700 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-green-800 transition-colors text-sm">
                    Send Another
                  </button>
                  <Link href="/" className="border border-gray-200 text-gray-600 px-6 py-2.5 rounded-xl font-semibold hover:bg-gray-50 transition-colors text-sm">
                    Back to Home
                  </Link>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-7">
                <h2 className="font-bold text-gray-800 text-xl mb-6">Send Us a Message</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Your Name *</label>
                      <div className="relative">
                        <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Full name" className="w-full pl-9 pr-3 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Phone Number</label>
                      <div className="relative">
                        <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 XXXXX XXXXX" className="w-full pl-9 pr-3 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Email Address</label>
                    <div className="relative">
                      <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" className="w-full pl-9 pr-3 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Message *</label>
                    <textarea value={message} onChange={(e) => setMessage(e.target.value)} required rows={5} placeholder="Tell us about your trip plans, requirements, or questions..." className="w-full px-3 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" />
                  </div>

                  {error && <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-red-700 text-sm">{error}</div>}

                  <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 disabled:opacity-70 text-white font-bold py-3.5 rounded-xl transition-all hover:shadow-lg">
                    {loading ? 'Sending...' : (<><Send size={16} />Send Message</>)}
                  </button>
                </form>
              </div>
            )}

            <div className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-5 border-b border-gray-100">
                <h3 className="font-bold text-gray-800">Our Location</h3>
                <p className="text-gray-500 text-sm mt-0.5">Pattambi, Palakkad, Kerala</p>
              </div>
              <div className="h-56 bg-gradient-to-br from-green-100 to-green-50 flex items-center justify-center">
                <div className="text-center">
                  <MapPin size={32} className="text-green-600 mx-auto mb-2" />
                  <p className="text-green-700 font-semibold text-sm">Rainbow Holidays</p>
                  <p className="text-green-600 text-xs">Near KSRTC Bus Stand, Pattambi</p>
                  <a
                    href="https://maps.google.com/?q=Pattambi,Kerala"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-3 text-xs bg-green-700 text-white px-4 py-1.5 rounded-full hover:bg-green-600 transition-colors"
                  >
                    View on Maps
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
