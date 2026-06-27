'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { createClient } from '@/lib/supabase/client';
import { uploadToCloudinary } from '@/lib/cloudinary';
import { timeAgo } from '@/lib/utils';
import toast from 'react-hot-toast';
import { Send, ImagePlus, ArrowLeft, Package } from 'lucide-react';
import Link from 'next/link';

export default function ChatRoomPage() {
  const { roomId } = useParams();
  const { user } = useAuthStore();
  const router = useRouter();
  const supabase = createClient();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [room, setRoom] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!user) return;

    supabase
      .from('chat_rooms')
      .select('*, buyer:profiles!chat_rooms_buyer_id_fkey(*), seller:profiles!chat_rooms_seller_id_fkey(*), product:products(*)')
      .eq('id', roomId)
      .single()
      .then(({ data }) => setRoom(data));

    supabase
      .from('chat_messages')
      .select('*, sender:profiles(*)')
      .eq('room_id', roomId)
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        setMessages(data || []);
        setLoading(false);
      });

    // Subscribe to new messages
    const channel = supabase
      .channel(`room-${roomId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: `room_id=eq.${roomId}` },
        (payload) => {
          setMessages((prev) => [...prev, payload.new]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!newMessage.trim() || !user) return;
    setSending(true);

    const { error } = await supabase.from('chat_messages').insert({
      room_id: roomId,
      sender_id: user.id,
      message: newMessage.trim(),
      is_read: false,
    });

    if (!error) {
      // Update last message in room
      await supabase
        .from('chat_rooms')
        .update({ last_message: newMessage.trim(), last_message_at: new Date().toISOString() })
        .eq('id', roomId);

      setNewMessage('');
    } else {
      toast.error('Failed to send');
    }
    setSending(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setSending(true);

    try {
      const url = await uploadToCloudinary(file, 'chat/images');
      await supabase.from('chat_messages').insert({
        room_id: roomId,
        sender_id: user.id,
        image_url: url,
        is_read: false,
      });
    } catch (error) {
      toast.error('Upload failed');
    }
    setSending(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8 text-center">
        <p className="text-gray-500">Loading chat...</p>
      </div>
    );
  }

  const otherUser = room?.buyer_id === user?.id ? room?.seller : room?.buyer;

  return (
    <div className="max-w-3xl mx-auto px-4 py-4 flex flex-col h-[calc(100vh-4rem)]">
      {/* Header */}
      <div className="flex items-center gap-4 pb-4 border-b mb-4">
        <button onClick={() => router.back()} className="text-gray-500 hover:text-gray-700">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-3 flex-1">
          <div className="w-10 h-10 bg-brand-200 rounded-full flex items-center justify-center font-bold text-brand-700">
            {otherUser?.full_name?.[0] || 'U'}
          </div>
          <div>
            <h2 className="font-semibold">{otherUser?.full_name || 'User'}</h2>
            {room?.product && (
              <Link href={`/products/${room.product.slug}`} className="text-sm text-brand-600 hover:underline flex items-center gap-1">
                <Package className="w-3 h-3" /> {room.product.title}
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 pb-4">
        {messages.map((msg: any) => {
          const isMine = msg.sender_id === user?.id;
          return (
            <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] ${isMine ? 'order-1' : ''}`}>
                {msg.message && (
                  <div
                    className={`px-4 py-2 rounded-2xl text-sm ${
                      isMine
                        ? 'bg-brand-600 text-white rounded-br-md'
                        : 'bg-gray-200 text-gray-900 rounded-bl-md'
                    }`}
                  >
                    {msg.message}
                  </div>
                )}
                {msg.image_url && (
                  <img
                    src={msg.image_url}
                    alt="Sent image"
                    className="max-w-[200px] rounded-lg mt-1"
                    loading="lazy"
                  />
                )}
                <p className={`text-xs text-gray-400 mt-1 ${isMine ? 'text-right' : 'text-left'}`}>
                  {timeAgo(msg.created_at)}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="flex items-center gap-2 pt-4 border-t">
        <label className="cursor-pointer text-gray-500 hover:text-gray-700">
          <ImagePlus className="w-5 h-5" />
          <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
        </label>
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="input-field flex-1 py-2 text-sm"
        />
        <button
          onClick={handleSend}
          disabled={sending || !newMessage.trim()}
          className="bg-brand-600 text-white p-2 rounded-lg hover:bg-brand-700 disabled:opacity-50 transition"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}