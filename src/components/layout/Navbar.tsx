'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import {
  ShoppingCart,
  MessageCircle,
  User,
  Menu,
  X,
  Package,
  ShieldCheck,
  Search,
  LogOut,
} from 'lucide-react';

export function Navbar() {
  const { user, signOut } = useAuthStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/products?search=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <nav className="bg-brand-900 text-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl shrink-0">
            <ShoppingCart className="w-6 h-6" />
            <span>ZetuTrade</span>
          </Link>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-lg mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products across Africa..."
                className="w-full pl-10 pr-4 py-2 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-400"
              />
            </div>
          </form>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-4">
            <Link href="/products" className="hover:text-brand-300 transition text-sm font-medium">
              Browse
            </Link>

            {user ? (
              <>
                {(user.role === 'seller' || user.role === 'admin') && (
                  <Link
                    href={user.role === 'admin' ? '/dashboard/admin' : '/dashboard/seller'}
                    className="hover:text-brand-300 transition"
                    title="Dashboard"
                  >
                    {user.role === 'admin' ? (
                      <ShieldCheck className="w-5 h-5" />
                    ) : (
                      <Package className="w-5 h-5" />
                    )}
                  </Link>
                )}
                <Link href="/chat" className="hover:text-brand-300 transition relative">
                  <MessageCircle className="w-5 h-5" />
                </Link>
                <div className="relative group">
                  <button className="flex items-center gap-2 hover:text-brand-300 transition">
                    <User className="w-5 h-5" />
                    <span className="text-sm hidden lg:inline">{user.full_name}</span>
                  </button>
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white text-gray-900 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                    <div className="p-3 border-b">
                      <p className="font-semibold text-sm">{user.full_name}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                    <Link
                      href="/dashboard"
                      className="block px-4 py-2 text-sm hover:bg-gray-100"
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/settings"
                      className="block px-4 py-2 text-sm hover:bg-gray-100"
                    >
                      Settings
                    </Link>
                    <button
                      onClick={signOut}
                      className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 rounded-b-lg"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <Link href="/login" className="hover:text-brand-300 transition text-sm font-medium">
                  Login
                </Link>
                <Link
                  href="/register"
                  className="bg-white text-brand-900 px-4 py-2 rounded-lg font-semibold text-sm hover:bg-gray-100 transition"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden pb-4 border-t border-brand-800 pt-4">
            <form onSubmit={handleSearch} className="mb-3">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="w-full px-4 py-2 rounded-lg text-gray-900"
              />
            </form>
            <Link
              href="/products"
              className="block py-2 hover:text-brand-300"
              onClick={() => setMenuOpen(false)}
            >
              Browse Products
            </Link>
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  className="block py-2 hover:text-brand-300"
                  onClick={() => setMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <Link
                  href="/chat"
                  className="block py-2 hover:text-brand-300"
                  onClick={() => setMenuOpen(false)}
                >
                  Messages
                </Link>
                <button
                  onClick={() => {
                    signOut();
                    setMenuOpen(false);
                  }}
                  className="block py-2 text-red-400"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="block py-2 hover:text-brand-300"
                  onClick={() => setMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="block py-2 hover:text-brand-300"
                  onClick={() => setMenuOpen(false)}
                >
                  Register
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}