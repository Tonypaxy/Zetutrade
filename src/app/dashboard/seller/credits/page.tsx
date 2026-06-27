'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { createClient } from '@/lib/supabase/client';
import { formatPrice } from '@/lib/utils';
import toast from 'react-hot-toast';
import { CreditCard, Check } from 'lucide-react';

export default function SellerCreditsPage() {
  const { user } = useAuthStore();
  const [fees, setFees] = useState<any[]>([]);
  const [credits, setCredits] = useState<any>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    supabase.from('listing_fees').select('*').eq('is_active', true).order('fee_amount', { ascending: true })
      .then(({ data }) => setFees(data || []));

    if (user) {
      supabase.from('seller_credits').select('*').eq('user_id', user.id).single()
        .then(({ data }) => setCredits(data));
    }
  }, [user]);

  const handlePurchase = async (fee: any) => {
    if (!user) return;
    setLoading(fee.id);

    try {
      const txRef = `CRD-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

      // Create credit purchase record
      await supabase.from('credit_purchases').insert({
        user_id: user.id,
        fee_id: fee.id,
        amount: fee.fee_amount,
        currency: fee.currency,
        credits: fee.credits,
        flutterwave_ref: txRef,
        payment_status: 'pending',
      });

      // Initialize Flutterwave payment
      const response = await fetch('/api/payments/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tx_ref: txRef,
          amount: fee.fee_amount,
          currency: fee.currency,
          product_id: null,
          seller_id: user.id,
          is_credit_purchase: true,
        }),
      });

      const data = await response.json();
      if (data.status === 'success') {
        window.location.href = data.data.link;
      } else {
        toast.error(data.message || 'Payment failed');
      }
    } catch (error: any) {
      toast.error(error.message);
    }
    setLoading(null);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">Buy Listing Credits</h1>
      <p className="text-gray-600 mb-8">
        You have <strong className="text-brand-700">{credits?.credits_available || 0} credits</strong> available.
        1 credit = 1 product listing.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {fees.map((fee: any) => (
          <div key={fee.id} className="card text-center relative">
            <CreditCard className="w-8 h-8 text-brand-600 mx-auto mb-3" />
            <p className="text-2xl font-bold text-brand-700 mb-1">
              {fee.credits}
            </p>
            <p className="text-sm text-gray-600 mb-1">Credits</p>
            <p className="text-xl font-bold mb-4">
              {formatPrice(fee.fee_amount, fee.currency)}
            </p>
            <button
              onClick={() => handlePurchase(fee)}
              disabled={loading === fee.id}
              className="btn-primary w-full text-sm"
            >
              {loading === fee.id ? 'Processing...' : 'Buy Now'}
            </button>
            {fee.credits >= 10 && (
              <span className="absolute top-2 right-2 bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full font-medium">
                Best Value
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Purchase History */}
      <div className="mt-8 card">
        <h3 className="font-semibold mb-4">Purchase History</h3>
        <PurchaseHistory />
      </div>
    </div>
  );
}

function PurchaseHistory() {
  const { useState, useEffect } = require('react');
  const { createClient } = require('@/lib/supabase/client');
  const { useAuthStore } = require('@/store/auth-store');
  const [purchases, setPurchases] = useState<any[]>([]);
  const supabase = createClient();
  const { user } = useAuthStore();

  useEffect(() => {
    if (!user) return;
    supabase
      .from('credit_purchases')
      .select('*, fee:listing_fees(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20)
      .then(({ data }: any) => setPurchases(data || []));
  }, [user]);

  if (purchases.length === 0) {
    return <p className="text-sm text-gray-500">No purchases yet.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left">
            <th className="pb-2 font-medium">Credits</th>
            <th className="pb-2 font-medium">Amount</th>
            <th className="pb-2 font-medium">Status</th>
            <th className="pb-2 font-medium">Date</th>
          </tr>
        </thead>
        <tbody>
          {purchases.map((p: any) => (
            <tr key={p.id} className="border-b">
              <td className="py-2">{p.credits}</td>
              <td className="py-2">{formatPrice(p.amount, p.currency)}</td>
              <td className="py-2">
                <span className={`badge ${p.payment_status === 'completed' ? 'badge-green' : 'badge-yellow'}`}>
                  {p.payment_status}
                </span>
              </td>
              <td className="py-2 text-gray-500">{new Date(p.created_at).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}