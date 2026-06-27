import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-brand-950 text-gray-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 text-white font-bold text-lg mb-4">
              <ShoppingCart className="w-5 h-5" />
              ZetuTrade
            </div>
            <p className="text-sm">
              Africa's trusted multi-vendor marketplace with escrow protection.
              Buy and sell safely across 54 African countries.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-3">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/products" className="hover:text-white transition">Browse Products</Link></li>
              <li><Link href="/categories" className="hover:text-white transition">Categories</Link></li>
              <li><Link href="/sellers" className="hover:text-white transition">Top Sellers</Link></li>
              <li><Link href="/register?role=seller" className="hover:text-white transition">Become a Seller</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-white font-semibold mb-3">Support</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/help" className="hover:text-white transition">Help Center</Link></li>
              <li><Link href="/safety" className="hover:text-white transition">Safety Tips</Link></li>
              <li><Link href="/escrow" className="hover:text-white transition">How Escrow Works</Link></li>
              <li><Link href="/contact" className="hover:text-white transition">Contact Us</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-white font-semibold mb-3">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/terms" className="hover:text-white transition">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover:text-white transition">Privacy Policy</Link></li>
              <li><Link href="/refund" className="hover:text-white transition">Refund Policy</Link></li>
              <li><Link href="/dispute" className="hover:text-white transition">Dispute Resolution</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} ZetuTrade. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}