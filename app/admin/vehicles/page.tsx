'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import type { Vehicle } from '@/lib/types';
import { Plus, Pencil, Trash2, ArrowLeft, Users, Check, X, Save } from 'lucide-react';

const vehicleTypes = ['car', 'suv', 'van', 'bus', 'tempo_traveller'];
const typeLabels: Record<string, string> = {
  car: 'Car', suv: 'SUV', van: 'Van', bus: 'Bus', tempo_traveller: 'Tempo Traveller',
};

const emptyVehicle: {
  name: string; type: string; image_url: string; price_per_day: number;
  seating_capacity: number; description: string; available: boolean;
  features: string[]; ac: boolean; fuel_type: string;
} = {
  name: '', type: 'suv', image_url: '', price_per_day: 0, seating_capacity: 4,
  description: '', available: true, features: [], ac: true, fuel_type: 'diesel',
};

export default function AdminVehiclesPage() {
  const router = useRouter();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyVehicle);
  const [featuresInput, setFeaturesInput] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function init() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.push('/auth'); return; }
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', session.user.id).maybeSingle();
      if (profile?.role !== 'admin') { router.push('/'); return; }
      await fetchVehicles();
      setLoading(false);
    }
    init();
  }, []);

  async function fetchVehicles() {
    const { data } = await supabase.from('vehicles').select('*').order('created_at', { ascending: false });
    setVehicles((data as Vehicle[]) ?? []);
  }

  function openAdd() {
    setForm(emptyVehicle);
    setFeaturesInput('');
    setEditingId(null);
    setShowForm(true);
  }

  function openEdit(v: Vehicle) {
    setForm({ name: v.name, type: v.type, image_url: v.image_url, price_per_day: v.price_per_day, seating_capacity: v.seating_capacity, description: v.description, available: v.available, features: v.features, ac: v.ac, fuel_type: v.fuel_type });
    setFeaturesInput(v.features.join(', '));
    setEditingId(v.id);
    setShowForm(true);
  }

  async function handleSave() {
    setSaving(true);
    const features = featuresInput.split(',').map((f) => f.trim()).filter(Boolean);
    const payload = { ...form, features };

    if (editingId) {
      await supabase.from('vehicles').update(payload).eq('id', editingId);
    } else {
      await supabase.from('vehicles').insert([payload]);
    }
    setSaving(false);
    setShowForm(false);
    await fetchVehicles();
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this vehicle?')) return;
    await supabase.from('vehicles').delete().eq('id', id);
    await fetchVehicles();
  }

  async function toggleAvailable(id: string, current: boolean) {
    await supabase.from('vehicles').update({ available: !current }).eq('id', id);
    await fetchVehicles();
  }

  if (loading) {
    return <div className="pt-40 min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-green-700 border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="pt-[105px] md:pt-[145px] min-h-screen bg-gray-50">
      <div className="bg-green-800 py-8">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="text-green-200 hover:text-white"><ArrowLeft size={20} /></Link>
            <div>
              <h1 className="text-2xl font-bold text-white">Manage Vehicles</h1>
              <p className="text-green-200 text-sm">{vehicles.length} vehicles in fleet</p>
            </div>
          </div>
          <button onClick={openAdd} className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold px-4 py-2 rounded-xl transition-all text-sm">
            <Plus size={16} />Add Vehicle
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {showForm && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-gray-800 text-xl">{editingId ? 'Edit Vehicle' : 'Add New Vehicle'}</h3>
                <button onClick={() => setShowForm(false)}><X size={20} className="text-gray-500" /></button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Vehicle Name *</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" placeholder="e.g., Toyota Innova" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Vehicle Type *</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white">
                    {vehicleTypes.map((t) => <option key={t} value={t}>{typeLabels[t]}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Image URL</label>
                  <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" placeholder="https://..." />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Price Per Day (₹) *</label>
                  <input type="number" value={form.price_per_day} onChange={(e) => setForm({ ...form, price_per_day: Number(e.target.value) })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Seating Capacity *</label>
                  <input type="number" value={form.seating_capacity} onChange={(e) => setForm({ ...form, seating_capacity: Number(e.target.value) })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Fuel Type</label>
                  <select value={form.fuel_type} onChange={(e) => setForm({ ...form, fuel_type: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white">
                    <option value="diesel">Diesel</option>
                    <option value="petrol">Petrol</option>
                    <option value="cng">CNG</option>
                    <option value="electric">Electric</option>
                  </select>
                </div>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.ac} onChange={(e) => setForm({ ...form, ac: e.target.checked })} className="w-4 h-4 accent-green-700" />
                    <span className="text-sm text-gray-700">AC Vehicle</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.available} onChange={(e) => setForm({ ...form, available: e.target.checked })} className="w-4 h-4 accent-green-700" />
                    <span className="text-sm text-gray-700">Available</span>
                  </label>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Features (comma-separated)</label>
                  <input value={featuresInput} onChange={(e) => setFeaturesInput(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" placeholder="AC, Music System, GPS, Push-Back Seats" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Description</label>
                  <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" />
                </div>
              </div>
              <div className="flex gap-3 mt-5">
                <button onClick={handleSave} disabled={saving || !form.name} className="flex items-center gap-2 bg-green-700 hover:bg-green-800 disabled:opacity-60 text-white font-semibold px-6 py-2.5 rounded-xl transition-all text-sm">
                  <Save size={15} />{saving ? 'Saving...' : 'Save Vehicle'}
                </button>
                <button onClick={() => setShowForm(false)} className="border border-gray-200 text-gray-600 hover:bg-gray-50 font-semibold px-6 py-2.5 rounded-xl text-sm transition-all">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {vehicles.map((vehicle) => (
            <div key={vehicle.id} className={`bg-white rounded-2xl overflow-hidden border shadow-sm ${!vehicle.available ? 'opacity-60 border-red-200' : 'border-gray-100'}`}>
              <div className="relative h-36">
                {vehicle.image_url && <img src={vehicle.image_url} alt={vehicle.name} className="w-full h-full object-cover" />}
                <div className={`absolute top-2 right-2 text-xs font-semibold px-2 py-0.5 rounded-full ${vehicle.available ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                  {vehicle.available ? 'Available' : 'Unavailable'}
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-gray-800 text-sm mb-0.5">{vehicle.name}</h3>
                <div className="text-xs text-gray-500 mb-2">{typeLabels[vehicle.type]} • {vehicle.seating_capacity} seats</div>
                <div className="text-green-700 font-bold text-base mb-3">₹{vehicle.price_per_day.toLocaleString('en-IN')}/day</div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(vehicle)} className="flex-1 flex items-center justify-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-semibold py-2 rounded-lg transition-colors">
                    <Pencil size={12} />Edit
                  </button>
                  <button onClick={() => toggleAvailable(vehicle.id, vehicle.available)} className={`flex items-center justify-center w-8 rounded-lg transition-colors ${vehicle.available ? 'bg-amber-50 hover:bg-amber-100 text-amber-600' : 'bg-green-50 hover:bg-green-100 text-green-600'}`}>
                    {vehicle.available ? <X size={14} /> : <Check size={14} />}
                  </button>
                  <button onClick={() => handleDelete(vehicle.id)} className="flex items-center justify-center w-8 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
