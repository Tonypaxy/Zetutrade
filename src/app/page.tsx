import Link from 'next/link';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { ProductCard } from '@/components/products/ProductCard';
import { Search, ShieldCheck, CreditCard, Truck, ArrowRight, Star } from 'lucide-react';

export default async function HomePage() {
  const supabase = await createServerSupabaseClient();

  const { data: products } = await supabase
    .from('products')
    .select('*, seller:profiles!products_seller_id_fkey(*), category:categories(*)')
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
    .limit(12);

  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('name');

  const categoryIcons: Record<string, string> = {
    smartphone: '📱',
    laptop: '💻',
    tv: '📺',
    shirt: '👕',
    book: '📚',
    home: '🏠',
    briefcase: '💼',
    car: '🚗',
    utensils: '🍽️',
    package: '📦',
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-16 md:py-24 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            Africa's Trusted<br />Marketplace
          </h1>
          <p className="text-lg md:text-xl text-brand-200 mb-10 max-w-2xl mx-auto">
            Buy and sell safely with escrow protection. Your payment is only released when you confirm delivery.
          </p>

          <div className="max-w-2xl mx-auto flex gap-2 mb-12">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="search"
                placeholder='Search "iPhone 15", "hostel Nairobi", "laptop"...'
                className="w-full pl-12 pr-4 py-4 rounded-xl text-gray-900 text-lg focus:outline-none focus:ring-4 focus:ring-brand-400"
              />
            </div>
            <button className="bg-white text-brand-900 px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 transition">
              Search
            </button>
          </div>

          <div className="flex justify-center gap-8 md:gap-16 text-brand-200">
            <div>
              <span className="block text-3xl font-bold text-white">10K+</span>
              <span className="text-sm">Products</span>
            </div>
            <div>
              <span className="block text-3xl font-bold text-white">5K+</span>
              <span className="text-sm">Sellers</span>
            </div>
            <div>
              <span className="block text-3xl font-bold text-white">54</span>
              <span className="text-sm">Countries</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose ZetuTrade?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="card text-center">
              <ShieldCheck className="w-12 h-12 text-brand-600 mx-auto mb-4" />
              <h3 className="font-bold text-lg mb-2">Escrow Protection</h3>
              <p className="text-gray-600">Your payment is held securely until you confirm delivery and are satisfied.</p>
            </div>
            <div className="card text-center">
              <CreditCard className="w-12 h-12 text-brand-600 mx-auto mb-4" />
              <h3 className="font-bold text-lg mb-2">Secure Payments</h3>
              <p className="text-gray-600">Multiple payment options across all African currencies via Flutterwave.</p>
            </div>
            <div className="card text-center">
              <Star className="w-12 h-12 text-brand-600 mx-auto mb-4" />
              <h3 className="font-bold text-lg mb-2">Verified Sellers</h3>
              <p className="text-gray-600">Every seller is verified with government ID before they can list products.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories && categories.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold">Browse Categories</h2>
              <Link
                href="/products"
                className="text-brand-600 hover:text-brand-700 flex items-center gap-1 font-semibold"
              >
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {categories.map((cat: any) => (
                <Link
                  key={cat.id}
                  href={`/products?category=${cat.slug}`}
                  className="card hover:shadow-md transition text-center py-6"
                >
                  <span className="text-2xl mb-2 block">
                    {categoryIcons[cat.icon as string] || '📦'}
                  </span>
                  <span className="font-medium text-sm">{cat.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Latest Products */}
      {products && products.length > 0 && (
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold">Latest Products</h2>
              <Link
                href="/products"
                className="text-brand-600 hover:text-brand-700 flex items-center gap-1 font-semibold"
              >
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((product: any) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="bg-brand-700 text-white py-16">
        <div className="max-w-3xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold mb-4">Start Selling on ZetuTrade</h2>
          <p className="text-brand-200 mb-8 text-lg">
            Join thousands of verified sellers across Africa. List your products and reach millions of buyers with escrow protection.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/register?role=seller"
              className="bg-white text-brand-700 px-8 py-3 rounded-xl font-bold text-lg hover:bg-gray-100 transition inline-block"
            >
              Become a Seller
            </Link>
            <Link
              href="/products"
              className="border-2 border-white text-white px-8 py-3 rounded-xl font-bold text-lg hover:bg-white/10 transition inline-block"
            >
              Start Shopping
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}