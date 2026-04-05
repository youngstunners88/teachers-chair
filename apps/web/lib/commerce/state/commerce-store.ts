/**
 * Commerce State Store
 * 
 * Zustand store for commerce functionality.
 * Manages cart, products, orders, and payment state.
 */

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { Product } from '../domain/entities/product';
import { Order } from '../domain/entities/order';
import { QRCode } from '../domain/entities/qr-code';
import { Money, CurrencyCode, CURRENCIES } from '../domain/value-objects/money';
import { PaymentMethod } from '../domain/entities/order';

// =============================================================================
// TYPES
// =============================================================================

export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  variantId?: string;
  variantName?: string;
  quantity: number;
  unitPrice: Money;
  totalPrice: Money;
  imageUrl?: string;
  maxQuantity: number;
}

export interface Cart {
  items: CartItem[];
  currency: CurrencyCode;
  subtotal: Money;
  taxAmount: Money;
  discountAmount: Money;
  total: Money;
  itemCount: number;
}

export type CheckoutStep = 'cart' | 'customer' | 'payment' | 'confirmation';

export interface CustomerForm {
  name: string;
  email: string;
  phone: string;
  notes: string;
}

export interface PaymentState {
  method: PaymentMethod | null;
  status: 'idle' | 'processing' | 'completed' | 'failed';
  transactionId: string | null;
  error: string | null;
  qrCodeUrl: string | null; // For QR-based payments
  redirectUrl: string | null; // For redirect payments
}

// =============================================================================
// STATE INTERFACE
// =============================================================================

interface CommerceState {
  // Catalog
  products: Product[];
  selectedProduct: Product | null;
  isLoadingProducts: boolean;
  
  // QR Code
  currentQRCode: QRCode | null;
  scannedQRData: { teacherId: string; qrCodeId: string; type: string } | null;
  
  // Cart
  cart: Cart;
  
  // Checkout
  checkoutStep: CheckoutStep;
  customerForm: CustomerForm;
  payment: PaymentState;
  currentOrder: Order | null;
  
  // Teacher Dashboard
  teacherOrders: Order[];
  teacherQRCodes: QRCode[];
  revenue: {
    today: Money;
    week: Money;
    month: Money;
  };
  
  // Actions
  actions: {
    // Catalog
    setProducts: (products: Product[]) => void;
    selectProduct: (product: Product | null) => void;
    setLoadingProducts: (loading: boolean) => void;
    
    // QR Code
    setCurrentQRCode: (qrCode: QRCode | null) => void;
    setScannedQRData: (data: { teacherId: string; qrCodeId: string; type: string } | null) => void;
    
    // Cart
    addToCart: (item: Omit<CartItem, 'id' | 'totalPrice'>) => void;
    removeFromCart: (itemId: string) => void;
    updateQuantity: (itemId: string, quantity: number) => void;
    clearCart: () => void;
    setCartCurrency: (currency: CurrencyCode) => void;
    
    // Checkout
    setCheckoutStep: (step: CheckoutStep) => void;
    updateCustomerForm: (form: Partial<CustomerForm>) => void;
    setPaymentMethod: (method: PaymentMethod) => void;
    setPaymentState: (state: Partial<PaymentState>) => void;
    setCurrentOrder: (order: Order | null) => void;
    resetCheckout: () => void;
    
    // Teacher Dashboard
    setTeacherOrders: (orders: Order[]) => void;
    addTeacherOrder: (order: Order) => void;
    updateOrderStatus: (orderId: string, status: string) => void;
    setTeacherQRCodes: (qrCodes: QRCode[]) => void;
    addQRCode: (qrCode: QRCode) => void;
    updateRevenue: (revenue: { today: Money; week: Money; month: Money }) => void;
  };
}

// =============================================================================
// INITIAL STATE
// =============================================================================

