import { createServerSupabaseClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { formatPrice, timeAgo } from '@/lib/utils';
import { Package, Heart, MessageCircle, Clock } from 'lucide-react';
import { Link, redirect } from 'react-router-dom';

export default async function BuyerDashboardPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) redirect('/login');

  const { data: orders } = await supabase
    .from('transactions')
    .select('*, product:products(*)')
    .eq('buyer_id', session.user.id)
    .order('created_at', { ascending: false })
    .limit(20);

  const { data: saved } = await supabase
    .from('saved_products')
    .select('*, product:products(*, seller:profiles(*))')
    .eq('user_id', session.user.id)
    .limit(20);

  const { data: chats } = await supabase
    .from('chat_rooms')
    .select('*, seller:profiles!chat_rooms_seller_id_fkey(full_name), product:products(title, slug)')
    .eq('buyer_id', session.user.id)
    .order('last_message_at', { ascending: false })
    .limit(5);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">My Dashboard</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <Package className="w-5 h-5" /> My Orders
          </h2>
          {orders && orders.length > 0 ? (
            <div className="space-y-3">
              {orders.slice(0, 5).map((order: any) => (
                <div key={order.id} className="flex items-center gap-3 pb-3 border-b last:border-0">
                  <div className="flex-1">
                    <Link href={`/products/${order.product?.slug}`} className="font-medium hover:text-brand-600 text-sm">
                      {order.product?.title || 'Product'}
                    </Link>
                    <p className="text-sm text-gray-500">
                      {formatPrice(order.amount, order.currency)} · {order.status}
                    </p>
                  </div>
                  <span className={`badge ${order.status === 'released' ? 'badge-green' : order.status === 'held' ? 'badge-yellow' : 'badge-blue'}`}>
                    {order.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No orders yet.</p>
          )}
          <Link href="/products" className="btn-primary text-sm mt-4 inline-block">
            Browse Products
          </Link>
        </div>

        <div className="card">
          <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <Heart className="w-5 h-5" /> Saved Items
          </h2>
          {saved && saved.length > 0 ? (
            <div className="space-y-3">
              {saved.slice(0, 5).map((item: any) => (
                <Link key={item.id} href={`/products/${item.product?.slug}`} className="flex items-center gap-3 pb-3 border-b last:border-0 hover:bg-gray-50 rounded">
                  {item.product?.images?.[0] && (
                    <img src={item.product.images[0]} alt="" className="w-12 h-12 rounded object-cover" />
                  )}
                  <div>
                    <p className="font-medium text-sm">{item.product?.title}</p>
                    <p className="text-brand-700 font-semibold text-sm">
                      {formatPrice(item.product?.price || 0, item.product?.currency)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No saved items.</p>
          )}
        </div>

        <div className="card">
          <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <MessageCircle className="w-5 h-5" /> Recent Chats
          </h2>
          {chats && chats.length > 0 ? (
            <div className="space-y-3">
              {chats.map((chat: any) => (
                <Link key={chat.id} href={`/chat/${chat.id}`} className="flex items-center gap-3 pb-3 border-b last:border-0 hover:bg-gray-50 rounded">
                  <div className="w-10 h-10 bg-brand-200 rounded-full flex items-center justify-center font-bold text-brand-700 text-sm">
                    {chat.seller?.full_name?.[0] || 'S'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{chat.seller?.full_name}</p>
                    <p className="text-xs text-gray-500 truncate">{chat.product?.title}</p>
                    <p className="text-xs text-gray-400 truncate">{chat.last_message || 'No messages'}</p>
                  </div>
                  {chat.last_message_at && (
                    <span className="text-xs text-gray-400">{timeAgo(chat.last_message_at)}</span>
                  )}
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No chats yet.</p>
          )}
        </div>

        <div className="card">
          <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5" /> Quick Stats
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-brand-700">{orders?.length || 0}</p>
              <p className="text-xs text-gray-600">Total Orders</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-brand-700">{saved?.length || 0}</p>
              <p className="text-xs text-gray-600">Saved Items</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-brand-700">{chats?.length || 0}</p>
              <p className="text-xs text-gray-600">Active Chats</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-brand-700">
                {orders?.filter((o: any) => o.status === 'held').length || 0}
              </p>
              <p className="text-xs text-gray-600">Pending Delivery</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}