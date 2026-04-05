/**
 * Commerce Module
 * 
 * Complete e-commerce system for teachers with:
 * - QR code-based menus
 * - Multi-currency payments (fiat + crypto)
 * - Product/service catalog
 * - Order management
 * - Wallet integration
 * 
 * @example
 * import { 
 *   useCommerceStore, 
 *   Product, 
 *   Order,
 *   Money 
 * } from '@/lib/commerce';
 */

// =============================================================================
// DOMAIN
// =============================================================================

// Value Objects
export {
  Money,
  CURRENCIES,
  VectorClock,
  convertMoney,
  getSupportedCurrencies,
  getCryptoCurrencies,
  getFiatCurrencies,
  type CurrencyCode,
  type CurrencyType,
  type Currency,
  type ExchangeRate,
} from './domain/value-objects/money';

// Entities
export {
  Product,
  type ProductType,
  type ProductStatus,
  type ProductVariant,
  type ProductImage,
  type ProductMetadata,
} from './domain/entities/product';

export {
  Order,
  type OrderStatus,
  type PaymentStatus,
  type PaymentMethod,
  type OrderItem,
  type CustomerInfo,
  type PaymentInfo,
  type OrderTimeline,
} from './domain/entities/order';

export {
  QRCode,
  type QRCodeType,
  type QRCodeStatus,
  type QRCodeStyle,
  type QRCodeAnalytics,
} from './domain/entities/qr-code';

// =============================================================================
// APPLICATION
// =============================================================================

// Ports
export {
  type PaymentRequest,
  type PaymentResponse,
  type PaymentConfirmation,
  type RefundRequest,
  type RefundResponse,
  type WalletBalance,
  type WithdrawalRequest,
  type WithdrawalResponse,
  type PaymentGateway,
  type FiatGateway,
  type BankTransferDetails,
  type CryptoGateway,
  type GatewayType,
  type PaymentGatewayFactory,
} from './application/ports/payment-gateway.port';

// Services
export {
  OrderService,
  type CreateOrderRequest,
  type PaymentOrderRequest,
} from './application/services/order-service';

// =============================================================================
// STATE
// =============================================================================

export {
  useCommerceStore,
  useCart,
  useCartActions,
  useCartItemCount,
  useCartTotal,
  useCheckout,
  useTeacherCommerce,
  useCurrentQRCode,
  migrateCartFromStorage,
  type Cart,
  type CartItem,
  type CheckoutStep,
  type CustomerForm,
  type PaymentState,
} from './state/commerce-store';

// =============================================================================
// ROUTING
// =============================================================================

export {
  COMMERCE_CLIENT_ROUTES,
  COMMERCE_TEACHER_ROUTES,
  COMMERCE_NAVIGATION,
  buildMenuUrl,
  buildOrderUrl,
  buildTrackingUrl,
  parseOrderUrl,
  canAccessOrder,
  isTeacherOwner,
} from '../routing/commerce-routes';

// =============================================================================
// CONSTANTS
// =============================================================================

export const PAYMENT_METHODS = {
  // Fiat
  WECHAT_PAY: 'wechat_pay',
  ALIPAY: 'alipay',
  BANK_TRANSFER: 'bank_transfer',
  CREDIT_CARD: 'credit_card',
  CASH: 'cash',
  
  // Crypto
  BITCOIN: 'bitcoin',
  ETHEREUM: 'ethereum',
  SOLANA: 'solana',
  BNB: 'bnb',
  USDC: 'usdc',
  USDT: 'usdt',
  BASE_ETH: 'base_eth',
} as const;

export const PRODUCT_TYPES = {
  PHYSICAL: 'physical',
  DIGITAL: 'digital',
  SERVICE: 'service',
  SUBSCRIPTION: 'subscription',
} as const;

export const ORDER_STATUSES = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PROCESSING: 'processing',
  FULFILLED: 'fulfilled',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
} as const;

// =============================================================================
// UTILITIES
// =============================================================================

/**
 * Format currency for display
 */
export function formatCurrency(
  amount: number,
  currency: CurrencyCode,
  locale?: string
): string {
  const money = new Money(amount, currency);
  return money.format(locale);
}

/**
 * Check if payment method is crypto
 */
export function isCryptoPayment(method: string): boolean {
  return [
    PAYMENT_METHODS.BITCOIN,
    PAYMENT_METHODS.ETHEREUM,
    PAYMENT_METHODS.SOLANA,
    PAYMENT_METHODS.BNB,
    PAYMENT_METHODS.USDC,
    PAYMENT_METHODS.USDT,
    PAYMENT_METHODS.BASE_ETH,
  ].includes(method);
}

