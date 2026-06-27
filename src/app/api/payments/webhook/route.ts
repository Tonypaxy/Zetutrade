import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { verifyWebhookSignature } from '@/lib/flutterwave';

// Webhook doesn't use cookies — uses service client directly
export async function POST(request: NextRequest) {
  try {
    const signature = request.headers.get('verif-hash') || '';
    const payload = await request.text();

    // Verify webhook signature
    if (!verifyWebhookSignature(signature, payload)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const event = JSON.parse(payload);
    const supabase = createServiceClient();

    if (event.event === 'charge.completed' && event.data.status === 'successful') {
      const { tx_ref, meta } = event.data;

      // Idempotency check
      const { data: existingTx } = await supabase
        .from('transactions')
        .select('id, status')
        .eq('flutterwave_tx_ref', tx_ref)
        .single();

      if (existingTx?.status === 'held') {
        return NextResponse.json({ message: 'Already processed' });
      }

      // Update transaction to held (escrow)
      await supabase
        .from('transactions')
        .update({
          status: 'held',
          auto_release_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        })
        .eq('flutterwave_tx_ref', tx_ref);

      // Update seller pending balance
      if (meta?.seller_id) {
        const { data: wallet } = await supabase
          .from('wallets')
          .select('*')
          .eq('user_id', meta.seller_id)
          .single();

        if (wallet) {
          await supabase
            .from('wallets')
            .update({
              pending_balance: wallet.pending_balance + event.data.amount,
            })
            .eq('user_id', meta.seller_id);
        } else {
          await supabase.from('wallets').insert({
            user_id: meta.seller_id,
            pending_balance: event.data.amount,
            available_balance: 0,
            total_earned: 0,
          });
        }
      }
    }

    return NextResponse.json({ message: 'Webhook processed' });
  } catch (error: any) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}