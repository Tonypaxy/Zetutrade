import { createServerSupabaseClient } from '@/lib/supabase/server';
import { ProductCard } from '@/components/products/ProductCard';
import { Search, SlidersHorizontal } from 'lucide-react';

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: { search?: string; category?: string; min?: string; max?: string; currency?: string };
}) {
  const supabase = await createServerSupabaseClient();
  const { search, category, min, max, currency } = searchParams;

  let query = supabase
    .from('products')
    .select('*, seller:profiles!products_seller_id_fkey(*), category:categories(*)')
    .eq('status', 'approved');

  if (search) {
    query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
  }
  if (category) {
    const { data: catData } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', category)
      .single();
    if (catData) query = query.eq('category_id', catData.id);
  }
  if (min) query = query.gte('price', parseFloat(min));
  if (max) query = query.lte('price', parseFloat(max));
  if (currency) query = query.eq('currency', currency);

  query = query.order('created_at', { ascending: false }).limit(40);

  const { data: products } = await query;
  const { data: categories } = await supabase.from('categories').select('*').eq('is_active', true).order('name');

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">
          {search ? `Results for "${search}"` : 'All Products'}
        </h1>
        <p className="text-gray-600">
          {products?.length || 0} products found
        </p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Filters */}
        <aside className="hidden lg:block w-64 shrink-0">
          <div className="card sticky top-24">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4" /> Filters
            </h3>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium block mb-1">Category</label>
                <div className="space-y-1 max-h-48 overflow-y-auto">
                  <a
                    href={`/products${search ? `?search=${search}` : ''}`}
                    className={`block text-sm px-2 py-1 rounded hover:bg-gray-100 ${!category ? 'bg-brand-50 text-brand-700 font-medium' : ''}`}
                  >
                    All Categories
                  </a>
                  {categories?.map((cat: any) => (
                    <a
                      key={cat.id}
                      href={`/products?category=${cat.slug}${search ? `&search=${search}` : ''}`}
                      className={`block text-sm px-2 py-1 rounded hover:bg-gray-100 ${category === cat.slug ? 'bg-brand-50 text-brand-700 font-medium' : ''}`}
                    >
                      {cat.name}
                    </a>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium block mb-1">Price Range</label>
                <form className="space-y-2" method="get">
                  {search && <input type="hidden" name="search" value={search} />}
                  {category && <input type="hidden" name="category" value={category} />}
                  <input
                    type="number"
                    name="min"
                    placeholder="Min"
                    defaultValue={min}
                    className="input-field text-sm py-1.5"
                  />
                  <input
                    type="number"
                    name="max"
                    placeholder="Max"
                    defaultValue={max}
                    className="input-field text-sm py-1.5"
                  />
                  <button type="submit" className="btn-primary w-full text-sm py-1.5">
                    Apply
                  </button>
                </form>
              </div>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          {products && products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((product: any) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No products found</h3>
              <p className="text-gray-500">
                {search
                  ? `No results for "${search}". Try different keywords.`
                  : 'No products available yet.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}