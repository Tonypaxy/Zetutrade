'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { createClient } from '@/lib/supabase/client';
import { uploadToCloudinary } from '@/lib/cloudinary';
import { slugify, formatPrice } from '@/lib/utils';
import toast from 'react-hot-toast';
import { PlusCircle, X, Upload } from 'lucide-react';

export default function CreateProductPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const supabase = createClient();

  const [categories, setCategories] = useState<any[]>([]);
  const [credits, setCredits] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    currency: 'USD',
    category_id: '',
  });

  useEffect(() => {
    if (!user) return;

    supabase.from('categories').select('*').eq('is_active', true).order('name')
      .then(({ data }) => setCategories(data || []));

    supabase.from('seller_credits').select('*').eq('user_id', user.id).single()
      .then(({ data }) => setCredits(data));
  }, [user]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length + imageFiles.length > 10) {
      toast.error('Maximum 10 images');
      return;
    }
    setImageFiles((prev) => [...prev, ...files]);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreviews((prev) => [...prev, reader.result as string]);
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!credits || credits.credits_available < 1) {
      toast.error('Insufficient credits. Buy more credits to list products.');
      router.push('/dashboard/seller/credits');
      return;
    }

    if (!form.title || !form.description || !form.price || !form.category_id) {
      toast.error('Please fill all required fields');
      return;
    }

    if (imageFiles.length === 0) {
      toast.error('At least one image is required');
      return;
    }

    setLoading(true);
    try {
      // Upload images
      const imageUrls: string[] = [];
      for (const file of imageFiles) {
        const url = await uploadToCloudinary(file, `products/${form.category_id}`);
        imageUrls.push(url);
      }

      const slug = slugify(form.title) + '-' + Date.now().toString(36);

      const { error } = await supabase.from('products').insert({
        seller_id: user!.id,
        category_id: form.category_id,
        title: form.title,
        slug,
        description: form.description,
        price: parseFloat(form.price),
        currency: form.currency,
        images: imageUrls,
        status: 'pending_approval',
      });

      if (error) throw error;

      // Deduct credit
      await supabase
        .from('seller_credits')
        .update({
          credits_available: credits.credits_available - 1,
          credits_used: credits.credits_used + 1,
        })
        .eq('user_id', user!.id);

      toast.success('Product submitted for approval!');
      router.push('/dashboard/seller/products');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create product');
    }
    setLoading(false);
  };

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Create Product</h1>

      {credits && credits.credits_available === 0 && (
        <div className="card mb-6 bg-red-50 border-red-300">
          <p className="text-red-700 font-semibold">
            You have 0 credits. Buy credits to list products.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card">
          <h2 className="font-semibold text-lg mb-4">Product Images</h2>
          <div className="grid grid-cols-4 gap-3 mb-3">
            {imagePreviews.map((preview, i) => (
              <div key={i} className="aspect-square rounded-lg overflow-hidden relative">
                <img src={preview} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            {imageFiles.length < 10 && (
              <label className="aspect-square rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-brand-500 transition">
                <Upload className="w-6 h-6 text-gray-400" />
                <span className="text-xs text-gray-400 mt-1">Add</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  multiple
                />
              </label>
            )}
          </div>
          <p className="text-xs text-gray-400">{imageFiles.length}/10 images</p>
        </div>

        <div className="card space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input-field"
              placeholder="iPhone 15 Pro Max 256GB"
              maxLength={100}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Category <span className="text-red-500">*</span></label>
            <select
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
              className="input-field"
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Price <span className="text-red-500">*</span></label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="input-field"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Currency</label>
              <select
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                className="input-field"
              >
                <option value="USD">USD ($)</option>
                <option value="NGN">NGN (₦)</option>
                <option value="GHS">GHS (GH₵)</option>
                <option value="KES">KES (KSh)</option>
                <option value="ZAR">ZAR (R)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Description <span className="text-red-500">*</span></label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field min-h-[150px]"
              placeholder="Describe your product in detail..."
              maxLength={5000}
            />
            <p className="text-xs text-gray-400 mt-1">{form.description.length}/5000</p>
          </div>
        </div>

        <div className="card">
          <p className="text-sm text-gray-600 mb-2">
            <strong>Credits available:</strong> {credits?.credits_available || 0}
          </p>
          <p className="text-sm text-gray-600 mb-4">
            Submitting this product will use <strong>1 credit</strong>.
          </p>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Submitting...' : 'Submit for Review'}
          </button>
        </div>
      </form>
    </div>
  );
}