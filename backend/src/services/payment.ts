import { dbRun, dbQuery } from './database';
import { TransactionCreate } from '../models/Transaction';

const MOCK_PAYMENT_INTENT_ID = 'pi_mock_' + Date.now();

export interface PaymentIntent {
  id: string;
  amount: number;
  currency: string;
  status: string;
}

export interface MockPaymentIntent extends PaymentIntent {
  client_secret: string;
}

export const createPaymentIntent = async (
  amountCents: number,
  currency: string = 'usd'
): Promise<MockPaymentIntent> => {
  // Mock payment intent - in real implementation this would use Stripe
  const paymentIntent: MockPaymentIntent = {
    id: MOCK_PAYMENT_INTENT_ID,
    amount: amountCents,
    currency,
    status: 'requires_payment_method',
    client_secret: MOCK_PAYMENT_INTENT_ID + '_secret_' + Math.random().toString(36).substr(2, 9)
  };

  return paymentIntent;
};

export const confirmPayment = async (
  paymentIntentId: string,
  userId: number,
  paymentMethod: string = 'card'
): Promise<{ success: boolean; transaction?: any }> => {
  if (!paymentIntentId.startsWith('pi_mock_')) {
    return { success: false };
  }

  try {
    // Create transaction record
    const transactionData: TransactionCreate = {
      user_id: userId,
      amount_cents: 999, // $9.99 for premium
      currency: 'USD',
      status: 'completed',
      payment_method: paymentMethod,
      stripe_payment_intent_id: paymentIntentId
    };

    const result = await dbRun(
      'INSERT INTO transactions (user_id, amount_cents, currency, status, payment_method, stripe_payment_intent_id) VALUES (?, ?, ?, ?, ?, ?)',
      [
        transactionData.user_id,
        transactionData.amount_cents,
        transactionData.currency,
        transactionData.status,
        transactionData.payment_method,
        transactionData.stripe_payment_intent_id
      ]
    );

    return { 
      success: true, 
      transaction: {
        id: result.id,
        ...transactionData
      }
    };
  } catch (error) {
    console.error('Payment confirmation error:', error);
    return { success: false };
  }
};
