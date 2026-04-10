'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Mail, Lock, User, Phone, Eye, EyeOff, ArrowRight, CircleCheck as CheckCircle } from 'lucide-react';

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (mode === 'login') {
      const { error: err } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (err) {
        setError(err.message === 'Invalid login credentials' ? 'Invalid email or password. Please try again.' : err.message);
      } else {
        router.push('/');
      }
    } else {
      if (!fullName.trim()) { setError('Please enter your full name.'); setLoading(false); return; }
      if (password.length < 6) { setError('Password must be at least 6 characters.'); setLoading(false); return; }

      const { error: err } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName, phone },
          emailRedirectTo: `${window.location.origin}/`,
        },
      });
      setLoading(false);
      if (err) {
        setError(err.message);
      } else {
        setSuccess('Account created! You can now log in to book tours and manage your trips.');
        setTimeout(() => setMode('login'), 3000);
      }
    }
  }

  return (
    <div className="pt-9 md:pt-[72px] min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-green-700 flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-black text-xl">RH</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            {mode === 'login' ? 'Welcome Back!' : 'Create Account'}
          </h1>
          <p className="text-gray-500 mt-1 text-sm">
            {mode === 'login' ? 'Sign in to manage your bookings' : 'Join Rainbow Holidays to book your dream Kerala trip'}
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="grid grid-cols-2">
            <button
              onClick={() => { setMode('login'); setError(''); setSuccess(''); }}
              className={`py-4 text-sm font-semibold transition-colors ${mode === 'login' ? 'bg-green-700 text-white' : 'text-gray-500 hover:text-green-700 hover:bg-green-50'}`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setMode('signup'); setError(''); setSuccess(''); }}
              className={`py-4 text-sm font-semibold transition-colors ${mode === 'signup' ? 'bg-green-700 text-white' : 'text-gray-500 hover:text-green-700 hover:bg-green-50'}`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-7 space-y-4">
            {mode === 'signup' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Full Name *</label>
                  <div className="relative">
                    <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required placeholder="Your full name" className="w-full pl-9 pr-3 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Phone Number</label>
                  <div className="relative">
                    <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 XXXXX XXXXX" className="w-full pl-9 pr-3 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Email Address *</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@email.com" className="w-full pl-9 pr-3 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Password *</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required placeholder={mode === 'signup' ? 'Min 6 characters' : 'Your password'} className="w-full pl-9 pr-10 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-red-700 text-sm">{error}</div>
            )}
            {success && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-green-700 text-sm flex items-start gap-2">
                <CheckCircle size={15} className="mt-0.5 flex-shrink-0" />
                {success}
              </div>
            )}

            <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 disabled:opacity-70 text-white font-bold py-3.5 rounded-xl transition-all hover:shadow-lg mt-2">
              {loading ? 'Please wait...' : (<>{mode === 'login' ? 'Sign In' : 'Create Account'}<ArrowRight size={16} /></>)}
            </button>
          </form>

          <div className="px-7 pb-7">
            <div className="border-t border-gray-100 pt-5 text-center text-sm text-gray-500">
              {mode === 'login' ? (
                <>Don't have an account?{' '}
                  <button onClick={() => { setMode('signup'); setError(''); }} className="text-green-600 font-semibold hover:underline">Sign up free</button>
                </>
              ) : (
                <>Already have an account?{' '}
                  <button onClick={() => { setMode('login'); setError(''); }} className="text-green-600 font-semibold hover:underline">Sign in</button>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 bg-green-50 border border-green-200 rounded-2xl p-4">
          <h4 className="font-semibold text-green-800 text-sm mb-2">Why create an account?</h4>
          <ul className="space-y-1.5 text-xs text-green-700">
            {['Track your bookings in real-time', 'Get exclusive member discounts', 'Easy rebooking and cancellation', 'Personalized trip recommendations'].map((benefit) => (
              <li key={benefit} className="flex items-center gap-1.5">
                <CheckCircle size={12} />
                {benefit}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 text-center text-xs text-gray-400">
          Need help?{' '}
          <Link href="/contact" className="text-green-600 hover:underline">Contact us</Link>
          {' '}or call{' '}
          <a href="tel:+917592037434" className="text-green-600 hover:underline">+91 75920 37434</a>
        </div>
      </div>
    </div>
  );
}
