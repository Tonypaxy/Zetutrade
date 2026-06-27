import Link from 'next/link';
import { formatPrice } from '@/lib/utils';
import { Eye, MapPin, Heart } from 'lucide-react';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product & { seller?: any; category?: any };
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="card hover:shadow-lg transition group block"
    >
      {/* Image */}
      <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-4 relative">
        {product.images?.[0] ? (
          <img
            src={product.images[0]}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            No Image
          </div>
        )}
        {product.is_featured && (
          <span className="absolute top-2 left-2 bg-yellow-500 text-white text-xs px-2 py-0.5 rounded-full font-medium">
            Featured
          </span>
        )}
      </div>

      {/* Title */}
      <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2 group-hover:text-brand-600 transition text-sm">
        {product.title}
      </h3>

      {/* Price */}
      <p className="text-xl font-bold text-brand-700 mb-2">
        {formatPrice(product.price, product.currency)}
      </p>

      {/* Meta */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <MapPin className="w-3 h-3" />
          {product.seller?.full_name || 'Seller'}
        </span>
        <span className="flex items-center gap-1">
          <Eye className="w-3 h-3" />
          {product.views || 0}
        </span>
      </div>

      {/* Verified Badge */}
      {product.seller?.verified_badge && (
        <span className="inline-block mt-2 bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full font-medium">
          ✓ Verified Seller
        </span>
      )}
    </Link>
  );
}