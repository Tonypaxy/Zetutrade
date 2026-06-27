'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { CheckCircle, XCircle } from 'lucide-react';

export function AdminProductActions({ productId }: { productId: string }) {
  const [loading, setLoading] = useState(false);
  const [reason, setReason] = useState('');
  const [showReject, setShowReject] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleApprove = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      await supabase
        .from('products')
        .update({
          status: 'approved',
          approved_by: user?.id,
          approved_at: new Date().toISOString(),
        })
        .eq('id', productId);

      toast.success('Product approved!');
      router.refresh();
    } catch (error: any) {
      toast.error(error.message);
    }
    setLoading(false);
  };

  const handleReject = async () => {
    if (!reason.trim()) {
      toast.error('Provide a reason');
      return;
    }
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      await supabase
        .from('products')
        .update({
          status: 'rejected',
          rejection_reason: reason,
          approved_by: user?.id,
          approved_at: new Date().toISOString(),
        })
        .eq('id', productId);

      toast.success('Product rejected');
      router.refresh();
    } catch (error: any) {
      toast.error(error.message);
    }
    setLoading(false);
    setShowReject(false);
  };

  return (
    <div className="flex flex-col gap-2 min-w-[130px]">
      {!showReject ? (
        <>
          <button
            onClick={handleApprove}
            disabled={loading}
            className="btn-success flex items-center justify-center gap-1 text-sm py-2"
          >
            <CheckCircle className="w-4 h-4" /> Approve
          </button>
          <button
            onClick={() => setShowReject(true)}
            disabled={loading}
            className="btn-danger flex items-center justify-center gap-1 text-sm py-2"
          >
            <XCircle className="w-4 h-4" /> Reject
          </button>
        </>
      ) : (
        <div className="space-y-2">
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Rejection reason..."
            className="input-field text-sm min-h-[60px]"
          />
          <div className="flex gap-2">
            <button onClick={handleReject} disabled={loading} className="btn-danger text-sm flex-1 py-1.5">
              Confirm
            </button>
            <button onClick={() => setShowReject(false)} className="btn-secondary text-sm py-1.5">
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}