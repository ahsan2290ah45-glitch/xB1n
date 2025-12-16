import { Router, Request, Response } from 'express';
import { AuthRequest, authenticateToken } from '../middleware/auth';
import { createPaymentIntent, confirmPayment } from '../services/payment';
import { upgradeUserToPremium } from '../services/auth';

const router = Router();

// Create payment intent for premium upgrade
router.post('/create-payment-intent', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const amountCents = 999; // $9.99 for premium subscription
    const currency = 'usd';

    const paymentIntent = await createPaymentIntent(amountCents, currency);

    res.json({
      client_secret: paymentIntent.client_secret,
      amount: paymentIntent.amount,
      currency: paymentIntent.currency
    });
  } catch (error) {
    console.error('Create payment intent error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Confirm payment and upgrade user
router.post('/confirm-payment', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { paymentIntentId } = req.body;

    if (!paymentIntentId) {
      return res.status(400).json({ error: 'Payment intent ID is required' });
    }

    // Confirm the payment with our mock service
    const paymentResult = await confirmPayment(paymentIntentId, req.user!.id);
    
    if (!paymentResult.success) {
      return res.status(400).json({ error: 'Payment confirmation failed' });
    }

    // Upgrade user to premium
    const updatedUser = await upgradeUserToPremium(req.user!.id);

    res.json({
      message: 'Payment confirmed and user upgraded to premium',
      user: updatedUser,
      transaction: paymentResult.transaction
    });
  } catch (error) {
    console.error('Confirm payment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Mock successful payment endpoint (for testing without Stripe)
router.post('/mock-payment', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    // Create a mock payment confirmation
    const mockPaymentIntentId = 'pi_mock_' + Date.now();
    
    const paymentResult = await confirmPayment(mockPaymentIntentId, req.user!.id);
    
    if (!paymentResult.success) {
      return res.status(400).json({ error: 'Mock payment failed' });
    }

    // Upgrade user to premium
    const updatedUser = await upgradeUserToPremium(req.user!.id);

    res.json({
      message: 'Mock payment successful and user upgraded to premium',
      user: updatedUser,
      transaction: paymentResult.transaction
    });
  } catch (error) {
    console.error('Mock payment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
