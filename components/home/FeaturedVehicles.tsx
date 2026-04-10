import Link from 'next/link';
import { Users, Fuel, Snowflake, ArrowRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Vehicle } from '@/lib/types';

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

export default async function FeaturedVehicles() {
  const { data: vehicles } = await supabase
    .from('vehicles')
    .select('*')
    .eq('available', true)
    .limit(6)
    .order('price_per_day', { ascending: true });

  const fleet = (vehicles as Vehicle[]) ?? [];

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <span className="text-amber-600 font-semibold text-sm uppercase tracking-wider">Our Fleet</span>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mt-2">
            Premium Vehicles for Hire
          </h2>
          <p className="text-gray-500 mt-3 max-w-xl mx-auto">
            From compact cars to luxury coaches - we have the right vehicle for every group size and budget
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {fleet.map((vehicle) => (
            <div
              key={vehicle.id}
              className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <div className="relative h-48 bg-gray-50 overflow-hidden">
                <img
                  src={vehicle.image_url}
                  alt={vehicle.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${typeBadge[vehicle.type] || 'bg-gray-100 text-gray-700'}`}>
                    {typeLabels[vehicle.type]}
                  </span>
                </div>
              </div>

              <div className="p-5">
                <h3 className="font-bold text-gray-800 text-base mb-2 group-hover:text-green-700 transition-colors">
                  {vehicle.name}
                </h3>
                <p className="text-gray-500 text-sm mb-4 line-clamp-2">{vehicle.description}</p>

                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="flex flex-col items-center bg-gray-50 rounded-lg p-2 text-center">
                    <Users size={15} className="text-green-600 mb-1" />
                    <span className="text-xs font-semibold text-gray-700">{vehicle.seating_capacity}</span>
                    <span className="text-xs text-gray-400">Seats</span>
                  </div>
                  <div className="flex flex-col items-center bg-gray-50 rounded-lg p-2 text-center">
                    <Fuel size={15} className="text-amber-600 mb-1" />
                    <span className="text-xs font-semibold text-gray-700 capitalize">{vehicle.fuel_type}</span>
                    <span className="text-xs text-gray-400">Fuel</span>
                  </div>
                  <div className="flex flex-col items-center bg-gray-50 rounded-lg p-2 text-center">
                    <Snowflake size={15} className={vehicle.ac ? 'text-blue-500 mb-1' : 'text-gray-400 mb-1'} />
                    <span className="text-xs font-semibold text-gray-700">{vehicle.ac ? 'AC' : 'Non-AC'}</span>
                    <span className="text-xs text-gray-400">Climate</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <div>
                    <div className="text-xs text-gray-400">Starting from</div>
                    <div className="font-bold text-green-700 text-xl">
                      ₹{vehicle.price_per_day.toLocaleString('en-IN')}
                    </div>
                    <div className="text-xs text-gray-400">per day</div>
                  </div>
                  <Link
                    href={`/booking?vehicleId=${vehicle.id}`}
                    className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-all"
                  >
                    Book Now
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-10">
          <Link
            href="/vehicles"
            className="inline-flex items-center gap-2 border-2 border-amber-500 text-amber-600 hover:bg-amber-500 hover:text-white font-semibold px-8 py-3 rounded-full transition-all duration-200"
          >
            View All Vehicles
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
