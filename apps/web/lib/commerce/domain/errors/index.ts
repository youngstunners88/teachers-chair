/**
 * Domain-specific error classes for the commerce system
 */

export class CommerceError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'CommerceError';
  }
}

export class PaymentError extends CommerceError {
  constructor(
    message: string,
    public readonly gatewayType: string,
    details?: Record<string, unknown>
  ) {
    super(message, 'PAYMENT_ERROR', details);
    this.name = 'PaymentError';
  }
}

export class InsufficientFundsError extends PaymentError {
  constructor(gatewayType: string, required: number, available: number) {
    super(
      `Insufficient funds: required ${required}, available ${available}`,
      gatewayType,
      { required, available }
    );
    this.name = 'InsufficientFundsError';
  }
}

export class PaymentTimeoutError extends PaymentError {
  constructor(gatewayType: string, timeoutMs: number) {
    super(
      `Payment timed out after ${timeoutMs}ms`,
      gatewayType,
      { timeoutMs }
    );
    this.name = 'PaymentTimeoutError';
  }
}

export class InvalidPaymentError extends PaymentError {
  constructor(gatewayType: string, reason: string) {
    super(`Invalid payment: ${reason}`, gatewayType, { reason });
    this.name = 'InvalidPaymentError';
  }
}

export class ProductError extends CommerceError {
  constructor(message: string, code: string, details?: Record<string, unknown>) {
    super(message, code, details);
    this.name = 'ProductError';
  }
}

export class ProductNotFoundError extends ProductError {
  constructor(productId: string) {
    super(`Product not found: ${productId}`, 'PRODUCT_NOT_FOUND', { productId });
    this.name = 'ProductNotFoundError';
  }
}

export class OutOfStockError extends ProductError {
  constructor(productId: string, requested: number, available: number) {
    super(
      `Insufficient stock for product ${productId}`,
      'OUT_OF_STOCK',
      { productId, requested, available }
    );
    this.name = 'OutOfStockError';
  }
}

export class CartError extends CommerceError {
  constructor(message: string, code: string, details?: Record<string, unknown>) {
    super(message, code, details);
    this.name = 'CartError';
  }
}

export class EmptyCartError extends CartError {
  constructor() {
    super('Cannot checkout with empty cart', 'EMPTY_CART');
    this.name = 'EmptyCartError';
  }
}

export class OrderError extends CommerceError {
  constructor(message: string, code: string, details?: Record<string, unknown>) {
    super(message, code, details);
    this.name = 'OrderError';
  }
}

export class OrderNotFoundError extends OrderError {
  constructor(orderId: string) {
    super(`Order not found: ${orderId}`, 'ORDER_NOT_FOUND', { orderId });
    this.name = 'OrderNotFoundError';
  }
}

export class InvalidOrderStateError extends OrderError {
  constructor(orderId: string, currentState: string, requiredState: string) {
    super(
      `Invalid order state for ${orderId}: current=${currentState}, required=${requiredState}`,
      'INVALID_ORDER_STATE',
      { orderId, currentState, requiredState }
    );
    this.name = 'InvalidOrderStateError';
  }
}

export class CurrencyError extends CommerceError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, 'CURRENCY_ERROR', details);
    this.name = 'CurrencyError';
  }
}

export class UnsupportedCurrencyError extends CurrencyError {
  constructor(currency: string, supported: string[]) {
    super(
      `Unsupported currency: ${currency}`,
      { currency, supported }
    );
    this.name = 'UnsupportedCurrencyError';
  }
}

export class QRCodeError extends CommerceError {
  constructor(message: string, code: string, details?: Record<string, unknown>) {
    super(message, code, details);
    this.name = 'QRCodeError';
  }
}

export class InvalidQRCodeError extends QRCodeError {
  constructor(code: string, reason: string) {
    super(`Invalid QR code: ${reason}`, 'INVALID_QR_CODE', { code, reason });
    this.name = 'InvalidQRCodeError';
  }
}

export class ExpiredQRCodeError extends QRCodeError {
  constructor(code: string, expiredAt: Date) {
    super(
      `QR code expired at ${expiredAt.toISOString()}`,
      'EXPIRED_QR_CODE',
      { code, expiredAt }
    );
    this.name = 'ExpiredQRCodeError';
  }
}
