'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, MapPin, Calendar, Users } from 'lucide-react';

const keralaLocations = [
  'Kochi', 'Munnar', 'Alleppey', 'Wayanad', 'Kovalam', 'Thekkady',
  'Thrissur', 'Kozhikode', 'Trivandrum', 'Palakkad', 'Pattambi',
  'Guruvayur', 'Varkala', 'Kannur', 'Kalpetta',
];

export default function SearchBar() {
  const router = useRouter();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');
  const [passengers, setPassengers] = useState('2');
  const [activeTab, setActiveTab] = useState<'vehicles' | 'packages'>('vehicles');

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams({ from, to, date, passengers });
    if (activeTab === 'vehicles') {
      router.push(`/vehicles?${params}`);
    } else {
      router.push(`/packages?${params}`);
    }
  }

  const minDate = new Date().toISOString().split('T')[0];

  return (
    <section className="bg-white py-0">
      <div className="max-w-5xl mx-auto px-4 -mt-10 relative z-20">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
          <div className="flex border-b border-gray-100">
            <button
              onClick={() => setActiveTab('vehicles')}
              className={`flex-1 py-4 text-sm font-semibold transition-colors ${
                activeTab === 'vehicles'
                  ? 'bg-green-700 text-white'
                  : 'text-gray-600 hover:text-green-700 hover:bg-green-50'
              }`}
            >
              Search Vehicles
            </button>
            <button
              onClick={() => setActiveTab('packages')}
              className={`flex-1 py-4 text-sm font-semibold transition-colors ${
                activeTab === 'packages'
                  ? 'bg-green-700 text-white'
                  : 'text-gray-600 hover:text-green-700 hover:bg-green-50'
              }`}
            >
              Tour Packages
            </button>
          </div>

          <form onSubmit={handleSearch} className="p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="relative">
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">From</label>
                <div className="relative">
                  <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-green-600" />
                  <input
                    list="from-locations"
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                    placeholder="Pickup location"
                    className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                  <datalist id="from-locations">
                    {keralaLocations.map((loc) => <option key={loc} value={loc} />)}
                  </datalist>
                </div>
              </div>

              <div className="relative">
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">To</label>
                <div className="relative">
                  <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-600" />
                  <input
                    list="to-locations"
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    placeholder="Drop location"
                    className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                  <datalist id="to-locations">
                    {keralaLocations.map((loc) => <option key={loc} value={loc} />)}
                  </datalist>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Travel Date</label>
                <div className="relative">
                  <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-green-600" />
                  <input
                    type="date"
                    value={date}
                    min={minDate}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Passengers</label>
                <div className="relative">
                  <Users size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-green-600" />
                  <select
                    value={passengers}
                    onChange={(e) => setPassengers(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent appearance-none bg-white text-gray-700"
                  >
                    {[1,2,3,4,5,6,7,8,9,10,12,15,17,20,25,30,35,40,45].map(n => (
                      <option key={n} value={n}>{n} {n === 1 ? 'Person' : 'People'}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="mt-4 w-full bg-green-700 hover:bg-green-800 text-white font-semibold py-3 rounded-xl transition-all duration-200 hover:shadow-lg flex items-center justify-center gap-2"
            >
              <Search size={17} />
              Search {activeTab === 'vehicles' ? 'Available Vehicles' : 'Tour Packages'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
