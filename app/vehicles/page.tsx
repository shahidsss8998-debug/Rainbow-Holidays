'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Users, Fuel, Snowflake, ArrowRight, Filter, X, SlidersHorizontal } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Vehicle, VehicleType } from '@/lib/types';

const typeLabels: Record<string, string> = {
  car: 'Car',
  suv: 'SUV',
  van: 'Van',
  bus: 'Bus',
  tempo_traveller: 'Tempo Traveller',
};

const typeBadge: Record<string, string> = {
  car: 'bg-blue-100 text-blue-700',
  suv: 'bg-green-100 text-green-700',
  van: 'bg-orange-100 text-orange-700',
  bus: 'bg-red-100 text-red-700',
  tempo_traveller: 'bg-amber-100 text-amber-700',
};

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [filtered, setFiltered] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [maxPrice, setMaxPrice] = useState<number>(20000);
  const [onlyAC, setOnlyAC] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    async function fetchVehicles() {
      const { data } = await supabase.from('vehicles').select('*').eq('available', true).order('price_per_day');
      setVehicles((data as Vehicle[]) ?? []);
      setFiltered((data as Vehicle[]) ?? []);
      setLoading(false);
    }
    fetchVehicles();
  }, []);

  useEffect(() => {
    let result = [...vehicles];
    if (selectedType !== 'all') result = result.filter((v) => v.type === selectedType);
    result = result.filter((v) => v.price_per_day <= maxPrice);
    if (onlyAC) result = result.filter((v) => v.ac);
    setFiltered(result);
  }, [selectedType, maxPrice, onlyAC, vehicles]);

  const types = ['all', ...Array.from(new Set(vehicles.map((v) => v.type)))];

  function clearFilters() {
    setSelectedType('all');
    setMaxPrice(20000);
    setOnlyAC(false);
  }

  return (
    <div className="pt-[105px] md:pt-[145px] min-h-screen bg-gray-50">
      <div className="bg-green-800 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Our Vehicle Fleet</h1>
          <p className="text-green-200">Premium vehicles for every journey across Kerala</p>
          <nav className="flex items-center gap-2 mt-3 text-sm text-green-300">
            <Link href="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <span className="text-white">Vehicles</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="lg:w-64 flex-shrink-0">
            <div className="hidden lg:block bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sticky top-40">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-800 flex items-center gap-2"><SlidersHorizontal size={16} /> Filters</h3>
                <button onClick={clearFilters} className="text-xs text-green-600 hover:text-green-800">Clear All</button>
              </div>

              <div className="mb-5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 block">Vehicle Type</label>
                <div className="space-y-1.5">
                  {types.map((type) => (
                    <button
                      key={type}
                      onClick={() => setSelectedType(type)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                        selectedType === type ? 'bg-green-700 text-white' : 'text-gray-600 hover:bg-green-50 hover:text-green-700'
                      }`}
                    >
                      {type === 'all' ? 'All Types' : typeLabels[type]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 block">
                  Max Price: <span className="text-green-700">₹{maxPrice.toLocaleString('en-IN')}/day</span>
                </label>
                <input
                  type="range"
                  min={1000}
                  max={20000}
                  step={500}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-green-700"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>₹1,000</span>
                  <span>₹20,000</span>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onlyAC}
                    onChange={(e) => setOnlyAC(e.target.checked)}
                    className="w-4 h-4 accent-green-700 rounded"
                  />
                  <span className="text-sm text-gray-700">AC Vehicles Only</span>
                </label>
              </div>
            </div>

            <div className="lg:hidden">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="w-full flex items-center justify-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm font-semibold text-gray-700"
              >
                <Filter size={15} />
                {showFilters ? 'Hide Filters' : 'Show Filters'}
              </button>
              {showFilters && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mt-3">
                  <div className="flex flex-wrap gap-2 mb-4">
                    {types.map((type) => (
                      <button
                        key={type}
                        onClick={() => setSelectedType(type)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                          selectedType === type ? 'bg-green-700 text-white' : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {type === 'all' ? 'All' : typeLabels[type]}
                      </button>
                    ))}
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={onlyAC} onChange={(e) => setOnlyAC(e.target.checked)} className="w-4 h-4 accent-green-700" />
                    <span className="text-sm text-gray-700">AC Only</span>
                  </label>
                </div>
              )}
            </div>
          </div>

          <div className="flex-1">
            <div className="flex items-center justify-between mb-5">
              <p className="text-gray-600 text-sm">
                Showing <span className="font-semibold text-gray-800">{filtered.length}</span> vehicles
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl overflow-hidden border border-gray-100 animate-pulse">
                    <div className="h-44 bg-gray-200" />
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
                <div className="text-5xl mb-4">🚗</div>
                <h3 className="text-xl font-bold text-gray-700 mb-2">No vehicles found</h3>
                <p className="text-gray-500 mb-4">Try adjusting your filters</p>
                <button onClick={clearFilters} className="bg-green-700 text-white px-6 py-2 rounded-lg text-sm font-semibold">
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filtered.map((vehicle) => (
                  <div key={vehicle.id} className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                    <div className="relative h-44 bg-gray-50 overflow-hidden">
                      <img src={vehicle.image_url} alt={vehicle.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute top-3 left-3">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${typeBadge[vehicle.type]}`}>
                          {typeLabels[vehicle.type]}
                        </span>
                      </div>
                      {vehicle.ac && (
                        <div className="absolute top-3 right-3 bg-blue-500 text-white text-xs px-2 py-0.5 rounded-full font-semibold">AC</div>
                      )}
                    </div>
                    <div className="p-5">
                      <h3 className="font-bold text-gray-800 text-base mb-2 group-hover:text-green-700 transition-colors">{vehicle.name}</h3>
                      <p className="text-gray-500 text-sm mb-3 line-clamp-2">{vehicle.description}</p>
                      <div className="grid grid-cols-3 gap-2 mb-4">
                        <div className="flex flex-col items-center bg-gray-50 rounded-lg p-2 text-center">
                          <Users size={13} className="text-green-600 mb-1" />
                          <span className="text-xs font-semibold text-gray-700">{vehicle.seating_capacity}</span>
                          <span className="text-xs text-gray-400">Seats</span>
                        </div>
                        <div className="flex flex-col items-center bg-gray-50 rounded-lg p-2 text-center">
                          <Fuel size={13} className="text-amber-600 mb-1" />
                          <span className="text-xs font-semibold text-gray-700 capitalize">{vehicle.fuel_type}</span>
                          <span className="text-xs text-gray-400">Fuel</span>
                        </div>
                        <div className="flex flex-col items-center bg-gray-50 rounded-lg p-2 text-center">
                          <Snowflake size={13} className={vehicle.ac ? 'text-blue-500 mb-1' : 'text-gray-400 mb-1'} />
                          <span className="text-xs font-semibold text-gray-700">{vehicle.ac ? 'AC' : 'Non-AC'}</span>
                          <span className="text-xs text-gray-400">Climate</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                        <div>
                          <div className="text-xs text-gray-400">Per day</div>
                          <div className="font-bold text-green-700 text-xl">₹{vehicle.price_per_day.toLocaleString('en-IN')}</div>
                        </div>
                        <Link
                          href={`/booking?vehicleId=${vehicle.id}&type=vehicle`}
                          className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-all"
                        >
                          Book Now <ArrowRight size={13} />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
