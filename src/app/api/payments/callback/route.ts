import { NextRequest, NextResponse } from 'next/server';
import { verifyPayment } from '@/lib/flutterwave';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const txRef = searchParams.get('tx_ref');
  const transactionId = searchParams.get('transaction_id');
  const status = searchParams.get('status');

  if (status === 'successful' || status === 'completed') {
    return NextResponse.redirect(
      new URL(`/payment/success?tx_ref=${txRef}`, process.env.NEXT_PUBLIC_APP_URL)
    );
  }

  if (status === 'cancelled') {
    return NextResponse.redirect(
      new URL(`/payment/cancelled?tx_ref=${txRef}`, process.env.NEXT_PUBLIC_APP_URL)
    );
  }

  // Verify if status is unclear
  try {
    const verification = await verifyPayment(txRef!);
    if (verification.data.status === 'successful') {
      return NextResponse.redirect(
        new URL(`/payment/success?tx_ref=${txRef}`, process.env.NEXT_PUBLIC_APP_URL)
      );
    }
  } catch (error) {
    console.error('Verification error:', error);
  }

  return NextResponse.redirect(
    new URL(`/payment/failed?tx_ref=${txRef}`, process.env.NEXT_PUBLIC_APP_URL)
  );
}