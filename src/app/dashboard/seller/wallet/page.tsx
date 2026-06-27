'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { createClient } from '@/lib/supabase/client';
import { formatPrice } from '@/lib/utils';
import toast from 'react-hot-toast';
import { Wallet, DollarSign, Clock, ArrowUpCircle } from 'lucide-react';

export default function SellerWalletPage() {
  const { user } = useAuthStore();
  const [wallet, setWallet] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [withdrawing, setWithdrawing] = useState(false);
  const [bankDetails, setBankDetails] = useState({ bank_code: '', account_number: '', account_name: '' });
  const supabase = createClient();

  useEffect(() => {
    if (!user) return;

    supabase.from('wallets').select('*').eq('user_id', user.id).single()
      .then(({ data }) => setWallet(data));

    supabase.from('transactions')
      .select('*, product:products(title)')
      .eq('seller_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20)
      .then(({ data }) => setTransactions(data || []));
  }, [user]);

  const handleWithdraw = async () => {
    if (!bankDetails.account_number || !bankDetails.bank_code) {
      toast.error('Please fill bank details');
      return;
    }
    if (!wallet || wallet.available_balance <= 0) {
      toast.error('Insufficient available balance');
      return;
    }
    setWithdrawing(true);

    try {
      const response = await fetch('/api/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: wallet.available_balance,
          currency: 'USD',
          account_bank: bankDetails.bank_code,
          account_number: bankDetails.account_number,
          account_name: bankDetails.account_name,
        }),
      });

      const data = await response.json();
      if (data.status === 'success') {
        toast.success('Withdrawal initiated!');
        setWallet((prev: any) => ({ ...prev, available_balance: 0 }));
      } else {
        toast.error(data.message || 'Withdrawal failed');
      }
    } catch (error: any) {
      toast.error(error.message);
    }
    setWithdrawing(false);
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Wallet</h1>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="card">
          <DollarSign className="w-8 h-8 text-green-600 mb-2" />
          <p className="text-2xl font-bold">{formatPrice(wallet?.available_balance || 0)}</p>
          <p className="text-sm text-gray-600">Available (Withdrawable)</p>
        </div>
        <div className="card">
          <Clock className="w-8 h-8 text-yellow-600 mb-2" />
          <p className="text-2xl font-bold">{formatPrice(wallet?.pending_balance || 0)}</p>
          <p className="text-sm text-gray-600">Pending (Escrow)</p>
        </div>
        <div className="card">
          <Wallet className="w-8 h-8 text-brand-600 mb-2" />
          <p className="text-2xl font-bold">{formatPrice(wallet?.total_earned || 0)}</p>
          <p className="text-sm text-gray-600">Total Earned</p>
        </div>
      </div>

      {/* Withdrawal */}
      <div className="card mb-8">
        <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
          <ArrowUpCircle className="w-5 h-5" /> Withdraw Funds
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Bank Code (e.g., 044)"
            value={bankDetails.bank_code}
            onChange={(e) => setBankDetails({ ...bankDetails, bank_code: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Account Number"
            value={bankDetails.account_number}
            onChange={(e) => setBankDetails({ ...bankDetails, account_number: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Account Name"
            value={bankDetails.account_name}
            onChange={(e) => setBankDetails({ ...bankDetails, account_name: e.target.value })}
            className="input-field"
          />
        </div>
        <button
          onClick={handleWithdraw}
          disabled={withdrawing || wallet?.available_balance <= 0}
          className="btn-primary mt-4 w-full"
        >
          {withdrawing ? 'Processing...' : `Withdraw ${formatPrice(wallet?.available_balance || 0)}`}
        </button>
      </div>

      {/* Transaction History */}
      <div className="card">
        <h2 className="font-semibold text-lg mb-4">Transaction History</h2>
        {transactions.length === 0 ? (
          <p className="text-gray-500 text-sm">No transactions yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-2 font-medium">Product</th>
                  <th className="pb-2 font-medium">Amount</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx: any) => (
                  <tr key={tx.id} className="border-b">
                    <td className="py-2 max-w-[200px] truncate">{tx.product?.title || 'N/A'}</td>
                    <td className="py-2">{formatPrice(tx.amount, tx.currency)}</td>
                    <td className="py-2">
                      <span className={`badge ${
                        tx.status === 'released' ? 'badge-green' :
                        tx.status === 'held' ? 'badge-yellow' :
                        tx.status === 'refunded' ? 'badge-red' : 'badge-blue'
                      }`}>
                        {tx.status}
                      </span>
                    </td>
                    <td className="py-2 text-gray-500">{new Date(tx.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}