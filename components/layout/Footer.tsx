import Link from 'next/link';
import { Phone, Mail, MapPin, Facebook, Instagram, Youtube, MessageCircle } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-full bg-green-600 flex items-center justify-center">
                <span className="text-white font-black text-sm">RH</span>
              </div>
              <div>
                <div className="font-black text-lg text-white leading-tight">Rainbow Holidays</div>
                <div className="text-xs text-green-400">Pattambi, Kerala</div>
              </div>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed mb-5">
              Your trusted travel partner in Kerala. We specialize in customized tour packages, vehicle rentals, and unforgettable travel experiences across God's Own Country.
            </p>
            <div className="flex items-center gap-3">
              <a href="#" className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center hover:bg-blue-500 transition-colors">
                <Facebook size={14} className="text-white" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-pink-600 flex items-center justify-center hover:bg-pink-500 transition-colors">
                <Instagram size={14} className="text-white" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center hover:bg-red-500 transition-colors">
                <Youtube size={14} className="text-white" />
              </a>
              <a href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center hover:bg-green-500 transition-colors">
                <MessageCircle size={14} className="text-white" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Quick Links</h3>
            <ul className="space-y-2.5">
              {[
                { href: '/', label: 'Home' },
                { href: '/vehicles', label: 'Our Vehicles' },
                { href: '/packages', label: 'Tour Packages' },
                { href: '/booking', label: 'Book Now' },
                { href: '/contact', label: 'Contact Us' },
                { href: '/auth', label: 'Login / Register' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-gray-400 hover:text-green-400 transition-colors flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-green-500 flex-shrink-0"></span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Popular Packages</h3>
            <ul className="space-y-2.5">
              {[
                'Best of Kerala 5 Days',
                'Munnar Hill Retreat',
                'Kerala Honeymoon Special',
                'Wayanad Explorer',
                'Family Fun Kerala',
                'Pilgrimage Tour',
              ].map((pkg) => (
                <li key={pkg}>
                  <Link href="/packages" className="text-sm text-gray-400 hover:text-green-400 transition-colors flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-amber-500 flex-shrink-0"></span>
                    {pkg}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Contact Info</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin size={16} className="text-green-400 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-400">
                  Rainbow Holidays, Near KSRTC Bus Stand,<br />
                  Pattambi, Palakkad District,<br />
                  Kerala - 679 303
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={16} className="text-green-400 flex-shrink-0" />
                <div>
                  <a href="tel:+917592037434" className="text-sm text-gray-400 hover:text-green-400 transition-colors block">+91 75920 37434</a>
                  <a href="tel:+917592037434" className="text-sm text-gray-400 hover:text-green-400 transition-colors block">+91 75920 37434</a>
                </div>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={16} className="text-green-400 flex-shrink-0" />
                <a href="mailto:info@rainbowholidays.in" className="text-sm text-gray-400 hover:text-green-400 transition-colors">
                  info@rainbowholidays.in
                </a>
              </li>
            </ul>

            <div className="mt-5 p-3 bg-green-900/30 rounded-lg border border-green-800/40">
              <p className="text-xs text-green-300 font-medium mb-1">Working Hours</p>
              <p className="text-xs text-gray-400">Mon - Sun: 8:00 AM - 8:00 PM</p>
              <p className="text-xs text-gray-400">Emergency: 24/7 Available</p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-gray-500">
            &copy; {new Date().getFullYear()} Rainbow Holidays, Pattambi. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Refund Policy</span>
          </div>
        </div>
      </div>

      <a
        href="https://wa.me/919876543210?text=Hi%20Rainbow%20Holidays!%20I%20want%20to%20book%20a%20tour."
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 w-14 h-14 bg-green-500 rounded-full flex items-center justify-center shadow-lg hover:bg-green-400 transition-colors z-50 hover:scale-110 transform duration-200"
        title="Chat on WhatsApp"
      >
        <MessageCircle size={26} className="text-white" fill="white" />
      </a>
    </footer>
  );
}
