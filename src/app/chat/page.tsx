import { createServerSupabaseClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { timeAgo } from '@/lib/utils';
import { MessageCircle } from 'lucide-react';
import { Link, redirect } from 'react-router-dom';

export default async function ChatListPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) redirect('/login');

  const { data: rooms } = await supabase
    .from('chat_rooms')
    .select('*, buyer:profiles!chat_rooms_buyer_id_fkey(*), seller:profiles!chat_rooms_seller_id_fkey(*), product:products(*)')
    .or(`buyer_id.eq.${session.user.id},seller_id.eq.${session.user.id}`)
    .order('last_message_at', { ascending: false });

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Messages</h1>

      {rooms && rooms.length > 0 ? (
        <div className="space-y-2">
          {rooms.map((room: any) => {
            const isBuyer = room.buyer_id === session.user.id;
            const otherUser = isBuyer ? room.seller : room.buyer;
            return (
              <Link
                key={room.id}
                href={`/chat/${room.id}`}
                className="card flex items-center gap-4 hover:shadow-md transition"
              >
                <div className="w-12 h-12 bg-brand-200 rounded-full flex items-center justify-center font-bold text-brand-700 shrink-0">
                  {otherUser?.full_name?.[0] || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">{otherUser?.full_name || 'User'}</h3>
                    <span className="text-xs text-gray-400">
                      {room.last_message_at ? timeAgo(room.last_message_at) : ''}
                    </span>
                  </div>
                  {room.product && (
                    <p className="text-sm text-brand-600 truncate">{room.product.title}</p>
                  )}
                  <p className="text-sm text-gray-500 truncate">
                    {room.last_message || 'No messages yet'}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20">
          <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">No Messages</h3>
          <p className="text-gray-500">Chat with sellers when you're interested in a product.</p>
          <Link href="/products" className="btn-primary mt-4 inline-block">
            Browse Products
          </Link>
        </div>
      )}
    </div>
  );
}