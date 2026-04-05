/**
 * Shopping Cart Component
 * 
 * Displays cart items with quantity controls and totals.
 * Shows summary before checkout.
 */

'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useCommerceStore, useCart, formatCurrency } from '@/lib/commerce';

interface ShoppingCartProps {
  onCheckout?: () => void;
  compact?: boolean;
}

export function ShoppingCart({ onCheckout, compact = false }: ShoppingCartProps) {
  const cart = useCart();
  const { actions } = useCommerceStore();
  const [showDetails, setShowDetails] = useState(false);

  const handleUpdateQuantity = (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      actions.removeFromCart(itemId);
    } else {
      actions.updateQuantity(itemId, newQuantity);
    }
  };

  const handleRemove = (itemId: string) => {
    actions.removeFromCart(itemId);
  };

  const handleClear = () => {
    if (confirm('Clear all items from cart?')) {
      actions.clearCart();
    }
  };

  if (compact) {
    return (
      <div className="relative">
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <svg className="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          
          {cart.itemCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
              {cart.itemCount}
            </span>
          )}
        </button>

        {/* Dropdown */}
        {showDetails && cart.itemCount > 0 && (
          <>
            <div 
              className="fixed inset-0 z-40" 
              onClick={() => setShowDetails(false)}
            />
            <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 z-50 p-4">
              <CompactCartContent 
                cart={cart}
                onUpdateQuantity={handleUpdateQuantity}
                onRemove={handleRemove}
                onCheckout={() => {
                  setShowDetails(false);
                  onCheckout?.();
                }}
              />
            </div>
          </>
        )}
      </div>
    );
  }

  // Full page view
  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold">Shopping Cart ({cart.itemCount} items)</h2>
          {cart.items.length > 0 && (
            <button
              onClick={handleClear}
              className="text-sm text-red-600 hover:text-red-700"
            >
              Clear all
            </button>
          )}
        </div>

        {/* Items */}
        {cart.items.length === 0 ? (
          <div className="text-center py-12">
            <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <p className="text-gray-500">Your cart is empty</p>
            <button
              onClick={() => window.history.back()}
              className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            <div className="divide-y divide-gray-100">
              {cart.items.map(item => (
                <CartItemRow
                  key={item.id}
                  item={item}
                  onUpdateQuantity={handleUpdateQuantity}
                  onRemove={handleRemove}
                />
              ))}
            </div>

            {/* Summary */}
            <div className="p-4 bg-gray-50 border-t border-gray-100">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">{cart.subtotal.format()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax</span>
                  <span className="font-medium">{cart.taxAmount.format()}</span>
                </div>
                {cart.discountAmount.amount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span className="font-medium">-{cart.discountAmount.format()}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-200">
                  <span>Total</span>
                  <span>{cart.total.format()}</span>
                </div>
              </div>

              <button
                onClick={onCheckout}
                className="w-full mt-4 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// =============================================================================
// COMPACT CART CONTENT (Dropdown)
// =============================================================================

interface CompactCartContentProps {
  cart: ReturnType<typeof useCart>;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemove: (itemId: string) => void;
  onCheckout: () => void;
}

function CompactCartContent({ cart, onUpdateQuantity, onRemove, onCheckout }: CompactCartContentProps) {
  return (
    <div className="space-y-3">
      {/* Items */}
      <div className="max-h-64 overflow-y-auto space-y-3">
        {cart.items.map(item => (
          <div key={item.id} className="flex gap-3">
            {item.imageUrl ? (
              <img 
                src={item.imageUrl} 
                alt={item.productName}
                className="w-16 h-16 rounded-lg object-cover"
              />
            ) : (
              <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}
            
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">{item.productName}</p>
              {item.variantName && (
                <p className="text-xs text-gray-500">{item.variantName}</p>
              )}
              <p className="text-sm font-medium mt-1">{item.totalPrice.format()}</p>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                className="w-6 h-6 flex items-center justify-center bg-gray-100 rounded hover:bg-gray-200"
              >
                -
              </button>
              <span className="w-6 text-center text-sm">{item.quantity}</span>
              <button
                onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                className="w-6 h-6 flex items-center justify-center bg-gray-100 rounded hover:bg-gray-200"
              >
                +
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Total */}
      <div className="flex justify-between items-center pt-3 border-t border-gray-100">
        <span className="font-medium">Total</span>
        <span className="font-bold">{cart.total.format()}</span>
      </div>

      {/* Actions */}
      <button
        onClick={onCheckout}
        className="w-full py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
      >
        Checkout
      </button>
    </div>
  );
}

// =============================================================================
// CART ITEM ROW
// =============================================================================

interface CartItemRowProps {
  item: ReturnType<typeof useCart>['items'][0];
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemove: (itemId: string) => void;
}

function CartItemRow({ item, onUpdateQuantity, onRemove }: CartItemRowProps) {
  return (
    <div className="p-4 flex gap-4">
      {/* Image */}
      {item.imageUrl ? (
        <img 
          src={item.imageUrl} 
          alt={item.productName}
          className="w-20 h-20 rounded-lg object-cover"
        />
      ) : (
        <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center">
          <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
      )}

      {/* Details */}
      <div className="flex-1">
        <h3 className="font-medium text-gray-900">{item.productName}</h3>
        {item.variantName && (
          <p className="text-sm text-gray-500">{item.variantName}</p>
        )}
        <p className="text-sm text-gray-600 mt-1">{item.unitPrice.format()} each</p>

        {/* Quantity Controls */}
        <div className="flex items-center gap-3 mt-2">
          <div className="flex items-center border border-gray-300 rounded-lg">
            <button
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              className="px-3 py-1 hover:bg-gray-100 transition-colors"
            >
              -
            </button>
            <span className="px-3 py-1 min-w-[3rem] text-center">{item.quantity}</span>
            <button
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              className="px-3 py-1 hover:bg-gray-100 transition-colors"
            >
              +
            </button>
          </div>

          <button
            onClick={() => onRemove(item.id)}
            className="text-sm text-red-600 hover:text-red-700"
          >
            Remove
          </button>
        </div>
      </div>

      {/* Price */}
      <div className="text-right">
        <p className="font-semibold">{item.totalPrice.format()}</p>
      </div>
    </div>
  );
}