/**
 * Check if payment method is fiat
 */
export function isFiatPayment(method: string): boolean {
  return [
    PAYMENT_METHODS.WECHAT_PAY,
    PAYMENT_METHODS.ALIPAY,
    PAYMENT_METHODS.BANK_TRANSFER,
    PAYMENT_METHODS.CREDIT_CARD,
    PAYMENT_METHODS.CASH,
  ].includes(method);
}

/**
 * Get payment method display name
 */
export function getPaymentMethodName(method: string): string {
  const names: Record<string, string> = {
    [PAYMENT_METHODS.WECHAT_PAY]: 'WeChat Pay',
    [PAYMENT_METHODS.ALIPAY]: 'Alipay',
    [PAYMENT_METHODS.BANK_TRANSFER]: 'Bank Transfer',
    [PAYMENT_METHODS.CREDIT_CARD]: 'Credit Card',
    [PAYMENT_METHODS.CASH]: 'Cash',
    [PAYMENT_METHODS.BITCOIN]: 'Bitcoin',
    [PAYMENT_METHODS.ETHEREUM]: 'Ethereum',
    [PAYMENT_METHODS.SOLANA]: 'Solana',
    [PAYMENT_METHODS.BNB]: 'BNB',
    [PAYMENT_METHODS.USDC]: 'USD Coin',
    [PAYMENT_METHODS.USDT]: 'Tether',
    [PAYMENT_METHODS.BASE_ETH]: 'Base ETH',
  };
  return names[method] || method;
}

/**
 * Get payment method icon
 */
export function getPaymentMethodIcon(method: string): string {
  if (isCryptoPayment(method)) {
    return 'CryptoIcon';
  }
  if (method === PAYMENT_METHODS.WECHAT_PAY) {
    return 'WeChatIcon';
  }
  if (method === PAYMENT_METHODS.ALIPAY) {
    return 'AlipayIcon';
  }
  return 'CreditCardIcon';
}

// =============================================================================
// QR CODE UTILITIES
// =============================================================================

/**
 * Generate QR code SVG data
 */
export function generateQRCodeData(url: string, size: number = 256): string {
  // This would integrate with a QR code library like qrcode
  // For now, returning a placeholder
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(url)}`;
}

/**
 * Parse QR code data from scan
 */
export function parseQRCodeData(data: string): {
  teacherId: string | null;
  qrCodeId: string | null;
  type: string | null;
} {
  try {
    const url = new URL(data);
    const params = url.searchParams;
    
    return {
      teacherId: params.get('t'),
      qrCodeId: params.get('q'),
      type: params.get('type'),
    };
  } catch {
    return { teacherId: null, qrCodeId: null, type: null };
  }
}

// =============================================================================
// VALIDATION
// =============================================================================

/**
 * Validate phone number (international format)
 */
export function validatePhone(phone: string): boolean {
  const regex = /^[+]?[\d\s-]{8,20}$/;
  return regex.test(phone);
}

/**
 * Validate email
 */
export function validateEmail(email: string): boolean {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

/**
 * Validate crypto address
 */
export function validateCryptoAddress(
  address: string,
  currency: CurrencyCode
): boolean {
  // Basic validation - would need currency-specific validation
  if (!address || address.length < 10) return false;
  
  switch (currency) {
    case 'BTC':
      return /^(1|3|bc1)/.test(address);
    case 'ETH':
    case 'USDC':
    case 'USDT':
      return /^0x[a-fA-F0-9]{40}$/.test(address);
    case 'SOL':
      return /^[A-HJ-NP-Za-km-z1-9]{32,44}$/.test(address);
    default:
      return true;
  }
}

// =============================================================================
// INFRASTRUCTURE (Payment Gateways)
// =============================================================================
export {
  // WeChat Pay
  WeChatPayAdapter,
  createWeChatPayAdapter,
  type WeChatPayConfig,
  
  // Alipay
  AlipayAdapter,
  createAlipayAdapter,
  type AlipayConfig,
  
  // Crypto
  CryptoAdapter,
  createCryptoAdapter,
  type CryptoGatewayConfig,
  
  // Registry
  PaymentGatewayRegistry,
  gatewayRegistry,
  createGateway,
  type GatewayConfigMap,
} from './infrastructure/payment-gateways';
