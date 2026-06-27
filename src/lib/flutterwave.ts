import { createHmac } from 'crypto';

const FLW_SECRET = process.env.FLUTTERWAVE_SECRET_KEY!;
const FLW_BASE = 'https://api.flutterwave.com/v3';

export async function initializePayment(payload: {
  tx_ref: string;
  amount: number;
  currency: string;
  redirect_url: string;
  customer: { email: string; name: string; phonenumber?: string };
  meta?: any;
  customizations?: { title: string; description: string; logo: string };
}) {
  const response = await fetch(`${FLW_BASE}/payments`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${FLW_SECRET}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Payment initialization failed');
  }

  return response.json();
}

export async function verifyPayment(txRef: string) {
  const response = await fetch(
    `${FLW_BASE}/transactions/verify_by_reference?tx_ref=${txRef}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${FLW_SECRET}`,
      },
    }
  );

  if (!response.ok) throw new Error('Verification failed');
  return response.json();
}

export function verifyWebhookSignature(signature: string, payload: string): boolean {
  const secret = process.env.FLUTTERWAVE_WEBHOOK_HASH!;
  const hash = createHmac('sha256', secret).update(payload).digest('hex');
  return hash === signature;
}

export async function createTransfer(payload: {
  account_bank: string;
  account_number: string;
  amount: number;
  currency: string;
  narration: string;
  reference: string;
}) {
  const response = await fetch(`${FLW_BASE}/transfers`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${FLW_SECRET}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) throw new Error('Transfer failed');
  return response.json();
}

export async function getBanks(country: string = 'NG') {
  const response = await fetch(`${FLW_BASE}/banks/${country}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${FLW_SECRET}`,
    },
  });

  if (!response.ok) throw new Error('Failed to fetch banks');
  return response.json();
}

export async function verifyBankAccount(payload: {
  account_number: string;
  account_bank: string;
}) {
  const response = await fetch(`${FLW_BASE}/accounts/resolve`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${FLW_SECRET}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) throw new Error('Account verification failed');
  return response.json();
}