import Link from 'next/link';
import { Clock, MapPin, ArrowRight, Tag } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Package } from '@/lib/types';

const categoryColors: Record<string, string> = {
  leisure: 'bg-blue-100 text-blue-700',
  adventure: 'bg-orange-100 text-orange-700',
  honeymoon: 'bg-pink-100 text-pink-700',
  family: 'bg-green-100 text-green-700',
  pilgrimage: 'bg-amber-100 text-amber-700',
};

export default async function FeaturedPackages() {
  const { data: packages } = await supabase
    .from('packages')
    .select('*')
    .eq('available', true)
    .limit(6)
    .order('created_at', { ascending: false });

  const pkgs = (packages as Package[]) ?? [];

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <span className="text-green-600 font-semibold text-sm uppercase tracking-wider">Our Packages</span>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mt-2">
            Popular Kerala Tour Packages
          </h2>
          <p className="text-gray-500 mt-3 max-w-xl mx-auto">
            Handcrafted itineraries covering the best of Kerala - from misty mountains to serene backwaters
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pkgs.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group border border-gray-100"
            >
              <div className="relative h-52 overflow-hidden">
                <img
                  src={pkg.image_url}
                  alt={pkg.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute top-3 left-3">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${categoryColors[pkg.category] || 'bg-gray-100 text-gray-700'}`}>
                    {pkg.category}
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3">
                  <div className="flex items-center gap-1 text-white/80 text-xs mb-1">
                    <Clock size={12} />
                    {pkg.days} Days / {pkg.days - 1} Nights
                  </div>
                </div>
              </div>

              <div className="p-5">
                <h3 className="font-bold text-gray-800 text-lg mb-2 group-hover:text-green-700 transition-colors line-clamp-1">
                  {pkg.name}
                </h3>
                <p className="text-gray-500 text-sm mb-3 line-clamp-2">{pkg.description}</p>

                <div className="flex flex-wrap gap-1.5 mb-4">
                  {pkg.destinations.slice(0, 4).map((dest) => (
                    <span key={dest} className="flex items-center gap-1 text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full">
                      <MapPin size={10} />
                      {dest}
                    </span>
                  ))}
                  {pkg.destinations.length > 4 && (
                    <span className="text-xs text-gray-400">+{pkg.destinations.length - 4} more</span>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <div>
                    <div className="text-xs text-gray-400 flex items-center gap-1">
                      <Tag size={11} />
                      Starting from
                    </div>
                    <div className="font-bold text-green-700 text-xl">
                      ₹{pkg.price.toLocaleString('en-IN')}
                    </div>
                    <div className="text-xs text-gray-400">per person</div>
                  </div>
                  <Link
                    href={`/packages/${pkg.id}`}
                    className="flex items-center gap-1.5 bg-green-700 hover:bg-green-800 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-all"
                  >
                    View Details
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-10">
          <Link
            href="/packages"
            className="inline-flex items-center gap-2 border-2 border-green-700 text-green-700 hover:bg-green-700 hover:text-white font-semibold px-8 py-3 rounded-full transition-all duration-200"
          >
            View All Packages
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
