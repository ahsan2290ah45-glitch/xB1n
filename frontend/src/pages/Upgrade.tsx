import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/api';

const Upgrade: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const handleMockUpgrade = async () => {
    setLoading(true);
    setError('');

    try {
      await apiService.mockPayment();
      await refreshUser();
      navigate('/dashboard');
    } catch (error: any) {
      setError(error.response?.data?.error || 'Upgrade failed');
    } finally {
      setLoading(false);
    }
  };

  const handleStripeUpgrade = async () => {
    setLoading(true);
    setError('');

    try {
      // Create payment intent
      const paymentIntent = await apiService.createPaymentIntent();
      
      // In a real Stripe integration, you would confirm the payment here
      // For demo purposes, we'll use a mock confirmation
      await apiService.confirmPayment(paymentIntent.client_secret);
      
      await refreshUser();
      navigate('/dashboard');
    } catch (error: any) {
      setError(error.response?.data?.error || 'Upgrade failed');
    } finally {
      setLoading(false);
    }
  };

  if (user?.tier === 'premium') {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h2>You're Already Premium!</h2>
          <p>Thank you for being a premium member. You have access to all premium content.</p>
          <button onClick={() => navigate('/dashboard')} style={styles.button}>
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Upgrade to Premium</h2>
        <p style={styles.subtitle}>Unlock exclusive content and features</p>
        
        <div style={styles.features}>
          <div style={styles.feature}>
            <h3>✨ Premium Articles</h3>
            <p>Access exclusive in-depth articles and guides</p>
          </div>
          <div style={styles.feature}>
            <h3>💬 Premium Comments</h3>
            <p>Participate in premium-only discussions</p>
          </div>
          <div style={styles.feature}>
            <h3>🚀 Early Access</h3>
            <p>Get early access to new features and content</p>
          </div>
        </div>
        
        <div style={styles.pricing}>
          <span style={styles.price}>$9.99</span>
          <span style={styles.period}>/month</span>
        </div>
        
        {error && <div style={styles.error}>{error}</div>}
        
        <div style={styles.buttons}>
          <button 
            onClick={handleMockUpgrade} 
            disabled={loading}
            style={{...styles.button, backgroundColor: '#27ae60'}}
          >
            {loading ? 'Processing...' : 'Quick Demo Upgrade (Mock)'}
          </button>
          
          <button 
            onClick={handleStripeUpgrade} 
            disabled={loading}
            style={{...styles.button, backgroundColor: '#3498db'}}
          >
            {loading ? 'Processing...' : 'Upgrade with Stripe (Demo)'}
          </button>
        </div>
        
        <p style={styles.disclaimer}>
          * This is a demo application. No real payment will be processed.
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '80vh',
    backgroundColor: '#f8f9fa'
  },
  card: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
    maxWidth: '500px',
    width: '100%',
    textAlign: 'center' as const
  },
  title: {
    fontSize: '2rem',
    marginBottom: '0.5rem',
    color: '#2c3e50'
  },
  subtitle: {
    color: '#7f8c8d',
    marginBottom: '2rem'
  },
  features: {
    textAlign: 'left' as const,
    marginBottom: '2rem'
  },
  feature: {
    marginBottom: '1.5rem'
  },
  pricing: {
    marginBottom: '2rem'
  },
  price: {
    fontSize: '3rem',
    fontWeight: 'bold',
    color: '#2c3e50'
  },
  period: {
    fontSize: '1rem',
    color: '#7f8c8d'
  },
  buttons: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '1rem',
    marginBottom: '1rem'
  },
  button: {
    padding: '1rem',
    border: 'none',
    borderRadius: '8px',
    color: 'white',
    fontSize: '1rem',
    cursor: 'pointer',
    fontWeight: '500'
  },
  error: {
    backgroundColor: '#fee',
    color: '#c53030',
    padding: '0.75rem',
    borderRadius: '4px',
    marginBottom: '1rem'
  },
  disclaimer: {
    fontSize: '0.875rem',
    color: '#95a5a6',
    fontStyle: 'italic'
  }
};

export default Upgrade;
