import { createServerSupabaseClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { formatPrice } from '@/lib/utils';
import { Package, DollarSign, Star, Eye, PlusCircle, CreditCard, ShieldCheck } from 'lucide-react';
import { Link, redirect } from 'react-router-dom';

export default async function SellerDashboardPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .single();

  if (profile?.role !== 'seller' && profile?.role !== 'admin') {
    redirect('/dashboard/buyer');
  }

  // Stats
  const { count: totalProducts } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })
    .eq('seller_id', session.user.id);

  const { count: approvedProducts } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })
    .eq('seller_id', session.user.id)
    .eq('status', 'approved');

  const { count: pendingProducts } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })
    .eq('seller_id', session.user.id)
    .eq('status', 'pending_approval');

  const { data: wallet } = await supabase
    .from('wallets')
    .select('*')
    .eq('user_id', session.user.id)
    .single();

  const { data: credits } = await supabase
    .from('seller_credits')
    .select('*')
    .eq('user_id', session.user.id)
    .single();

  const { data: recentProducts } = await supabase
    .from('products')
    .select('*')
    .eq('seller_id', session.user.id)
    .order('created_at', { ascending: false })
    .limit(5);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Seller Dashboard</h1>
          <p className="text-gray-600">Welcome back, {profile?.full_name}</p>
        </div>
        <Link href="/dashboard/seller/products/create" className="btn-primary flex items-center gap-2">
          <PlusCircle className="w-5 h-5" /> Add Product
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="card">
          <Package className="w-8 h-8 text-brand-600 mb-2" />
          <p className="text-2xl font-bold">{totalProducts || 0}</p>
          <p className="text-sm text-gray-600">Total Products</p>
        </div>
        <div className="card">
          <Eye className="w-8 h-8 text-green-600 mb-2" />
          <p className="text-2xl font-bold">{approvedProducts || 0}</p>
          <p className="text-sm text-gray-600">Live Products</p>
        </div>
        <div className="card">
          <DollarSign className="w-8 h-8 text-yellow-600 mb-2" />
          <p className="text-2xl font-bold">
            {formatPrice(wallet?.available_balance || 0, 'USD')}
          </p>
          <p className="text-sm text-gray-600">Available Balance</p>
        </div>
        <div className="card">
          <CreditCard className="w-8 h-8 text-purple-600 mb-2" />
          <p className="text-2xl font-bold">{credits?.credits_available || 0}</p>
          <p className="text-sm text-gray-600">Listing Credits</p>
        </div>
      </div>

      {/* Verification Status */}
      {profile?.verification_status !== 'approved' && (
        <div className="card mb-8 border-yellow-300 bg-yellow-50">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-yellow-600" />
            <div>
              <h3 className="font-semibold">Verification Required</h3>
              <p className="text-sm text-gray-600">
                You need to verify your identity before you can sell products.
              </p>
            </div>
            <Link href="/dashboard/seller/verification" className="btn-primary ml-auto">
              Verify Now
            </Link>
          </div>
        </div>
      )}

      {/* Recent Products */}
      <div className="card">
        <h3 className="font-semibold text-lg mb-4">Recent Products</h3>
        {recentProducts && recentProducts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-3 font-medium">Product</th>
                  <th className="pb-3 font-medium">Price</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Views</th>
                </tr>
              </thead>
              <tbody>
                {recentProducts.map((product: any) => (
                  <tr key={product.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 flex items-center gap-3">
                      {product.images?.[0] && (
                        <img
                          src={product.images[0]}
                          alt=""
                          className="w-10 h-10 rounded object-cover"
                        />
                      )}
                      <Link
                        href={`/products/${product.slug}`}
                        className="font-medium hover:text-brand-600"
                      >
                        {product.title}
                      </Link>
                    </td>
                    <td className="py-3">{formatPrice(product.price, product.currency)}</td>
                    <td className="py-3">
                      <span
                        className={`badge ${
                          product.status === 'approved'
                            ? 'badge-green'
                            : product.status === 'pending_approval'
                            ? 'badge-yellow'
                            : 'badge-red'
                        }`}
                      >
                        {product.status}
                      </span>
                    </td>
                    <td className="py-3">{product.views}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No products yet. Create your first listing!</p>
        )}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
        <Link href="/dashboard/seller/products" className="card hover:shadow-md transition text-center">
          <Package className="w-8 h-8 text-brand-600 mx-auto mb-2" />
          <span className="font-medium text-sm">Manage Products</span>
        </Link>
        <Link href="/dashboard/seller/credits" className="card hover:shadow-md transition text-center">
          <CreditCard className="w-8 h-8 text-purple-600 mx-auto mb-2" />
          <span className="font-medium text-sm">Buy Credits</span>
        </Link>
        <Link href="/dashboard/seller/wallet" className="card hover:shadow-md transition text-center">
          <DollarSign className="w-8 h-8 text-green-600 mx-auto mb-2" />
          <span className="font-medium text-sm">Wallet</span>
        </Link>
        <Link href="/dashboard/seller/verification" className="card hover:shadow-md transition text-center">
          <ShieldCheck className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
          <span className="font-medium text-sm">Verification</span>
        </Link>
      </div>
    </div>
  );
}