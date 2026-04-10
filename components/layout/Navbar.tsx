'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, Phone, MapPin, ChevronDown, User, LogOut, LayoutDashboard } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { User as SupabaseUser } from '@supabase/supabase-js';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/vehicles', label: 'Vehicles' },
  { href: '/packages', label: 'Packages' },
  { href: '/booking', label: 'Book Now' },
  { href: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const isHome = pathname === '/';

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) checkAdmin(session.user.id);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) checkAdmin(session.user.id);
      else setIsAdmin(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function checkAdmin(userId: string) {
    const { data } = await supabase.from('profiles').select('role').eq('id', userId).maybeSingle();
    setIsAdmin(data?.role === 'admin');
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    setUserMenuOpen(false);
    router.push('/');
  }

  const navbarBg = isHome && !scrolled
    ? 'bg-transparent'
    : 'bg-white shadow-md';

  const linkColor = isHome && !scrolled ? 'text-white' : 'text-gray-700';
  const logoColor = isHome && !scrolled ? 'text-white' : 'text-green-700';

  return (
    <>
      <div className="bg-green-800 text-white text-sm py-2 hidden md:block">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5">
              <Phone size={13} />
              <a href="tel:+917592037434" className="hover:text-amber-300 transition-colors">+91 75920 37434</a>
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin size={13} />
              Pattambi, Palakkad, Kerala
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="text-green-300">Trusted by 10,000+ Travelers</span>
          </div>
        </div>
      </div>

      <nav className={`fixed top-0 md:top-9 left-0 right-0 z-50 transition-all duration-300 ${navbarBg}`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-9 h-9 rounded-full bg-green-700 flex items-center justify-center group-hover:bg-green-600 transition-colors">
                <span className="text-white font-black text-sm">RH</span>
              </div>
              <div>
                <div className={`font-black text-lg leading-tight ${logoColor} transition-colors`}>
                  Rainbow Holidays
                </div>
                <div className={`text-xs leading-none ${isHome && !scrolled ? 'text-green-200' : 'text-green-600'}`}>
                  Pattambi, Kerala
                </div>
              </div>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                    pathname === link.href
                      ? 'text-green-600 bg-green-50'
                      : `${linkColor} hover:text-green-600 hover:bg-green-50`
                  } ${link.href === '/booking' ? (isHome && !scrolled ? 'bg-amber-500 text-white hover:bg-amber-600 hover:text-white px-4' : 'bg-green-700 text-white hover:bg-green-800 hover:text-white px-4') : ''}`}
                >
                  {link.label}
                </Link>
              ))}

              {user ? (
                <div className="relative ml-2">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium ${linkColor} hover:text-green-600 hover:bg-green-50 transition-all`}
                  >
                    <User size={16} />
                    <ChevronDown size={14} />
                  </button>
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-1 w-48 bg-white rounded-lg shadow-xl border border-gray-100 py-1 z-50">
                      {isAdmin && (
                        <Link
                          href="/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700"
                        >
                          <LayoutDashboard size={15} />
                          Admin Dashboard
                        </Link>
                      )}
                      <Link
                        href="/profile"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700"
                      >
                        <User size={15} />
                        My Bookings
                      </Link>
                      <hr className="my-1" />
                      <button
                        onClick={handleSignOut}
                        className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                      >
                        <LogOut size={15} />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/auth"
                  className={`ml-2 px-3 py-2 rounded-md text-sm font-medium ${linkColor} hover:text-green-600 hover:bg-green-50 transition-all flex items-center gap-1`}
                >
                  <User size={15} />
                  Login
                </Link>
              )}
            </div>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className={`md:hidden p-2 rounded-md ${linkColor} hover:bg-green-50 hover:text-green-700 transition-colors`}
            >
              {isOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {isOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 shadow-lg">
            <div className="px-4 py-3 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`block px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    pathname === link.href
                      ? 'bg-green-50 text-green-700'
                      : 'text-gray-700 hover:bg-green-50 hover:text-green-700'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {user ? (
                <>
                  {isAdmin && (
                    <Link href="/admin" onClick={() => setIsOpen(false)} className="block px-3 py-2.5 rounded-md text-sm font-medium text-gray-700 hover:bg-green-50 hover:text-green-700">
                      Admin Dashboard
                    </Link>
                  )}
                  <button onClick={handleSignOut} className="w-full text-left px-3 py-2.5 rounded-md text-sm font-medium text-red-600 hover:bg-red-50">
                    Sign Out
                  </button>
                </>
              ) : (
                <Link href="/auth" onClick={() => setIsOpen(false)} className="block px-3 py-2.5 rounded-md text-sm font-medium text-gray-700 hover:bg-green-50 hover:text-green-700">
                  Login / Sign Up
                </Link>
              )}
            </div>
            <div className="px-4 py-3 bg-green-50 border-t border-green-100">
              <a href="tel:+917592037434" className="flex items-center gap-2 text-green-700 font-semibold text-sm">
                <Phone size={15} />
                +91 75920 37434
              </a>
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
