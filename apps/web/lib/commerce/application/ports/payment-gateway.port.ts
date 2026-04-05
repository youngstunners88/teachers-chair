/**
 * Payment Gateway Port
 * 
 * Abstract interface for payment processing.
 * Allows switching between different payment providers.
 */

import { Money, CurrencyCode } from '../../domain/value-objects/money';
import { PaymentMethod } from '../../domain/entities/order';

// =============================================================================
// PAYMENT REQUEST/RESPONSE
// =============================================================================

export interface PaymentRequest {
  orderId: string;
  amount: Money;
  method: PaymentMethod;
  description: string;
  customerInfo: {
    name?: string;
    email?: string;
    phone?: string;
  };
  metadata?: Record<string, unknown>;
  returnUrl?: string;
  callbackUrl?: string;
}

export interface PaymentResponse {
  success: boolean;
  transactionId?: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  redirectUrl?: string; // For redirect-based payments (WeChat, Alipay)
  qrCodeUrl?: string;   // For QR-based payments
  deepLink?: string;    // For app-to-app payments
  paidAt?: Date;
  error?: {
    code: string;
    message: string;
  };
}

export interface PaymentConfirmation {
  transactionId: string;
  orderId: string;
  status: 'completed' | 'failed' | 'pending';
  amount: Money;
  paidAt?: Date;
  confirmations?: number; // For crypto
  metadata?: Record<string, unknown>;
}

export interface RefundRequest {
  originalTransactionId: string;
  amount: Money;
  reason?: string;
}

export interface RefundResponse {
  success: boolean;
  refundId?: string;
  status: 'pending' | 'completed' | 'failed';
  refundedAt?: Date;
  error?: {
    code: string;
    message: string;
  };
}

// =============================================================================
// WALLET BALANCE
// =============================================================================

export interface WalletBalance {
  currency: CurrencyCode;
  available: Money;
  pending: Money;
  reserved: Money;
}

export interface WithdrawalRequest {
  amount: Money;
  destination: {
    type: 'bank_account' | 'crypto_wallet' | 'wechat' | 'alipay';
    accountNumber?: string;
    bankName?: string;
    walletAddress?: string;
    network?: string;
  };
}

export interface WithdrawalResponse {
  success: boolean;
  withdrawalId?: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  estimatedArrival?: Date;
  error?: {
    code: string;
    message: string;
  };
}

// =============================================================================
// PAYMENT GATEWAY INTERFACE
// =============================================================================

export interface PaymentGateway {
  readonly id: string;
  readonly name: string;
  readonly supportedMethods: PaymentMethod[];
  readonly supportedCurrencies: CurrencyCode[];
  
  // Lifecycle
  initialize(config: Record<string, string>): Promise<void>;
  isAvailable(): boolean;
  
  // Payments
  createPayment(request: PaymentRequest): Promise<PaymentResponse>;
  confirmPayment(transactionId: string): Promise<PaymentConfirmation>;
  checkPaymentStatus(transactionId: string): Promise<PaymentConfirmation>;
  cancelPayment(transactionId: string): Promise<boolean>;
  
  // Refunds
  processRefund(request: RefundRequest): Promise<RefundResponse>;
  
  // Webhook handling
  verifyWebhook(payload: unknown, signature: string): boolean;
  parseWebhook(payload: unknown): PaymentConfirmation;
}

// =============================================================================
// FIAT GATEWAY INTERFACE
// =============================================================================

export interface FiatGateway extends PaymentGateway {
  readonly type: 'fiat';
  
  // Bank transfer specific
  getBankTransferDetails(currency: CurrencyCode): BankTransferDetails;
  
  // Withdrawal
  requestWithdrawal(request: WithdrawalRequest): Promise<WithdrawalResponse>;
  getWithdrawalStatus(withdrawalId: string): Promise<WithdrawalResponse>;
  getBalance(): Promise<WalletBalance[]>;
}

export interface BankTransferDetails {
  accountName: string;
  accountNumber: string;
  bankName: string;
  bankCode?: string;
  swiftCode?: string;
  reference: string;
  instructions?: string;
}

// =============================================================================
// CRYPTO GATEWAY INTERFACE
// =============================================================================

export interface CryptoGateway extends PaymentGateway {
  readonly type: 'crypto';
  readonly supportedNetworks: string[];
  
  // Wallet operations
  generateWalletAddress(currency: CurrencyCode, network?: string): Promise<string>;
  validateAddress(address: string, currency: CurrencyCode, network?: string): boolean;
  
  // Transaction monitoring
  watchTransaction(txHash: string, network: string): Promise<PaymentConfirmation>;
  getTransactionConfirmations(txHash: string, network: string): Promise<number>;
  
  // Wallet management
  getWalletBalance(currency: CurrencyCode): Promise<WalletBalance>;
  sendToWallet(toAddress: string, amount: Money, network?: string): Promise<{ txHash: string }>;
  
  // Exchange rates
  getExchangeRate(from: CurrencyCode, to: CurrencyCode): Promise<number>;
}

// =============================================================================
// FACTORY
// =============================================================================

export type GatewayType = 'wechat_pay' | 'alipay' | 'stripe' | 'crypto';

export interface PaymentGatewayFactory {
  createGateway(type: GatewayType): PaymentGateway;
  registerGateway(type: GatewayType, gateway: PaymentGateway): void;
  getAvailableGateways(): PaymentGateway[];
}
