'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import type { Package } from '@/lib/types';
import { Plus, Pencil, Trash2, ArrowLeft, Check, X, Save, Clock, MapPin } from 'lucide-react';
import { fetchPackages, createBackendPackage, updateBackendPackage, deleteBackendPackage } from '@/lib/api';

const categories = ['leisure', 'adventure', 'honeymoon', 'family', 'pilgrimage'];

const emptyPackage = {
  name: '', days: 3, destinations: [] as string[], price: 0, description: '',
  image_url: '', itinerary: [] as any[], highlights: [] as string[],
  available: true, category: 'leisure',
};

export default function AdminPackagesPage() {
  const router = useRouter();
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyPackage);
  const [destinationsInput, setDestinationsInput] = useState('');
  const [highlightsInput, setHighlightsInput] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function init() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.push('/auth'); return; }
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', session.user.id).maybeSingle();
      if (profile?.role !== 'admin') { router.push('/'); return; }
      await loadPackages();
      setLoading(false);
    }
    init();
  }, []);

  async function loadPackages() {
    try {
      const apiPackages = await fetchPackages();
      setPackages((apiPackages as any[]).map((pkg) => ({
        id: pkg._id || pkg.id,
        name: pkg.name || pkg.title || 'Package',
        days: pkg.days || Number(pkg.duration?.match(/\d+/)?.[0] ?? 1),
        destinations: pkg.destinations || [],
        price: pkg.price || 0,
        description: pkg.description || '',
        image_url: pkg.image_url || pkg.image || '',
        itinerary: pkg.itinerary || [],
        highlights: pkg.highlights || [],
        available: pkg.available ?? true,
        category: pkg.category || 'leisure',
        created_at: pkg.createdAt || pkg.created_at || '',
        updated_at: pkg.updatedAt || pkg.updated_at || '',
      })) as Package[]);
    } catch (error) {
      console.error('Failed to load packages:', error);
      setPackages([]);
    }
  }

  function openAdd() {
    setForm(emptyPackage);
    setDestinationsInput('');
    setHighlightsInput('');
    setEditingId(null);
    setShowForm(true);
  }

  function openEdit(p: Package) {
    setForm({
      name: p.name,
      days: p.days,
      destinations: p.destinations,
      price: p.price,
      description: p.description,
      image_url: p.image_url,
      itinerary: p.itinerary,
      highlights: p.highlights,
      available: p.available,
      category: p.category,
    });
    setDestinationsInput(p.destinations.join(', '));
    setHighlightsInput(p.highlights.join('\n'));
    setEditingId(p.id);
    setShowForm(true);
  }

  async function handleSave() {
    setSaving(true);
    const destinations = destinationsInput.split(',').map((d) => d.trim()).filter(Boolean);
    const highlights = highlightsInput.split('\n').map((h) => h.trim()).filter(Boolean);
    const payload = { ...form, destinations, highlights };

    try {
      if (editingId) {
        await updateBackendPackage(editingId, payload);
      } else {
        await createBackendPackage(payload);
      }
      setShowForm(false);
      await loadPackages();
    } catch (error) {
      console.error('Failed to save package:', error);
      alert('Unable to save package. Check console for details.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this package?')) return;
    try {
      await deleteBackendPackage(id);
      await loadPackages();
    } catch (error) {
      console.error('Failed to delete package:', error);
      alert('Unable to delete package.');
    }
  }

  async function toggleAvailable(id: string, current: boolean) {
    try {
      await updateBackendPackage(id, { available: !current });
      await loadPackages();
    } catch (error) {
      console.error('Failed to update availability:', error);
      alert('Unable to update availability.');
    }
  }

  const categoryColors: Record<string, string> = {
    leisure: 'bg-blue-100 text-blue-700',
    adventure: 'bg-orange-100 text-orange-700',
    honeymoon: 'bg-pink-100 text-pink-700',
    family: 'bg-green-100 text-green-700',
    pilgrimage: 'bg-amber-100 text-amber-700',
  };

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
              <h1 className="text-2xl font-bold text-white">Manage Packages</h1>
              <p className="text-green-200 text-sm">{packages.length} packages</p>
            </div>
          </div>
          <button onClick={openAdd} className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold px-4 py-2 rounded-xl transition-all text-sm">
            <Plus size={16} />Add Package
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {showForm && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-gray-800 text-xl">{editingId ? 'Edit Package' : 'Add New Package'}</h3>
                <button onClick={() => setShowForm(false)}><X size={20} className="text-gray-500" /></button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Package Name *</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" placeholder="e.g., Best of Kerala 5 Days" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Category</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white capitalize">
                    {categories.map((c) => <option key={c} value={c} className="capitalize">{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Number of Days *</label>
                  <input type="number" min={1} max={30} value={form.days} onChange={(e) => setForm({ ...form, days: Number(e.target.value) })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Price per Person (₹) *</label>
                  <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                </div>
                <div className="flex items-center">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.available} onChange={(e) => setForm({ ...form, available: e.target.checked })} className="w-4 h-4 accent-green-700" />
                    <span className="text-sm text-gray-700">Available for booking</span>
                  </label>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Image URL</label>
                  <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" placeholder="https://..." />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Destinations (comma-separated)</label>
                  <input value={destinationsInput} onChange={(e) => setDestinationsInput(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" placeholder="Kochi, Munnar, Alleppey, Thekkady" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Description</label>
                  <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Highlights (one per line)</label>
                  <textarea value={highlightsInput} onChange={(e) => setHighlightsInput(e.target.value)} rows={4} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" placeholder="Alleppey Houseboat&#10;Munnar Tea Gardens&#10;Periyar Wildlife" />
                </div>
              </div>
              <div className="flex gap-3 mt-5">
                <button onClick={handleSave} disabled={saving || !form.name} className="flex items-center gap-2 bg-green-700 hover:bg-green-800 disabled:opacity-60 text-white font-semibold px-6 py-2.5 rounded-xl transition-all text-sm">
                  <Save size={15} />{saving ? 'Saving...' : 'Save Package'}
                </button>
                <button onClick={() => setShowForm(false)} className="border border-gray-200 text-gray-600 hover:bg-gray-50 font-semibold px-6 py-2.5 rounded-xl text-sm transition-all">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {packages.map((pkg) => (
            <div key={pkg.id} className={`bg-white rounded-2xl overflow-hidden border shadow-sm ${!pkg.available ? 'opacity-60 border-red-200' : 'border-gray-100'}`}>
              <div className="relative h-36">
                {pkg.image_url && <img src={pkg.image_url} alt={pkg.name} className="w-full h-full object-cover" />}
                <div className="absolute top-2 left-2">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${categoryColors[pkg.category]}`}>{pkg.category}</span>
                </div>
                <div className={`absolute top-2 right-2 text-xs font-semibold px-2 py-0.5 rounded-full ${pkg.available ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                  {pkg.available ? 'Active' : 'Hidden'}
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-gray-800 text-sm mb-1 line-clamp-1">{pkg.name}</h3>
                <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                  <span className="flex items-center gap-1"><Clock size={11} />{pkg.days} Days</span>
                  <span className="flex items-center gap-1"><MapPin size={11} />{pkg.destinations.length} Places</span>
                </div>
                <div className="text-green-700 font-bold text-base mb-3">₹{pkg.price.toLocaleString('en-IN')}/person</div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(pkg)} className="flex-1 flex items-center justify-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-semibold py-2 rounded-lg transition-colors">
                    <Pencil size={12} />Edit
                  </button>
                  <button onClick={() => toggleAvailable(pkg.id, pkg.available)} className={`flex items-center justify-center w-8 rounded-lg transition-colors ${pkg.available ? 'bg-amber-50 hover:bg-amber-100 text-amber-600' : 'bg-green-50 hover:bg-green-100 text-green-600'}`}>
                    {pkg.available ? <X size={14} /> : <Check size={14} />}
                  </button>
                  <button onClick={() => handleDelete(pkg.id)} className="flex items-center justify-center w-8 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg transition-colors">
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
