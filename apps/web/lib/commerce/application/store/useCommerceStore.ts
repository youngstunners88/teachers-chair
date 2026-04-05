import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { Product } from '../../domain/models/product.model';
import { CartItem } from '../../domain/models/cart-item.model';
import { Money } from '../../domain/value-objects/money.vo';

interface CommerceState {
  // Cart state
  cart: CartItem[];
  isCartOpen: boolean;
  
  // Product browsing
  selectedProduct: Product | null;
  selectedCategory: string | null;
  
  // Checkout
  checkoutStep: 'cart' | 'customer' | 'payment' | 'confirmation';
  customerInfo: {
    name: string;
    email: string;
    phone: string;
  } | null;
  selectedPaymentMethod: string | null;
  
  // Loading states
  isLoading: boolean;
  error: string | null;
}

interface CommerceActions {
  // Cart actions
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  
  // Product actions
  setSelectedProduct: (product: Product | null) => void;
  setSelectedCategory: (category: string | null) => void;
  
  // Checkout actions
  setCheckoutStep: (step: CommerceState['checkoutStep']) => void;
  setCustomerInfo: (info: CommerceState['customerInfo']) => void;
  setPaymentMethod: (method: string) => void;
  resetCheckout: () => void;
  
  // Error handling
  setError: (error: string | null) => void;
  setLoading: (isLoading: boolean) => void;
}

const initialState: CommerceState = {
  cart: [],
  isCartOpen: false,
  selectedProduct: null,
  selectedCategory: null,
  checkoutStep: 'cart',
  customerInfo: null,
  selectedPaymentMethod: null,
  isLoading: false,
  error: null
};

export const useCommerceStore = create<CommerceState & CommerceActions>()(
  immer(
    persist(
      (set, get) => ({
        ...initialState,
        
        // Cart actions
        addToCart: (product, quantity = 1) => {
          set((state) => {
            const existingItem = state.cart.find(item => item.productId === product.id);
            
            if (existingItem) {
              existingItem.quantity += quantity;
            } else {
              state.cart.push({
                productId: product.id,
                product,
                quantity,
                addedAt: new Date().toISOString()
              });
            }
          });
        },
        
        removeFromCart: (productId) => {
          set((state) => {
            state.cart = state.cart.filter(item => item.productId !== productId);
          });
        },
        
        updateQuantity: (productId, quantity) => {
          set((state) => {
            const item = state.cart.find(item => item.productId === productId);
            if (item) {
              if (quantity <= 0) {
                state.cart = state.cart.filter(i => i.productId !== productId);
              } else {
                item.quantity = quantity;
              }
            }
          });
        },
        
        clearCart: () => {
          set({ cart: [] });
        },
        
        toggleCart: () => {
          set((state) => {
            state.isCartOpen = !state.isCartOpen;
          });
        },
        
        // Product actions
        setSelectedProduct: (product) => {
          set({ selectedProduct: product });
        },
        
        setSelectedCategory: (category) => {
          set({ selectedCategory: category });
        },
        
        // Checkout actions
        setCheckoutStep: (step) => {
          set({ checkoutStep: step });
        },
        
        setCustomerInfo: (info) => {
          set({ customerInfo: info });
        },
        
        setPaymentMethod: (method) => {
          set({ selectedPaymentMethod: method });
        },
        
        resetCheckout: () => {
          set({
            checkoutStep: 'cart',
            customerInfo: null,
            selectedPaymentMethod: null
          });
        },
        
        // Error handling
        setError: (error) => {
          set({ error });
        },
        
        setLoading: (isLoading) => {
          set({ isLoading });
        }
      }),
      {
        name: 'commerce-storage',
        partialize: (state) => ({
          cart: state.cart,
          selectedCategory: state.selectedCategory
        })
      }
    )
  )
);

// Selectors
export const selectCartTotal = (state: CommerceState & CommerceActions): Money => {
  return state.cart.reduce((total, item) => {
    const price = item.product.salePrice ?? item.product.price;
    return total.add(Money.of(price * item.quantity, item.product.currency));
  }, Money.zero('USD'));
};

export const selectCartItemCount = (state: CommerceState & CommerceActions): number => {
  return state.cart.reduce((count, item) => count + item.quantity, 0);
};

export const selectIsCartEmpty = (state: CommerceState & CommerceActions): boolean => {
  return state.cart.length === 0;
};
