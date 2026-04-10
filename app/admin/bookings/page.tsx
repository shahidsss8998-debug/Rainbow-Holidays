'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import type { Booking } from '@/lib/types';
import { ArrowLeft, CircleCheck as CheckCircle, Clock, Circle as XCircle, Phone, Calendar, Filter, MessageCircle } from 'lucide-react';

const statusConfig: Record<string, { color: string; label: string }> = {
  pending: { color: 'bg-amber-100 text-amber-700 border-amber-200', label: 'Pending' },
  confirmed: { color: 'bg-green-100 text-green-700 border-green-200', label: 'Confirmed' },
  cancelled: { color: 'bg-red-100 text-red-700 border-red-200', label: 'Cancelled' },
  completed: { color: 'bg-blue-100 text-blue-700 border-blue-200', label: 'Completed' },
};

export default function AdminBookingsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    async function init() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.push('/auth'); return; }
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', session.user.id).maybeSingle();
      if (profile?.role !== 'admin') { router.push('/'); return; }
      await fetchBookings();
      setLoading(false);
    }
    init();
  }, []);

  async function fetchBookings() {
    const { data } = await supabase.from('bookings').select('*, vehicles(name), packages(name)').order('created_at', { ascending: false });
    setBookings((data as Booking[]) ?? []);
  }

  async function updateStatus(id: string, status: string) {
    setUpdating(id);
    await supabase.from('bookings').update({ status }).eq('id', id);
    await fetchBookings();
    setUpdating(null);
  }

  const filtered = filter === 'all' ? bookings : bookings.filter((b) => b.status === filter);

  if (loading) {
    return <div className="pt-40 min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-green-700 border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="pt-[105px] md:pt-[145px] min-h-screen bg-gray-50">
      <div className="bg-green-800 py-8">
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-3">
          <Link href="/admin" className="text-green-200 hover:text-white"><ArrowLeft size={20} /></Link>
          <div>
            <h1 className="text-2xl font-bold text-white">All Bookings</h1>
            <p className="text-green-200 text-sm">{bookings.length} total bookings</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-wrap gap-2 mb-6">
          {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((s) => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all capitalize ${filter === s ? 'bg-green-700 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-green-300'}`}>
              {s === 'all' ? `All (${bookings.length})` : `${s} (${bookings.filter((b) => b.status === s).length})`}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {filtered.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
              <Calendar size={40} className="text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No bookings found</p>
            </div>
          ) : (
            filtered.map((booking) => (
              <div key={booking.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="flex flex-col md:flex-row md:items-center justify-between p-5 gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full border ${statusConfig[booking.status]?.color}`}>
                        {booking.status === 'confirmed' ? <CheckCircle size={11} /> : booking.status === 'cancelled' ? <XCircle size={11} /> : <Clock size={11} />}
                        {statusConfig[booking.status]?.label}
                      </span>
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full capitalize">{booking.booking_type}</span>
                      <span className="text-xs text-gray-400">#{booking.id.slice(0, 8)}</span>
                    </div>
                    <h3 className="font-bold text-gray-800">{booking.customer_name || 'Guest Booking'}</h3>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-sm text-gray-500">
                      {booking.customer_phone && (
                        <a href={`tel:${booking.customer_phone}`} className="flex items-center gap-1 hover:text-green-700">
                          <Phone size={13} />{booking.customer_phone}
                        </a>
                      )}
                      <span className="flex items-center gap-1"><Calendar size={13} />{booking.travel_date}</span>
                      {booking.from_location && <span>{booking.from_location} → {booking.to_location}</span>}
                    </div>
                    <div className="mt-1.5 text-sm text-gray-600">
                      {(booking.vehicles as any)?.name && <span className="text-blue-600 font-medium">{(booking.vehicles as any).name}</span>}
                      {(booking.packages as any)?.name && <span className="text-green-600 font-medium">{(booking.packages as any).name}</span>}
                      {' • '}{booking.num_passengers} passengers
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-3">
                    <div className="text-right">
                      <div className="text-xs text-gray-400">Total Amount</div>
                      <div className="font-extrabold text-green-700 text-xl">₹{Number(booking.total_price).toLocaleString('en-IN')}</div>
                      <div className={`text-xs font-semibold mt-0.5 ${booking.payment_status === 'paid' ? 'text-green-600' : 'text-amber-600'}`}>
                        Payment: {booking.payment_status}
                      </div>
                    </div>
                    <div className="flex gap-2 flex-wrap justify-end">
                      {booking.customer_phone && (
                        <a href={`https://wa.me/${booking.customer_phone.replace(/\D/g, '')}?text=Hi%20${encodeURIComponent(booking.customer_name || '')}!%20This%20is%20Rainbow%20Holidays.%20Your%20booking%20is%20confirmed!`}
                          target="_blank" rel="noopener noreferrer"
                          className="flex items-center gap-1 text-xs bg-green-500 hover:bg-green-600 text-white font-semibold px-3 py-1.5 rounded-lg transition-colors">
                          <MessageCircle size={12} />WhatsApp
                        </a>
                      )}
                      {booking.status === 'pending' && (
                        <button onClick={() => updateStatus(booking.id, 'confirmed')} disabled={updating === booking.id}
                          className="flex items-center gap-1 text-xs bg-green-700 hover:bg-green-800 text-white font-semibold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-60">
                          <CheckCircle size={12} />Confirm
                        </button>
                      )}
                      {booking.status === 'confirmed' && (
                        <button onClick={() => updateStatus(booking.id, 'completed')} disabled={updating === booking.id}
                          className="flex items-center gap-1 text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-60">
                          <CheckCircle size={12} />Complete
                        </button>
                      )}
                      {(booking.status === 'pending' || booking.status === 'confirmed') && (
                        <button onClick={() => updateStatus(booking.id, 'cancelled')} disabled={updating === booking.id}
                          className="flex items-center gap-1 text-xs bg-red-50 hover:bg-red-100 text-red-600 font-semibold px-3 py-1.5 rounded-lg border border-red-200 transition-colors disabled:opacity-60">
                          <XCircle size={12} />Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                {booking.notes && (
                  <div className="px-5 pb-4 text-xs text-gray-500 border-t border-gray-50 pt-3">
                    <span className="font-semibold text-gray-600">Note: </span>{booking.notes}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
