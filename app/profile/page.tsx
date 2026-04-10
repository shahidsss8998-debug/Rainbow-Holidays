'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import type { Booking } from '@/lib/types';
import { User, Phone, Mail, Calendar, MapPin, Clock, CircleCheck as CheckCircle, Circle as XCircle, ArrowRight } from 'lucide-react';

const statusConfig: Record<string, { color: string; label: string }> = {
  pending: { color: 'bg-amber-100 text-amber-700', label: 'Pending Confirmation' },
  confirmed: { color: 'bg-green-100 text-green-700', label: 'Confirmed' },
  cancelled: { color: 'bg-red-100 text-red-700', label: 'Cancelled' },
  completed: { color: 'bg-blue-100 text-blue-700', label: 'Completed' },
};

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    async function init() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.push('/auth'); return; }
      setUser(session.user);
      const { data: profileData } = await supabase.from('profiles').select('*').eq('id', session.user.id).maybeSingle();
      setProfile(profileData);
      const { data: bookingsData } = await supabase.from('bookings').select('*, vehicles(name, image_url), packages(name, image_url)').eq('user_id', session.user.id).order('created_at', { ascending: false });
      setBookings((bookingsData as Booking[]) ?? []);
      setLoading(false);
    }
    init();
  }, []);

  if (loading) {
    return <div className="pt-40 min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-green-700 border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="pt-[105px] md:pt-[145px] min-h-screen bg-gray-50">
      <div className="bg-green-800 py-12">
        <div className="max-w-5xl mx-auto px-4">
          <h1 className="text-3xl font-bold text-white mb-1">My Profile</h1>
          <p className="text-green-200">Manage your bookings and account</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 h-fit">
            <div className="flex flex-col items-center text-center mb-5">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-3">
                <span className="text-green-700 font-black text-2xl">{(profile?.full_name || user?.email || 'U').charAt(0).toUpperCase()}</span>
              </div>
              <h2 className="font-bold text-gray-800">{profile?.full_name || 'Traveler'}</h2>
              <p className="text-gray-500 text-sm">{user?.email}</p>
              {profile?.role === 'admin' && (
                <span className="mt-2 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-semibold">Admin</span>
              )}
            </div>
            <div className="space-y-3 text-sm">
              {user?.email && (
                <div className="flex items-center gap-2 text-gray-600">
                  <Mail size={14} className="text-gray-400" />
                  {user.email}
                </div>
              )}
              {profile?.phone && (
                <div className="flex items-center gap-2 text-gray-600">
                  <Phone size={14} className="text-gray-400" />
                  {profile.phone}
                </div>
              )}
            </div>
            {profile?.role === 'admin' && (
              <Link href="/admin" className="mt-5 w-full flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 text-white font-semibold py-2.5 rounded-xl transition-colors text-sm">
                Admin Dashboard <ArrowRight size={14} />
              </Link>
            )}
          </div>

          <div className="lg:col-span-2">
            <h2 className="font-bold text-gray-800 text-xl mb-4">My Bookings ({bookings.length})</h2>
            {bookings.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-gray-100 shadow-sm">
                <Calendar size={40} className="text-gray-300 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-600 mb-2">No bookings yet</h3>
                <p className="text-gray-400 text-sm mb-5">Start planning your Kerala adventure!</p>
                <Link href="/packages" className="inline-flex items-center gap-2 bg-green-700 text-white px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-green-800 transition-colors">
                  Explore Packages <ArrowRight size={14} />
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((booking) => {
                  const vehicle = (booking as any).vehicles;
                  const pkg = (booking as any).packages;
                  return (
                    <div key={booking.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                      <div className="flex gap-4 p-5">
                        {(vehicle?.image_url || pkg?.image_url) && (
                          <img src={vehicle?.image_url || pkg?.image_url} alt="booking" className="w-20 h-16 object-cover rounded-xl flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <h3 className="font-bold text-gray-800 text-sm truncate">
                              {vehicle?.name || pkg?.name || 'Booking'}
                            </h3>
                            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full flex-shrink-0 ${statusConfig[booking.status]?.color}`}>
                              {statusConfig[booking.status]?.label}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500 mb-2">
                            <span className="flex items-center gap-1"><Calendar size={11} />{booking.travel_date}</span>
                            {booking.from_location && <span className="flex items-center gap-1"><MapPin size={11} />{booking.from_location} → {booking.to_location}</span>}
                            <span className="capitalize">{booking.booking_type}</span>
                          </div>
                          <div className="font-bold text-green-700">₹{Number(booking.total_price).toLocaleString('en-IN')}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
