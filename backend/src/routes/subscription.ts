import express from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../utils/prisma';
import { AuthRequest, authenticateToken } from '../middleware/auth';
import { PaymentService } from '../services/payment';

const router = express.Router();

// Get available premium tiers
router.get('/tiers', async (req, res) => {
  try {
    const tiers = await prisma.premiumTier.findMany({
      where: { isActive: true },
      orderBy: { price: 'asc' }
    });

    res.json({ tiers });
  } catch (error) {
    console.error('Get tiers error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user subscription status
router.get('/status', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        tier: true,
        createdAt: true,
        transactions: {
          where: { status: 'COMPLETED' },
          orderBy: { createdAt: 'desc' },
          take: 5
        }
      }
    });

    const isPremium = user?.tier === 'PREMIUM';
    const hasActiveSubscription = user?.transactions && user.transactions.length > 0;

    res.json({
      tier: user?.tier || 'FREE',
      isPremium,
      hasActiveSubscription,
      recentTransactions: user?.transactions || []
    });
  } catch (error) {
    console.error('Get subscription status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create payment intent for premium upgrade
router.post('/upgrade', authenticateToken, [
  body('tierId').isUUID(),
  body('paymentMethodId').optional().isString()
], async (req: AuthRequest, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Check if user is already premium
    if (req.user!.tier === 'PREMIUM') {
      return res.status(400).json({ error: 'User is already a premium member' });
    }

    const { tierId } = req.body;

    // Get premium tier
    const tier = await prisma.premiumTier.findUnique({
      where: { id: tierId }
    });

    if (!tier || !tier.isActive) {
      return res.status(404).json({ error: 'Premium tier not found' });
    }

    // Create transaction record
    const transaction = await PaymentService.createTransaction(
      req.user!.id,
      tier.price,
      tier.currency
    );

    // Create payment intent
    const paymentIntent = await PaymentService.createPaymentIntent(
      tier.price,
      tier.currency,
      req.user!.id,
      `Premium subscription - ${tier.name}`
    );

    // Update transaction with payment intent ID (for real Stripe)
    if (paymentIntent.id && !paymentIntent.id.startsWith('pi_mock_')) {
      await PaymentService.updateTransactionStatus(
        transaction.id,
        'PENDING',
        paymentIntent.id
      );
    }

    res.json({
      message: 'Payment intent created successfully',
      clientSecret: paymentIntent.id, // In real Stripe, this would be client_secret
      paymentIntentId: paymentIntent.id,
      transactionId: transaction.id,
      tier: {
        id: tier.id,
        name: tier.name,
        price: tier.price,
        currency: tier.currency,
        durationDays: tier.durationDays,
        features: tier.features
      }
    });
  } catch (error) {
    console.error('Create payment intent error:', error);
    res.status(500).json({ error: 'Failed to create payment intent' });
  }
});

// Confirm payment and upgrade user
router.post('/confirm-payment', authenticateToken, [
  body('paymentIntentId').notEmpty(),
  body('transactionId').isUUID()
], async (req: AuthRequest, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { paymentIntentId, transactionId } = req.body;

    // Verify payment
    const paymentConfirmation = await PaymentService.confirmPayment(paymentIntentId);
    
    if (paymentConfirmation.status !== 'succeeded') {
      await PaymentService.updateTransactionStatus(transactionId, 'FAILED');
      return res.status(400).json({ error: 'Payment not completed' });
    }

    // Update transaction status
    await PaymentService.updateTransactionStatus(
      transactionId,
      'COMPLETED',
      paymentIntentId.startsWith('pi_mock_') ? undefined : paymentIntentId
    );

    // Upgrade user to premium
    const updatedUser = await PaymentService.upgradeUserToPremium(req.user!.id, transactionId);

    res.json({
      message: 'Successfully upgraded to premium!',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        username: updatedUser.username,
        tier: updatedUser.tier
      }
    });
  } catch (error) {
    console.error('Payment confirmation error:', error);
    
    // Update transaction status to failed
    try {
      await PaymentService.updateTransactionStatus(req.body.transactionId, 'FAILED');
    } catch (updateError) {
      console.error('Failed to update transaction status:', updateError);
    }
    
    res.status(500).json({ error: 'Payment confirmation failed' });
  }
});

// Get user transaction history
router.get('/transactions', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const transactions = await PaymentService.getUserTransactions(req.user!.id);

    res.json({ transactions });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Cancel premium subscription (mock implementation)
router.post('/cancel', authenticateToken, async (req: AuthRequest, res) => {
  try {
    // In a real application, this would handle Stripe subscription cancellation
    // For now, we'll just return a success message
    
    res.json({
      message: 'Premium subscription cancelled successfully',
      tier: 'FREE'
    });
  } catch (error) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({ error: 'Failed to cancel subscription' });
  }
});

export default router;
