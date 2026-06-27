import { createServerSupabaseClient } from '@/lib/supabase/server';
import { formatPrice, timeAgo } from '@/lib/utils';
import { notFound } from 'next/navigation';
import { ProductDetailClient } from './ProductDetailClient';

export default async function ProductDetailPage({ params }: { params: { slug: string } }) {
  const supabase = await createServerSupabaseClient();
  const { slug } = params;

  const { data: product } = await supabase
    .from('products')
    .select('*, seller:profiles!products_seller_id_fkey(*), category:categories(*)')
    .eq('slug', slug)
    .single();

  if (!product || product.status !== 'approved') notFound();

  // Increment views
  await supabase.rpc('increment_views', { product_id: product.id });

  const { data: sellerProducts } = await supabase
    .from('products')
    .select('*')
    .eq('seller_id', product.seller_id)
    .eq('status', 'approved')
    .neq('id', product.id)
    .limit(6);

  const { data: reviews } = await supabase
    .from('reviews')
    .select('*, reviewer:profiles!reviews_reviewer_id_fkey(*)')
    .eq('seller_id', product.seller_id)
    .order('created_at', { ascending: false })
    .limit(10);

  return (
    <ProductDetailClient
      product={product}
      sellerProducts={sellerProducts || []}
      reviews={reviews || []}
    />
  );
}