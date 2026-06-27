import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { initializePayment } from '@/lib/flutterwave';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();

    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { tx_ref, amount, currency, product_id, seller_id } = body;

    if (!tx_ref || !amount || !currency || !product_id || !seller_id) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Get buyer profile
    const { data: buyer } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single();

    if (!buyer) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 400 });
    }

    const paymentPayload = {
      tx_ref,
      amount,
      currency,
      redirect_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/payments/callback`,
      customer: {
        email: buyer.email,
        name: buyer.full_name,
        phonenumber: buyer.phone,
      },
      meta: {
        product_id,
        seller_id,
        buyer_id: session.user.id,
      },
      customizations: {
        title: 'ZetuTrade Escrow Payment',
        description: 'Secure escrow payment for your purchase',
        logo: `${process.env.NEXT_PUBLIC_APP_URL}/logo.png`,
      },
    };

    const response = await initializePayment(paymentPayload);

    // Create transaction record
    await supabase.from('transactions').insert({
      buyer_id: session.user.id,
      seller_id,
      product_id,
      amount,
      currency,
      flutterwave_tx_ref: tx_ref,
      status: 'pending',
    });

    // Create wallet if doesn't exist
    await supabase.from('wallets').upsert(
      { user_id: seller_id, pending_balance: 0, available_balance: 0, total_earned: 0 },
      { onConflict: 'user_id' }
    );

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Payment initialization error:', error);
    return NextResponse.json(
      { error: error.message || 'Payment initialization failed' },
      { status: 500 }
    );
  }
}