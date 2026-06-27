import Link from 'next/link';
import { XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PaymentCancelledPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <XCircle className="w-20 h-20 text-red-500 mx-auto mb-6" />
        <h1 className="text-3xl font-bold mb-2">Payment Cancelled</h1>
        <p className="text-gray-600 mb-8">
          Your payment was not completed. No charges were made.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/products" className="btn-primary">
            Browse Products
          </Link>
          <Link href="/" className="btn-secondary">
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}