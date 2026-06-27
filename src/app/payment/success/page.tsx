'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, Package } from 'lucide-react';

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams();
  const txRef = searchParams.get('tx_ref') || '';

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />
        <h1 className="text-3xl font-bold mb-2">Payment Successful!</h1>
        <p className="text-gray-600 mb-2">
          Your payment has been processed and is now held in escrow.
        </p>
        <p className="text-sm text-gray-500 mb-2">
          Reference: {txRef}
        </p>
        <div className="bg-blue-50 p-4 rounded-lg mb-8 text-left">
          <p className="text-sm text-blue-700 font-medium mb-2">🔒 What happens next?</p>
          <ol className="text-sm text-blue-600 space-y-1 list-decimal list-inside">
            <li>The seller will deliver your product</li>
            <li>You confirm delivery when satisfied</li>
            <li>Funds are released to the seller</li>
          </ol>
        </div>
        <div className="flex gap-4 justify-center">
          <Link href="/dashboard/buyer" className="btn-primary flex items-center gap-2">
            <Package className="w-4 h-4" /> View Orders
          </Link>
          <Link href="/products" className="btn-secondary">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}