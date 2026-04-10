import { supabase } from '@/lib/supabase';
import type { Package } from '@/lib/types';
import Link from 'next/link';
import { Clock, MapPin, CircleCheck as CheckCircle, ArrowRight, Calendar, Users, Phone, MessageCircle } from 'lucide-react';

export default async function PackageDetailPage({ params }: { params: { id: string } }) {
  const { data } = await supabase.from('packages').select('*').eq('id', params.id).maybeSingle();
  const pkg = data as Package | null;

  if (!pkg) {
    return (
      <div className="pt-40 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-700">Package not found</h2>
          <Link href="/packages" className="mt-4 inline-block text-green-600 hover:underline">
            Back to Packages
          </Link>
        </div>
      </div>
    );
  }

  const categoryColors: Record<string, string> = {
    leisure: 'bg-blue-100 text-blue-700',
    adventure: 'bg-orange-100 text-orange-700',
    honeymoon: 'bg-pink-100 text-pink-700',
    family: 'bg-green-100 text-green-700',
    pilgrimage: 'bg-amber-100 text-amber-700',
  };

  return (
    <div className="pt-[105px] md:pt-[145px] min-h-screen bg-gray-50">
      <div className="relative h-72 md:h-96 overflow-hidden">
        <img src={pkg.image_url} alt={pkg.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10 max-w-7xl mx-auto">
          <nav className="flex items-center gap-2 text-sm text-gray-300 mb-3">
            <Link href="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <Link href="/packages" className="hover:text-white">Packages</Link>
            <span>/</span>
            <span className="text-white">{pkg.name}</span>
          </nav>
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize mb-3 inline-block ${categoryColors[pkg.category] || 'bg-gray-100 text-gray-700'}`}>
            {pkg.category}
          </span>
          <h1 className="text-3xl md:text-5xl font-bold text-white mt-2">{pkg.name}</h1>
          <div className="flex flex-wrap items-center gap-4 mt-3 text-gray-300 text-sm">
            <span className="flex items-center gap-1.5"><Clock size={15} />{pkg.days} Days / {pkg.days - 1} Nights</span>
            <span className="flex items-center gap-1.5"><MapPin size={15} />{pkg.destinations.join(', ')}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-3">About This Package</h2>
              <p className="text-gray-600 leading-relaxed">{pkg.description}</p>
            </div>

            {pkg.highlights && pkg.highlights.length > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Package Highlights</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {pkg.highlights.map((highlight, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <CheckCircle size={17} className="text-green-600 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700 text-sm">{highlight}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-5">Day-by-Day Itinerary</h2>
              <div className="space-y-0">
                {pkg.itinerary.map((day, i) => (
                  <div key={i} className="flex gap-4 relative">
                    <div className="flex flex-col items-center">
                      <div className="w-9 h-9 rounded-full bg-green-700 text-white flex items-center justify-center text-sm font-bold flex-shrink-0 z-10">
                        {day.day}
                      </div>
                      {i < pkg.itinerary.length - 1 && (
                        <div className="w-0.5 flex-1 bg-green-200 my-1" />
                      )}
                    </div>
                    <div className="pb-6 flex-1">
                      <h3 className="font-bold text-gray-800 mb-1">{day.title}</h3>
                      <p className="text-gray-600 text-sm leading-relaxed">{day.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Destinations Covered</h2>
              <div className="flex flex-wrap gap-2">
                {pkg.destinations.map((dest) => (
                  <span key={dest} className="flex items-center gap-1.5 bg-green-50 text-green-700 border border-green-200 px-3 py-1.5 rounded-full text-sm font-medium">
                    <MapPin size={13} />{dest}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:w-80 flex-shrink-0">
            <div className="sticky top-40 space-y-4">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="text-center mb-5">
                  <div className="text-xs text-gray-400 mb-1">Starting from</div>
                  <div className="text-4xl font-extrabold text-green-700">₹{pkg.price.toLocaleString('en-IN')}</div>
                  <div className="text-sm text-gray-500">per person</div>
                </div>

                <div className="space-y-3 mb-5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5 text-gray-500"><Calendar size={14} />Duration</span>
                    <span className="font-semibold text-gray-800">{pkg.days} Days</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5 text-gray-500"><MapPin size={14} />Destinations</span>
                    <span className="font-semibold text-gray-800">{pkg.destinations.length} Places</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5 text-gray-500"><Users size={14} />Group Type</span>
                    <span className="font-semibold text-gray-800 capitalize">{pkg.category}</span>
                  </div>
                </div>

                <Link
                  href={`/booking?packageId=${pkg.id}&type=package`}
                  className="w-full flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 text-white font-bold py-3.5 rounded-xl transition-all mb-3"
                >
                  Book This Package <ArrowRight size={16} />
                </Link>

                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={`https://wa.me/919876543210?text=Hi!%20I%20want%20to%20book%20the%20${encodeURIComponent(pkg.name)}%20package.`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 bg-green-500 hover:bg-green-600 text-white font-semibold py-2.5 rounded-lg transition-all text-sm"
                  >
                    <MessageCircle size={14} />WhatsApp
                  </a>
                  <a
                    href="tel:+917592037434"
                    className="flex items-center justify-center gap-1.5 border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold py-2.5 rounded-lg transition-all text-sm"
                  >
                    <Phone size={14} />Call Us
                  </a>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
                <h4 className="font-semibold text-amber-800 mb-2 text-sm">What's Included</h4>
                <ul className="space-y-1.5 text-xs text-amber-700">
                  {['Accommodation', 'Meals (as per plan)', 'Transportation', 'Sightseeing', 'Tour Guide', 'Entry Fees'].map((item) => (
                    <li key={item} className="flex items-center gap-1.5">
                      <CheckCircle size={12} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
