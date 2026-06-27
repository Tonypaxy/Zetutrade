'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatPrice, timeAgo } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';
import { createClient } from '@/lib/supabase/client';
import { ProductCard } from '@/components/products/ProductCard';
import toast from 'react-hot-toast';
import {
  ShieldCheck,
  Star,
  Eye,
  MessageCircle,
  Heart,
  Share2,
  MapPin,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface ProductDetailClientProps {
  product: any;
  sellerProducts: any[];
  reviews: any[];
}

export function ProductDetailClient({ product, sellerProducts, reviews }: ProductDetailClientProps) {
  const { user } = useAuthStore();
  const router = useRouter();
  const supabase = createClient();
  const [currentImage, setCurrentImage] = useState(0);
  const [loading, setLoading] = useState(false);

  const images = product.images || [];
  const seller = product.seller || {};

  const nextImage = () => setCurrentImage((prev) => (prev + 1) % images.length);
  const prevImage = () => setCurrentImage((prev) => (prev - 1 + images.length) % images.length);

  const handleChat = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    const { data: existingRoom } = await supabase
      .from('chat_rooms')
      .select('id')
      .eq('product_id', product.id)
      .eq('buyer_id', user.id)
      .eq('seller_id', product.seller_id)
      .single();

    if (existingRoom) {
      router.push(`/chat/${existingRoom.id}`);
    } else {
      const { data: newRoom } = await supabase
        .from('chat_rooms')
        .insert({
          product_id: product.id,
          buyer_id: user.id,
          seller_id: product.seller_id,
        })
        .select('id')
        .single();

      if (newRoom) router.push(`/chat/${newRoom.id}`);
    }
  };

  const handleBuy = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    setLoading(true);

    try {
      const txRef = `ZT-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const response = await fetch('/api/payments/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tx_ref: txRef,
          amount: product.price,
          currency: product.currency,
          product_id: product.id,
          seller_id: product.seller_id,
        }),
      });

      const data = await response.json();
      if (data.status === 'success') {
        window.location.href = data.data.link;
      } else {
        toast.error(data.message || 'Payment failed');
      }
    } catch (error) {
      toast.error('Something went wrong');
    }
    setLoading(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-6">
        <a href="/" className="hover:text-brand-600">Home</a>
        <span className="mx-2">/</span>
        <a href="/products" className="hover:text-brand-600">Products</a>
        <span className="mx-2">/</span>
        <span className="text-gray-900">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Images */}
        <div>
          <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden relative mb-4">
            {images.length > 0 ? (
              <img
                src={images[currentImage]}
                alt={product.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                No Image
              </div>
            )}
            {images.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/80 rounded-full p-2 hover:bg-white"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/80 rounded-full p-2 hover:bg-white"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((img: string, i: number) => (
                <button
                  key={i}
                  onClick={() => setCurrentImage(i)}
                  className={`w-20 h-20 rounded-lg overflow-hidden border-2 shrink-0 ${
                    i === currentImage ? 'border-brand-600' : 'border-transparent'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div>
          <h1 className="text-2xl font-bold mb-2">{product.title}</h1>

          <p className="text-3xl font-bold text-brand-700 mb-4">
            {formatPrice(product.price, product.currency)}
          </p>

          <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
            <span className="flex items-center gap-1">
              <Eye className="w-4 h-4" /> {product.views} views
            </span>
            <span>{timeAgo(product.created_at)}</span>
          </div>

          {/* Seller Info */}
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg mb-6">
            <div className="w-12 h-12 bg-brand-200 rounded-full flex items-center justify-center font-bold text-brand-700 text-lg">
              {seller.full_name?.[0] || 'S'}
            </div>
            <div>
              <p className="font-semibold flex items-center gap-2">
                {seller.full_name}
                {seller.verified_badge && (
                  <span className="badge-green flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Verified
                  </span>
                )}
              </p>
              <p className="text-sm text-gray-500">Response rate: {seller.response_rate || 0}%</p>
            </div>
          </div>

          {/* Description */}
          <div className="mb-6">
            <h3 className="font-semibold mb-2">Description</h3>
            <p className="text-gray-700 whitespace-pre-line">{product.description}</p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mb-6">
            <button
              onClick={handleBuy}
              disabled={loading}
              className="btn-primary flex-1 text-lg"
            >
              {loading ? 'Processing...' : 'Buy Now (Escrow)'}
            </button>
            <button
              onClick={handleChat}
              className="btn-secondary flex items-center gap-2"
            >
              <MessageCircle className="w-5 h-5" /> Chat Seller
            </button>
          </div>

          <div className="text-sm text-gray-500 bg-blue-50 p-4 rounded-lg">
            <p className="font-semibold text-blue-700 mb-1">🔒 Escrow Protection</p>
            <p>Your payment is held securely until you confirm delivery. Seller only gets paid when you're satisfied.</p>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      {reviews.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold mb-6">Reviews ({reviews.length})</h2>
          <div className="space-y-4">
            {reviews.map((review: any) => (
              <div key={review.id} className="card">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center font-bold text-sm">
                    {review.reviewer?.full_name?.[0] || 'U'}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{review.reviewer?.full_name}</p>
                    <div className="flex text-yellow-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3 h-3 ${i < review.rating ? 'fill-current' : ''}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-gray-700 text-sm">{review.comment}</p>
                <p className="text-xs text-gray-400 mt-2">{timeAgo(review.created_at)}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* More from this seller */}
      {sellerProducts.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold mb-6">More from {seller.full_name}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {sellerProducts.map((p: any) => (
              <ProductCard key={p.id} product={{ ...p, seller, category: product.category }} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}