'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { LayoutDashboard, Car, Package, Calendar, MessageSquare, Users, TrendingUp, CircleCheck as CheckCircle, Clock, Circle as XCircle, LogOut, ArrowRight, Eye } from 'lucide-react';

interface Stats {
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  totalVehicles: number;
  totalPackages: number;
  totalContacts: number;
  totalRevenue: number;
}

interface RecentBooking {
  id: string;
  customer_name: string;
  booking_type: string;
  travel_date: string;
  total_price: number;
  status: string;
  created_at: string;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentBookings, setRecentBookings] = useState<RecentBooking[]>([]);

  useEffect(() => {
    async function checkAuth() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.push('/auth'); return; }
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', session.user.id).maybeSingle();
      if (profile?.role !== 'admin') { router.push('/'); return; }
      setAuthorized(true);
      await fetchStats();
      setLoading(false);
    }
    checkAuth();
  }, []);

  async function fetchStats() {
    const [bookings, vehicles, packages, contacts] = await Promise.all([
      supabase.from('bookings').select('id, status, total_price, customer_name, booking_type, travel_date, created_at').order('created_at', { ascending: false }),
      supabase.from('vehicles').select('id', { count: 'exact', head: true }),
      supabase.from('packages').select('id', { count: 'exact', head: true }),
      supabase.from('contacts').select('id', { count: 'exact', head: true }).eq('status', 'new'),
    ]);

    const allBookings = bookings.data || [];
    setStats({
      totalBookings: allBookings.length,
      pendingBookings: allBookings.filter((b: any) => b.status === 'pending').length,
      confirmedBookings: allBookings.filter((b: any) => b.status === 'confirmed').length,
      totalVehicles: vehicles.count || 0,
      totalPackages: packages.count || 0,
      totalContacts: contacts.count || 0,
      totalRevenue: allBookings.filter((b: any) => b.status === 'confirmed').reduce((sum: number, b: any) => sum + (b.total_price || 0), 0),
    });
    setRecentBookings(allBookings.slice(0, 8) as RecentBooking[]);
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push('/');
  }

  if (loading) {
    return (
      <div className="pt-28 min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-700 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!authorized) return null;

  const statusConfig: Record<string, { color: string; icon: React.ReactNode }> = {
    pending: { color: 'text-amber-600 bg-amber-50', icon: <Clock size={12} /> },
    confirmed: { color: 'text-green-600 bg-green-50', icon: <CheckCircle size={12} /> },
    cancelled: { color: 'text-red-600 bg-red-50', icon: <XCircle size={12} /> },
    completed: { color: 'text-blue-600 bg-blue-50', icon: <CheckCircle size={12} /> },
  };

  return (
    <div className="pt-[105px] md:pt-[145px] min-h-screen bg-gray-50">
      <div className="bg-green-800 py-8">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white">Admin Dashboard</h1>
            <p className="text-green-200 text-sm mt-1">Rainbow Holidays Management Panel</p>
          </div>
          <button onClick={handleSignOut} className="flex items-center gap-2 text-green-200 hover:text-white text-sm transition-colors">
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Bookings', value: stats?.totalBookings, icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' },
            { label: 'Pending', value: stats?.pendingBookings, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' },
            { label: 'Confirmed', value: stats?.confirmedBookings, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' },
            { label: 'Revenue (Confirmed)', value: `₹${((stats?.totalRevenue || 0) / 1000).toFixed(0)}K`, icon: TrendingUp, color: 'text-green-700', bg: 'bg-green-50', border: 'border-green-200' },
          ].map((stat) => (
            <div key={stat.label} className={`bg-white rounded-2xl p-5 border ${stat.border} shadow-sm`}>
              <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center mb-3`}>
                <stat.icon size={18} className={stat.color} />
              </div>
              <div className="text-2xl font-extrabold text-gray-800">{stat.value ?? 0}</div>
              <div className="text-xs text-gray-500 mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {[
            { href: '/admin/vehicles', label: 'Manage Vehicles', desc: `${stats?.totalVehicles || 0} vehicles in fleet`, icon: Car, color: 'bg-blue-600 hover:bg-blue-700' },
            { href: '/admin/packages', label: 'Manage Packages', desc: `${stats?.totalPackages || 0} packages available`, icon: Package, color: 'bg-green-700 hover:bg-green-800' },
            { href: '/admin/bookings', label: 'All Bookings', desc: `${stats?.totalContacts || 0} new enquiries`, icon: Calendar, color: 'bg-amber-600 hover:bg-amber-700' },
          ].map((item) => (
            <Link key={item.href} href={item.href} className={`${item.color} rounded-2xl p-6 flex items-center justify-between group transition-all hover:shadow-lg`}>
              <div>
                <div className="font-bold text-white text-lg">{item.label}</div>
                <div className="text-white/70 text-sm mt-0.5">{item.desc}</div>
              </div>
              <div className="flex items-center gap-2">
                <item.icon size={24} className="text-white/80" />
                <ArrowRight size={18} className="text-white/60 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <h2 className="font-bold text-gray-800 flex items-center gap-2"><Calendar size={18} />Recent Bookings</h2>
            <Link href="/admin/bookings" className="text-sm text-green-600 hover:text-green-800 font-semibold flex items-center gap-1">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Customer</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Type</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Date</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Amount</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentBookings.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-10 text-gray-400 text-sm">No bookings yet</td>
                  </tr>
                ) : (
                  recentBookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3.5 text-sm font-medium text-gray-800">{booking.customer_name || 'Guest'}</td>
                      <td className="px-5 py-3.5">
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full capitalize">{booking.booking_type}</span>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-600">{booking.travel_date}</td>
                      <td className="px-5 py-3.5 text-sm font-semibold text-green-700">₹{Number(booking.total_price).toLocaleString('en-IN')}</td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${statusConfig[booking.status]?.color || 'text-gray-600 bg-gray-100'}`}>
                          {statusConfig[booking.status]?.icon}
                          <span className="capitalize">{booking.status}</span>
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
