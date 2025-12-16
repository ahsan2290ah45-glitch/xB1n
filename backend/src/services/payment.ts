import Stripe from 'stripe';
import { v4 as uuidv4 } from 'uuid';
import { prisma } from '../utils/prisma';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_mock', {
  apiVersion: '2023-10-16',
});

// Mock payment processor for development/testing
export class MockPaymentService {
  static async processPayment(
    amount: number,
    currency: string,
    userId: string,
    description: string
  ) {
    // Simulate payment processing delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simulate random payment success/failure (90% success rate)
    const isSuccess = Math.random() > 0.1;
    
    if (!isSuccess) {
      throw new Error('Payment failed - insufficient funds');
    }
    
    return {
      id: `pi_mock_${uuidv4()}`,
      amount: amount * 100, // Convert to cents
      currency,
      status: 'succeeded' as const,
      description
    };
  }
}

export class PaymentService {
  static async createPaymentIntent(
    amount: number,
    currency: string,
    userId: string,
    description: string
  ) {
    try {
      if (process.env.STRIPE_SECRET_KEY?.startsWith('sk_test_') || 
          process.env.NODE_ENV === 'development') {
        // Use mock payment service in development
        return await MockPaymentService.processPayment(amount, currency, userId, description);
      }

      // Use real Stripe in production
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency,
        description,
        metadata: {
          userId,
          type: 'premium_subscription'
        }
      });

      return paymentIntent;
    } catch (error) {
      console.error('Payment intent creation error:', error);
      throw new Error('Failed to create payment intent');
    }
  }

  static async confirmPayment(paymentIntentId: string) {
    try {
      if (paymentIntentId.startsWith('pi_mock_')) {
        // Mock payment is already confirmed
        return { status: 'succeeded' };
      }

      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      return paymentIntent;
    } catch (error) {
      console.error('Payment confirmation error:', error);
      throw new Error('Failed to confirm payment');
    }
  }

  static async upgradeUserToPremium(userId: string, transactionId: string) {
    try {
      const transaction = await prisma.transaction.findUnique({
        where: { id: transactionId },
        include: { user: true }
      });

      if (!transaction) {
        throw new Error('Transaction not found');
      }

      if (transaction.status !== 'COMPLETED') {
        throw new Error('Transaction not completed');
      }

      // Update user tier to premium
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { tier: 'PREMIUM' }
      });

      return updatedUser;
    } catch (error) {
      console.error('User upgrade error:', error);
      throw error;
    }
  }

  static async createTransaction(
    userId: string,
    amount: number,
    currency: string,
    stripeId?: string
  ) {
    try {
      const transaction = await prisma.transaction.create({
        data: {
          amount,
          currency,
          stripeId,
          status: 'PENDING',
          userId
        }
      });

      return transaction;
    } catch (error) {
      console.error('Transaction creation error:', error);
      throw error;
    }
  }

  static async updateTransactionStatus(
    transactionId: string,
    status: 'COMPLETED' | 'FAILED',
    stripeId?: string
  ) {
    try {
      const transaction = await prisma.transaction.update({
        where: { id: transactionId },
        data: {
          status,
          ...(stripeId && { stripeId })
        }
      });

      return transaction;
    } catch (error) {
      console.error('Transaction update error:', error);
      throw error;
    }
  }

  static async getUserTransactions(userId: string) {
    try {
      const transactions = await prisma.transaction.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      });

      return transactions;
    } catch (error) {
      console.error('Get transactions error:', error);
      throw error;
    }
  }
}
