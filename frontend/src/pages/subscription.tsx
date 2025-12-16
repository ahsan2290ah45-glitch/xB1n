import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useForm } from 'react-hook-form';
import { Crown, Check, CreditCard, Star } from 'lucide-react';
import { PremiumTier } from '@/types';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import toast from 'react-hot-toast';

interface SubscriptionForm {
  tierId: string;
  paymentMethodId: string;
}

export default function SubscriptionPage() {
  const [tiers, setTiers] = useState<PremiumTier[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const { user, refreshUser } = useAuth();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm<SubscriptionForm>();

  const selectedTierId = watch('tierId');

  useEffect(() => {
    const fetchTiers = async () => {
      try {
        const response = await apiClient.get<{ tiers: PremiumTier[] }>('/api/subscription/tiers');
        setTiers(response.tiers);
      } catch (error: any) {
        toast.error('Failed to load subscription tiers');
        console.error('Error fetching tiers:', error);
      }
    };

    fetchTiers();
  }, []);

  const onSubmit = async (data: SubscriptionForm) => {
    if (!user) {
      toast.error('Please login to subscribe');
      router.push('/login');
      return;
    }

    setIsProcessing(true);
    try {
      // Create payment intent
      const paymentResponse = await apiClient.post('/api/subscription/upgrade', {
        tierId: data.tierId,
        paymentMethodId: data.paymentMethodId
      });

      // Confirm payment (mock)
      const confirmResponse = await apiClient.post('/api/subscription/confirm-payment', {
        paymentIntentId: paymentResponse.paymentIntentId,
        transactionId: paymentResponse.transactionId
      });

      // Refresh user data to get updated tier
      await refreshUser();
      
      toast.success('Successfully upgraded to Premium! 🎉');
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.error || 'Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase()
    }).format(price);
  };

  const selectedTier = tiers.find(tier => tier.id === selectedTierId);

  if (!user) {
    router.push('/login');
    return null;
  }

  if (user.tier === 'PREMIUM') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
          <Crown className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">You're Already Premium!</h2>
          <p className="text-gray-600 mb-6">Thank you for being a premium member. Enjoy all the exclusive features!</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="btn btn-primary w-full"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <Crown className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Upgrade to <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Premium</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Unlock exclusive content, premium comments, and advanced features. Join thousands of readers enjoying the full PremiumBlog experience.
          </p>
        </div>

        {/* Features Comparison */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">Premium Features</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
              <div className="bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <Crown className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Exclusive Articles</h3>
              <p className="text-gray-600">
                Access premium-only articles with in-depth analysis, tutorials, and expert insights.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
              <div className="bg-green-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <Check className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Premium Comments</h3>
              <p className="text-gray-600">
                Participate in exclusive comment discussions with other premium members and authors.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
              <div className="bg-purple-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <Star className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Early Access</h3>
              <p className="text-gray-600">
                Get early access to new content, features, and platform updates before anyone else.
              </p>
            </div>
          </div>
        </div>

        {/* Subscription Tiers */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">Choose Your Plan</h2>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {tiers.map((tier, index) => (
              <div
                key={tier.id}
                className={`tier-card ${index === 1 ? 'featured' : ''} ${index === tiers.length - 1 ? 'premium' : ''}`}
              >
                {index === 1 && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="text-center mb-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{tier.name}</h3>
                  <div className="mb-2">
                    <span className="text-3xl font-bold text-gray-900">
                      {formatPrice(tier.price, tier.currency)}
                    </span>
                    <span className="text-gray-600">
                      /{tier.durationDays === 30 ? 'month' : `${tier.durationDays} days`}
                    </span>
                  </div>
                </div>

                <ul className="space-y-3 mb-8">
                  {tier.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center">
                      <Check className="h-5 w-5 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => {
                    const form = document.getElementById('subscription-form') as HTMLFormElement;
                    const tierIdInput = document.getElementById('tierId') as HTMLInputElement;
                    if (tierIdInput) {
                      tierIdInput.value = tier.id;
                      form?.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className={`w-full btn ${index === 1 ? 'btn-premium' : 'btn-secondary'}`}
                >
                  Select {tier.name}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Payment Form */}
        <div id="subscription-form" className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="flex items-center mb-6">
              <CreditCard className="h-6 w-6 text-gray-600 mr-2" />
              <h3 className="text-xl font-semibold text-gray-900">Complete Your Upgrade</h3>
            </div>

            {selectedTier && (
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-medium text-gray-900">{selectedTier.name}</h4>
                    <p className="text-sm text-gray-600">
                      {selectedTier.durationDays === 30 ? 'Monthly' : `${selectedTier.durationDays} days`} subscription
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-gray-900">
                      {formatPrice(selectedTier.price, selectedTier.currency)}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <input
                type="hidden"
                id="tierId"
                {...register('tierId', { required: 'Please select a subscription tier' })}
              />

              <div>
                <label htmlFor="paymentMethodId" className="form-label">
                  Payment Method
                </label>
                <div className="mt-1">
                  <input
                    {...register('paymentMethodId', { required: 'Payment method is required' })}
                    type="text"
                    className="form-input"
                    placeholder="Card number (mock: 4242 4242 4242 4242)"
                    defaultValue="4242 4242 4242 4242"
                  />
                  {errors.paymentMethodId && (
                    <p className="mt-2 text-sm text-red-600">{errors.paymentMethodId.message}</p>
                  )}
                  <p className="mt-2 text-sm text-gray-500">
                    This is a demo. Use any card number for testing.
                  </p>
                </div>
              </div>

              <button
                type="submit"
                disabled={isProcessing || !selectedTierId}
                className="w-full btn btn-premium py-3"
              >
                {isProcessing ? (
                  <>
                    <div className="spinner mr-2"></div>
                    Processing Payment...
                  </>
                ) : (
                  <>
                    <Crown className="h-5 w-5 mr-2" />
                    Upgrade to Premium
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                <strong>Demo Mode:</strong> This is a demonstration. No actual payment will be processed. 
                Click the upgrade button to simulate a successful payment and unlock premium features.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