const createInitialCart = (currency: CurrencyCode = 'USD'): Cart => ({
  items: [],
  currency,
  subtotal: Money.zero(currency),
  taxAmount: Money.zero(currency),
  discountAmount: Money.zero(currency),
  total: Money.zero(currency),
  itemCount: 0,
});

const initialState: Omit<CommerceState, 'actions'> = {
  products: [],
  selectedProduct: null,
  isLoadingProducts: false,
  
  currentQRCode: null,
  scannedQRData: null,
  
  cart: createInitialCart(),
  
  checkoutStep: 'cart',
  customerForm: {
    name: '',
    email: '',
    phone: '',
    notes: '',
  },
  payment: {
    method: null,
    status: 'idle',
    transactionId: null,
    error: null,
    qrCodeUrl: null,
    redirectUrl: null,
  },
  currentOrder: null,
  
  teacherOrders: [],
  teacherQRCodes: [],
  revenue: {
    today: Money.zero('USD'),
    week: Money.zero('USD'),
    month: Money.zero('USD'),
  },
};

// =============================================================================
// STORE CREATION
// =============================================================================

export const useCommerceStore = create<CommerceState>()(
  devtools(
    immer(
      persist(
        (set, get) => ({
          ...initialState,
          
          actions: {
            // Catalog
            setProducts: (products) => {
              set({ products });
            },
            
            selectProduct: (product) => {
              set({ selectedProduct: product });
            },
            
            setLoadingProducts: (loading) => {
              set({ isLoadingProducts: loading });
            },
            
            // QR Code
            setCurrentQRCode: (qrCode) => {
              set({ currentQRCode: qrCode });
            },
            
            setScannedQRData: (data) => {
              set({ scannedQRData: data });
            },
            
            // Cart
            addToCart: (item) => {
              set((state) => {
                const existingItem = state.cart.items.find(
                  i => i.productId === item.productId && i.variantId === item.variantId
                );
                
                if (existingItem) {
                  // Update quantity
                  existingItem.quantity = Math.min(
                    existingItem.quantity + item.quantity,
                    item.maxQuantity
                  );
                  existingItem.totalPrice = existingItem.unitPrice.multiply(existingItem.quantity);
                } else {
                  // Add new item
                  const newItem: CartItem = {
                    ...item,
                    id: `cart_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
                    totalPrice: item.unitPrice.multiply(item.quantity),
                  };
                  state.cart.items.push(newItem);
                }
                
                recalculateCart(state.cart);
              });
            },
            
            removeFromCart: (itemId) => {
              set((state) => {
                state.cart.items = state.cart.items.filter(i => i.id !== itemId);
                recalculateCart(state.cart);
              });
            },
            
            updateQuantity: (itemId, quantity) => {
              set((state) => {
                const item = state.cart.items.find(i => i.id === itemId);
                if (item && quantity > 0) {
                  item.quantity = Math.min(quantity, item.maxQuantity);
                  item.totalPrice = item.unitPrice.multiply(item.quantity);
                  recalculateCart(state.cart);
                }
              });
            },
            
            clearCart: () => {
              set((state) => {
                state.cart = createInitialCart(state.cart.currency);
              });
            },
            
            setCartCurrency: (currency) => {
              set((state) => {
                state.cart.currency = currency;
                // Would need to convert prices here
                recalculateCart(state.cart);
              });
            },
            
            // Checkout
            setCheckoutStep: (step) => {
              set({ checkoutStep: step });
            },
            
            updateCustomerForm: (form) => {
              set((state) => {
                state.customerForm = { ...state.customerForm, ...form };
              });
            },
            
            setPaymentMethod: (method) => {
              set((state) => {
                state.payment.method = method;
              });
            },
            
            setPaymentState: (paymentState) => {
              set((state) => {
                state.payment = { ...state.payment, ...paymentState };
              });
            },
            
            setCurrentOrder: (order) => {
              set({ currentOrder: order });
            },
            
            resetCheckout: () => {
              set((state) => {
                state.checkoutStep = 'cart';
                state.customerForm = initialState.customerForm;
                state.payment = initialState.payment;
                state.currentOrder = null;
              });
            },
            
            // Teacher Dashboard
            setTeacherOrders: (orders) => {
              set({ teacherOrders: orders });
            },
            
            addTeacherOrder: (order) => {
              set((state) => {
                state.teacherOrders.unshift(order);
              });
            },
            
            updateOrderStatus: (orderId, status) => {
              set((state) => {
                const order = state.teacherOrders.find(o => o.id === orderId);
                if (order) {
                  // order.status = status; // Would need proper status handling
                }
              });
            },
            
            setTeacherQRCodes: (qrCodes) => {
              set({ teacherQRCodes: qrCodes });
            },
            
            addQRCode: (qrCode) => {
              set((state) => {
                state.teacherQRCodes.push(qrCode);
              });
            },
            
            updateRevenue: (revenue) => {
              set({ revenue });
            },
          },
        }),
        {
          name: 'commerce-storage',
          partialize: (state) => ({
            // Only persist cart and customer form
            cart: {
              items: state.cart.items.map(item => ({
                ...item,
                unitPrice: item.unitPrice.toJSON(),
                totalPrice: item.totalPrice.toJSON(),
              })),
              currency: state.cart.currency,
            },
            customerForm: state.customerForm,
          }),
        }
      )
    ),
    { name: 'CommerceStore' }
  )
);

// =============================================================================
// CART UTILITIES
// =============================================================================

function recalculateCart(cart: Cart): void {
  cart.subtotal = cart.items.reduce(
    (sum, item) => sum.add(item.totalPrice),
    Money.zero(cart.currency)
  );
  
  // Calculate tax (10%)
  cart.taxAmount = cart.subtotal.multiply(0.1);
  
  // Calculate total
  cart.total = cart.subtotal.add(cart.taxAmount).subtract(cart.discountAmount);
  
  // Calculate item count
  cart.itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
}

// =============================================================================
// SELECTOR HOOKS
// =============================================================================

export const useCart = () => useCommerceStore((state) => state.cart);

export const useCartActions = () => useCommerceStore((state) => state.actions);

export const useCartItemCount = () => 
  useCommerceStore((state) => state.cart.itemCount);

export const useCartTotal = () => 
  useCommerceStore((state) => state.cart.total);

export const useCheckout = () => 
  useCommerceStore((state) => ({
    step: state.checkoutStep,
    customer: state.customerForm,
    payment: state.payment,
    order: state.currentOrder,
  }));

export const useTeacherCommerce = () =>
  useCommerceStore((state) => ({
    orders: state.teacherOrders,
    qrCodes: state.teacherQRCodes,
    revenue: state.revenue,
  }));

export const useCurrentQRCode = () =>
  useCommerceStore((state) => state.currentQRCode);

// =============================================================================
// PERSISTENCE MIGRATION
// =============================================================================

export function migrateCartFromStorage(persistedData: unknown): Cart | null {
  try {
    const data = persistedData as { items: Array<CartItem & { unitPrice: { amount: number; currency: string } }>; currency: string };
    
    if (!data.items || !Array.isArray(data.items)) {
      return null;
    }
    
    const cart: Cart = {
      items: data.items.map(item => ({
        ...item,
        unitPrice: new Money(item.unitPrice.amount, item.unitPrice.currency as CurrencyCode),
        totalPrice: new Money(
          item.unitPrice.amount * item.quantity,
          item.unitPrice.currency as CurrencyCode
        ),
      })),
      currency: data.currency as CurrencyCode,
      subtotal: Money.zero(data.currency as CurrencyCode),
      taxAmount: Money.zero(data.currency as CurrencyCode),
      discountAmount: Money.zero(data.currency as CurrencyCode),
      total: Money.zero(data.currency as CurrencyCode),
      itemCount: 0,
    };
    
    recalculateCart(cart);
    return cart;
  } catch {
    return null;
  }
}
