/**
 * Checkout Flow Component
 * 
 * Multi-step checkout process:
 * 1. Review Cart
 * 2. Customer Information
 * 3. Payment Selection
 * 4. Confirmation
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  useCommerceStore, 
  useCart, 
  useCheckout,
  PaymentMethod,
  getPaymentMethodName,
  isCryptoPayment,
  isFiatPayment,
  CURRENCIES,
  type CurrencyCode,
} from '@/lib/commerce';

interface CheckoutFlowProps {
  onComplete?: (orderId: string) => void;
  onCancel?: () => void;
}

export function CheckoutFlow({ onComplete, onCancel }: CheckoutFlowProps) {
  const router = useRouter();
  const cart = useCart();
  const { step, customer, payment, order } = useCheckout();
  const { actions } = useCommerceStore();
  
  const steps = ['cart', 'customer', 'payment', 'confirmation'] as const;
  const currentStepIndex = steps.indexOf(step);

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      actions.setCheckoutStep(steps[currentStepIndex + 1]);
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      actions.setCheckoutStep(steps[currentStepIndex - 1]);
    } else {
      onCancel?.();
    }
  };

  const handleComplete = () => {
    if (order) {
      onComplete?.(order.id);
      actions.resetCheckout();
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {steps.map((s, index) => (
            <div key={s} className="flex items-center">
              <div className={`
                w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                ${index <= currentStepIndex ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'}
              `}>
                {index < currentStepIndex ? (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  index + 1
                )}
              </div>
              {index < steps.length - 1 && (
                <div className={`
                  w-16 sm:w-24 h-1 mx-2
                  ${index < currentStepIndex ? 'bg-blue-600' : 'bg-gray-200'}
                `} />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-between mt-2 text-xs text-gray-600">
          <span>Cart</span>
          <span>Info</span>
          <span>Payment</span>
          <span>Done</span>
        </div>
      </div>

      {/* Step Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        {step === 'cart' && (
          <CartReviewStep cart={cart} onNext={handleNext} />
        )}
        
        {step === 'customer' && (
          <CustomerInfoStep 
            customer={customer}
            onUpdate={actions.updateCustomerForm}
            onNext={handleNext}
            onBack={handleBack}
          />
        )}
        
        {step === 'payment' && (
          <PaymentStep
            amount={cart.total}
            selectedMethod={payment.method}
            onSelectMethod={actions.setPaymentMethod}
            onNext={handleNext}
            onBack={handleBack}
          />
        )}
        
        {step === 'confirmation' && (
          <ConfirmationStep
            order={order}
            onComplete={handleComplete}
          />
        )}
      </div>
    </div>
  );
}

// =============================================================================
// CART REVIEW STEP
// =============================================================================

interface CartReviewStepProps {
  cart: ReturnType<typeof useCart>;
  onNext: () => void;
}

function CartReviewStep({ cart, onNext }: CartReviewStepProps) {
  const { actions } = useCommerceStore();

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">Review Your Order</h2>
      
      {/* Items Summary */}
      <div className="space-y-3 mb-6">
        {cart.items.map(item => (
          <div key={item.id} className="flex justify-between items-center py-2 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <span className="font-medium">{item.quantity}x</span>
              <span>{item.productName}</span>
            </div>
            <span className="font-medium">{item.totalPrice.format()}</span>
          </div>
        ))}
      </div>

      {/* Totals */}
      <div className="space-y-2 text-sm mb-6">
        <div className="flex justify-between">
          <span className="text-gray-600">Subtotal</span>
          <span>{cart.subtotal.format()}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Tax</span>
          <span>{cart.taxAmount.format()}</span>
        </div>
        <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-200">
          <span>Total</span>
          <span>{cart.total.format()}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={() => actions.setCheckoutStep('cart')}
          className="flex-1 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors"
        >
          Back to Cart
        </button>
        <button
          onClick={onNext}
          className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          Continue
        </button>
      </div>
    </div>
  );
}

// =============================================================================
// CUSTOMER INFO STEP
// =============================================================================

interface CustomerInfoStepProps {
  customer: { name: string; email: string; phone: string; notes: string };
  onUpdate: (form: Partial<{ name: string; email: string; phone: string; notes: string }>) => void;
  onNext: () => void;
  onBack: () => void;
}

