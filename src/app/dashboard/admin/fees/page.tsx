'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { formatPrice } from '@/lib/utils';
import { PlusCircle, Trash2 } from 'lucide-react';

export default function AdminFeesPage() {
  const [fees, setFees] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [newFee, setNewFee] = useState({ fee_amount: '', currency: 'USD', credits: '' });
  const [showForm, setShowForm] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    supabase
      .from('listing_fees')
      .select('*')
      .order('fee_amount', { ascending: true })
      .then(({ data }) => setFees(data || []));
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFee.fee_amount || !newFee.credits) {
      toast.error('Fill all fields');
      return;
    }
    setLoading(true);
    const { error } = await supabase.from('listing_fees').insert({
      fee_amount: parseFloat(newFee.fee_amount),
      currency: newFee.currency,
      credits: parseInt(newFee.credits),
    });
    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Fee added');
      setNewFee({ fee_amount: '', currency: 'USD', credits: '' });
      setShowForm(false);
      router.refresh();
    }
    setLoading(false);
  };

  const handleDeactivate = async (id: string) => {
    await supabase.from('listing_fees').update({ is_active: false }).eq('id', id);
    toast.success('Fee deactivated');
    router.refresh();
  };

  const handleActivate = async (id: string) => {
    await supabase.from('listing_fees').update({ is_active: true }).eq('id', id);
    toast.success('Fee activated');
    router.refresh();
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Listing Fees</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
          <PlusCircle className="w-5 h-5" /> Add Fee
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="card mb-6 space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Amount</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={newFee.fee_amount}
                onChange={(e) => setNewFee({ ...newFee, fee_amount: e.target.value })}
                className="input-field"
                placeholder="5.00"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Currency</label>
              <select
                value={newFee.currency}
                onChange={(e) => setNewFee({ ...newFee, currency: e.target.value })}
                className="input-field"
              >
                <option value="USD">USD</option>
                <option value="NGN">NGN</option>
                <option value="GHS">GHS</option>
                <option value="KES">KES</option>
                <option value="ZAR">ZAR</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Credits</label>
              <input
                type="number"
                min="1"
                value={newFee.credits}
                onChange={(e) => setNewFee({ ...newFee, credits: e.target.value })}
                className="input-field"
                placeholder="10"
              />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Adding...' : 'Add Fee Package'}
          </button>
        </form>
      )}

      <div className="space-y-3">
        {fees.map((fee: any) => (
          <div key={fee.id} className="card flex items-center justify-between">
            <div>
              <p className="font-semibold">
                {formatPrice(fee.fee_amount, fee.currency)} → {fee.credits} credits
              </p>
              <p className={`text-sm ${fee.is_active ? 'text-green-600' : 'text-red-500'}`}>
                {fee.is_active ? 'Active' : 'Inactive'}
              </p>
            </div>
            <button
              onClick={() => (fee.is_active ? handleDeactivate(fee.id) : handleActivate(fee.id))}
              className={fee.is_active ? 'btn-danger text-sm py-1.5' : 'btn-success text-sm py-1.5'}
            >
              {fee.is_active ? 'Deactivate' : 'Activate'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}