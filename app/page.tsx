import HeroSection from '@/components/home/HeroSection';
import SearchBar from '@/components/home/SearchBar';
import FeaturedPackages from '@/components/home/FeaturedPackages';
import FeaturedVehicles from '@/components/home/FeaturedVehicles';
import WhyChooseUs from '@/components/home/WhyChooseUs';
import Testimonials from '@/components/home/Testimonials';
import Link from 'next/link';
import { Phone, MessageCircle, ArrowRight } from 'lucide-react';

export const revalidate = 3600;

export default function Home() {
  return (
    <div className="pt-9 md:pt-[72px]">
      <HeroSection />
      <SearchBar />

      <section className="py-10 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { value: '10,000+', label: 'Happy Travelers', color: 'bg-green-50 border-green-200' },
              { value: '500+', label: 'Tours Completed', color: 'bg-amber-50 border-amber-200' },
              { value: '50+', label: 'Vehicles in Fleet', color: 'bg-blue-50 border-blue-200' },
              { value: '15+', label: 'Years Experience', color: 'bg-pink-50 border-pink-200' },
            ].map((stat) => (
              <div key={stat.label} className={`rounded-2xl border p-5 text-center ${stat.color}`}>
                <div className="text-2xl md:text-3xl font-extrabold text-gray-800">{stat.value}</div>
                <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FeaturedPackages />
      <FeaturedVehicles />
      <WhyChooseUs />
      <Testimonials />

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="bg-gradient-to-r from-green-700 to-green-900 rounded-3xl overflow-hidden relative">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white translate-x-1/3 -translate-y-1/3" />
              <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-white -translate-x-1/3 translate-y-1/3" />
            </div>
            <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8 p-10">
              <div className="text-center lg:text-left">
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
                  Ready to Explore Kerala?
                </h2>
                <p className="text-green-200 text-lg max-w-xl">
                  Let us plan your perfect Kerala trip. Get a custom quote in minutes - no obligation.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
                <Link
                  href="/booking"
                  className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-white font-bold px-8 py-4 rounded-full transition-all hover:shadow-xl"
                >
                  <ArrowRight size={18} />
                  Book Now
                </Link>
                <a
                  href="https://wa.me/919876543210?text=Hi!%20I%20want%20to%20plan%20a%20Kerala%20trip."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white font-bold px-8 py-4 rounded-full transition-all border border-white/40"
                >
                  <MessageCircle size={18} />
                  WhatsApp
                </a>
                <a
                  href="tel:+917592037434"
                  className="flex items-center gap-2 bg-white text-green-800 hover:bg-green-50 font-bold px-8 py-4 rounded-full transition-all"
                >
                  <Phone size={18} />
                  Call Us
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