function CustomerInfoStep({ customer, onUpdate, onNext, onBack }: CustomerInfoStepProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!customer.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!customer.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
      newErrors.email = 'Invalid email format';
    }
    
    if (!customer.phone.trim()) {
      newErrors.phone = 'Phone is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onNext();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6">
      <h2 className="text-xl font-semibold mb-4">Customer Information</h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Full Name *
          </label>
          <input
            type="text"
            value={customer.name}
            onChange={(e) => onUpdate({ name: e.target.value })}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
              errors.name ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="John Doe"
          />
          {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email *
          </label>
          <input
            type="email"
            value={customer.email}
            onChange={(e) => onUpdate({ email: e.target.value })}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
              errors.email ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="john@example.com"
          />
          {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Phone Number *
          </label>
          <input
            type="tel"
            value={customer.phone}
            onChange={(e) => onUpdate({ phone: e.target.value })}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
              errors.phone ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="+1 234 567 8900"
          />
          {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Order Notes (Optional)
          </label>
          <textarea
            value={customer.notes}
            onChange={(e) => onUpdate({ notes: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            rows={3}
            placeholder="Any special instructions..."
          />
        </div>
      </div>

      <div className="flex gap-3 mt-6">
        <button
          type="button"
          onClick={onBack}
          className="flex-1 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors"
        >
          Back
        </button>
        <button
          type="submit"
          className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          Continue to Payment
        </button>
      </div>
    </form>
  );
}

// =============================================================================
// PAYMENT STEP
// =============================================================================

interface PaymentStepProps {
  amount: { format: () => string; currency: string };
  selectedMethod: PaymentMethod | null;
  onSelectMethod: (method: PaymentMethod) => void;
  onNext: () => void;
  onBack: () => void;
}

function PaymentStep({ amount, selectedMethod, onSelectMethod, onNext, onBack }: PaymentStepProps) {
  const [activeTab, setActiveTab] = useState<'fiat' | 'crypto'>('fiat');

  const fiatMethods: PaymentMethod[] = ['wechat_pay', 'alipay', 'bank_transfer', 'credit_card'];
  const cryptoMethods: PaymentMethod[] = ['bitcoin', 'ethereum', 'solana', 'bnb', 'usdc', 'usdt', 'base_eth'];

  const handleContinue = () => {
    if (selectedMethod) {
      onNext();
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-2">Payment Method</h2>
      <p className="text-gray-600 mb-4">
        Pay {amount.format()} using your preferred method
      </p>

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setActiveTab('fiat')}
          className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
            activeTab === 'fiat'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          💳 Fiat (CNY/USD)
        </button>
        <button
          onClick={() => setActiveTab('crypto')}
          className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
            activeTab === 'crypto'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          ₿ Crypto
        </button>
      </div>

      {/* Payment Methods */}
      <div className="space-y-2 mb-6">
        {(activeTab === 'fiat' ? fiatMethods : cryptoMethods).map((method) => (
          <PaymentMethodCard
            key={method}
            method={method}
            isSelected={selectedMethod === method}
            onSelect={() => onSelectMethod(method)}
          />
        ))}
      </div>

      <div className="flex gap-3">
        <button
          onClick={onBack}
          className="flex-1 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors"
        >
          Back
        </button>
        <button
          onClick={handleContinue}
          disabled={!selectedMethod}
          className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          Pay {amount.format()}
        </button>
      </div>
    </div>
  );
}

// =============================================================================
// PAYMENT METHOD CARD
// =============================================================================

interface PaymentMethodCardProps {
  method: PaymentMethod;
  isSelected: boolean;
  onSelect: () => void;
}

function PaymentMethodCard({ method, isSelected, onSelect }: PaymentMethodCardProps) {
  const icons: Record<string, string> = {
    wechat_pay: '💬',
    alipay: '💙',
    bank_transfer: '🏦',
    credit_card: '💳',
    bitcoin: '₿',
    ethereum: 'Ξ',
    solana: '◎',
    bnb: 'BNB',
    usdc: 'USDC',
    usdt: 'USDT',
    base_eth: 'Base',
  };

  const descriptions: Record<string, string> = {
    wechat_pay: 'Scan with WeChat',
    alipay: 'Scan with Alipay',
    bank_transfer: 'Direct bank transfer',
    credit_card: 'Credit/Debit card',
    bitcoin: 'Bitcoin (BTC)',
    ethereum: 'Ethereum (ETH)',
    solana: 'Solana (SOL)',
    bnb: 'BNB Chain',
    usdc: 'USD Coin (Stable)',
    usdt: 'Tether (Stable)',
    base_eth: 'Base Network',
  };

  return (
    <button
      onClick={onSelect}
      className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
        isSelected
          ? 'border-blue-500 bg-blue-50'
          : 'border-gray-200 hover:border-gray-300'
      }`}
    >
      <span className="text-2xl">{icons[method]}</span>
      <div className="flex-1 text-left">
        <p className="font-medium">{getPaymentMethodName(method)}</p>
        <p className="text-sm text-gray-500">{descriptions[method]}</p>
      </div>
      <div className={`
        w-6 h-6 rounded-full border-2 flex items-center justify-center
        ${isSelected ? 'border-blue-500 bg-blue-500' : 'border-gray-300'}
      `}>
        {isSelected && (
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
    </button>
  );
}

// =============================================================================
// CONFIRMATION STEP
// =============================================================================

interface ConfirmationStepProps {
  order: { id: string } | null;
  onComplete: () => void;
}

function ConfirmationStep({ order, onComplete }: ConfirmationStepProps) {
  return (
    <div className="p-6 text-center">
      <div className="w-20 h-20 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
        <svg className="w-10 h-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Confirmed!</h2>
      <p className="text-gray-600 mb-6">
        Your order has been placed successfully. Order ID: {order?.id.slice(-8)}
      </p>

      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <p className="text-sm text-gray-600 mb-2">What happens next?</p>
        <ul className="text-left text-sm space-y-2">
          <li className="flex items-center gap-2">
            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
            You&apos;ll receive a confirmation email/SMS
          </li>
          <li className="flex items-center gap-2">
            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
            The teacher will process your order
          </li>
          <li className="flex items-center gap-2">
            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
            Track your order status anytime
          </li>
        </ul>
      </div>

      <button
        onClick={onComplete}
        className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
      >
        Done
      </button>
    </div>
  );
}
