'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Clock, MapPin, ArrowRight, Tag, Filter } from 'lucide-react';
import { fetchPackages } from '@/lib/api';
import type { Package, PackageCategory } from '@/lib/types';

const categoryColors: Record<string, string> = {
  leisure: 'bg-blue-100 text-blue-700',
  adventure: 'bg-orange-100 text-orange-700',
  honeymoon: 'bg-pink-100 text-pink-700',
  family: 'bg-green-100 text-green-700',
  pilgrimage: 'bg-amber-100 text-amber-700',
};

const categories: { value: string; label: string }[] = [
  { value: 'all', label: 'All Packages' },
  { value: 'leisure', label: 'Leisure' },
  { value: 'adventure', label: 'Adventure' },
  { value: 'honeymoon', label: 'Honeymoon' },
  { value: 'family', label: 'Family' },
  { value: 'pilgrimage', label: 'Pilgrimage' },
];

export default function PackagesPage() {
  const [packages, setPackages] = useState<Package[]>([]);
  const [filtered, setFiltered] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [maxDays, setMaxDays] = useState(10);

  useEffect(() => {
    async function loadPackages() {
      try {
        const data = await fetchPackages();
        const mappedPackages = (data as any[]).map((pkg) => ({
          id: pkg._id || pkg.id,
          name: pkg.title || pkg.name || 'Package',
          days: Number(pkg.duration?.match(/\d+/)?.[0] ?? 1),
          destinations: pkg.destinations || [],
          price: pkg.price || 0,
          description: pkg.description || '',
          image_url: pkg.image || pkg.image_url || '',
          itinerary: pkg.itinerary || [],
          highlights: pkg.highlights || [],
          available: pkg.available ?? (pkg.availableDates?.length > 0),
          category: pkg.category || 'leisure',
          created_at: pkg.createdAt || pkg.created_at || '',
          updated_at: pkg.updatedAt || pkg.updated_at || '',
        })) as Package[];

        setPackages(mappedPackages);
        setFiltered(mappedPackages);
      } catch (error) {
        console.error('Failed to load packages from backend:', error);
        setPackages([]);
        setFiltered([]);
      } finally {
        setLoading(false);
      }
    }

    loadPackages();
  }, []);

  useEffect(() => {
    let result = [...packages];
    if (selectedCategory !== 'all') result = result.filter((p) => p.category === selectedCategory);
    result = result.filter((p) => p.days <= maxDays);
    setFiltered(result);
  }, [selectedCategory, maxDays, packages]);

  return (
    <div className="pt-[105px] md:pt-[145px] min-h-screen bg-gray-50">
      <div className="bg-green-800 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Kerala Tour Packages</h1>
          <p className="text-green-200">Handcrafted itineraries for every type of traveler</p>
          <nav className="flex items-center gap-2 mt-3 text-sm text-green-300">
            <Link href="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <span className="text-white">Packages</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                selectedCategory === cat.value
                  ? 'bg-green-700 text-white shadow-md'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-green-300 hover:text-green-700'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 mb-6 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
          <Filter size={16} className="text-gray-400 flex-shrink-0" />
          <label className="text-sm text-gray-600 whitespace-nowrap">
            Max Duration: <span className="font-semibold text-green-700">{maxDays} Days</span>
          </label>
          <input
            type="range"
            min={1}
            max={10}
            value={maxDays}
            onChange={(e) => setMaxDays(Number(e.target.value))}
            className="flex-1 accent-green-700"
          />
          <span className="text-xs text-gray-400 whitespace-nowrap">{filtered.length} packages</span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden border border-gray-100 animate-pulse">
                <div className="h-52 bg-gray-200" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-gray-200 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 rounded w-full" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
            <div className="text-5xl mb-4">🗺️</div>
            <h3 className="text-xl font-bold text-gray-700 mb-2">No packages found</h3>
            <p className="text-gray-500 mb-4">Try adjusting your filters</p>
            <button onClick={() => { setSelectedCategory('all'); setMaxDays(10); }} className="bg-green-700 text-white px-6 py-2 rounded-lg text-sm font-semibold">
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((pkg) => (
              <div key={pkg.id} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group border border-gray-100">
                <div className="relative h-52 overflow-hidden">
                  <img src={pkg.image_url} alt={pkg.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute top-3 left-3">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${categoryColors[pkg.category]}`}>
                      {pkg.category}
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3 text-white text-xs flex items-center gap-1">
                    <Clock size={12} />
                    {pkg.days} Days / {pkg.days - 1} Nights
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-gray-800 text-lg mb-2 group-hover:text-green-700 transition-colors line-clamp-1">{pkg.name}</h3>
                  <p className="text-gray-500 text-sm mb-3 line-clamp-2">{pkg.description}</p>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {pkg.destinations.slice(0, 4).map((dest) => (
                      <span key={dest} className="flex items-center gap-1 text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full">
                        <MapPin size={10} />{dest}
                      </span>
                    ))}
                    {pkg.destinations.length > 4 && <span className="text-xs text-gray-400">+{pkg.destinations.length - 4}</span>}
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div>
                      <div className="text-xs text-gray-400 flex items-center gap-1"><Tag size={11} />Starting from</div>
                      <div className="font-bold text-green-700 text-xl">₹{pkg.price.toLocaleString('en-IN')}</div>
                      <div className="text-xs text-gray-400">per person</div>
                    </div>
                    <Link
                      href={`/packages/${pkg.id}`}
                      className="flex items-center gap-1.5 bg-green-700 hover:bg-green-800 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-all"
                    >
                      View Details <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
