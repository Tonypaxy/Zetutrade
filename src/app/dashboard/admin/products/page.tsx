import { createServerSupabaseClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { formatPrice, timeAgo } from '@/lib/utils';
import { AdminProductActions } from './AdminProductActions';
import { Link, redirect } from 'react-router-dom';

export default async function AdminProductsPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', session.user.id)
    .single();

  if (profile?.role !== 'admin') redirect('/');

  const { data: products } = await supabase
    .from('products')
    .select('*, seller:profiles!products_seller_id_fkey(*)')
    .order('created_at', { ascending: false })
    .limit(100);

  const pending = products?.filter((p: any) => p.status === 'pending_approval') || [];
  const all = products || [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">Product Moderation</h1>
      <p className="text-gray-600 mb-8">
        {pending.length} pending · {all.length} total
      </p>

      {pending.length > 0 && (
        <div className="mb-10">
          <h2 className="text-xl font-semibold mb-4">Pending Approval</h2>
          <div className="space-y-4">
            {pending.map((product: any) => (
              <div key={product.id} className="card flex flex-col lg:flex-row gap-4">
                <div className="flex gap-4 flex-1">
                  <img
                    src={product.images?.[0] || ''}
                    alt=""
                    className="w-24 h-24 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <Link
                      href={`/products/${product.slug}`}
                      className="font-semibold hover:text-brand-600 line-clamp-1"
                    >
                      {product.title}
                    </Link>
                    <p className="text-brand-700 font-bold">
                      {formatPrice(product.price, product.currency)}
                    </p>
                    <p className="text-sm text-gray-500">
                      Seller: {product.seller?.full_name}
                    </p>
                    <p className="text-sm text-gray-500">
                      {timeAgo(product.created_at)}
                    </p>
                  </div>
                </div>
                <AdminProductActions productId={product.id} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Products */}
      <div>
        <h2 className="text-xl font-semibold mb-4">All Products</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="pb-3 font-medium">Product</th>
                <th className="pb-3 font-medium">Seller</th>
                <th className="pb-3 font-medium">Price</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {all.map((product: any) => (
                <tr key={product.id} className="border-b hover:bg-gray-50">
                  <td className="py-3">
                    <Link
                      href={`/products/${product.slug}`}
                      className="font-medium hover:text-brand-600 line-clamp-1 max-w-[200px]"
                    >
                      {product.title}
                    </Link>
                  </td>
                  <td className="py-3 text-gray-600">{product.seller?.full_name}</td>
                  <td className="py-3">{formatPrice(product.price, product.currency)}</td>
                  <td className="py-3">
                    <span
                      className={`badge ${
                        product.status === 'approved'
                          ? 'badge-green'
                          : product.status === 'pending_approval'
                          ? 'badge-yellow'
                          : product.status === 'rejected'
                          ? 'badge-red'
                          : 'badge-blue'
                      }`}
                    >
                      {product.status}
                    </span>
                  </td>
                  <td className="py-3 text-gray-500">{timeAgo(product.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}