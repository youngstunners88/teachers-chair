/**
 * Order Entity
 * 
 * Represents a customer order/purchase.
 * Handles order lifecycle from creation to fulfillment.
 */

import { Money, CurrencyCode } from '../value-objects/money';
import { Product, ProductVariant } from './product';

export type OrderStatus = 
  | 'pending'      // Order created, awaiting payment
  | 'confirmed'    // Payment confirmed
  | 'processing'   // Order being prepared
  | 'fulfilled'    // Order completed
  | 'cancelled'    // Order cancelled
  | 'refunded';    // Order refunded

export type PaymentStatus = 
  | 'pending'
  | 'processing'
  | 'completed'
  | 'failed'
  | 'refunded'
  | 'partially_refunded';

export type PaymentMethod = 
  // Fiat
  | 'wechat_pay'
  | 'alipay'
  | 'bank_transfer'
  | 'credit_card'
  | 'cash'
  // Crypto
  | 'bitcoin'
  | 'ethereum'
  | 'solana'
  | 'bnb'
  | 'usdc'
  | 'usdt'
  | 'base_eth';

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  variantId?: string;
  variantName?: string;
  quantity: number;
  unitPrice: Money;
  totalPrice: Money;
  imageUrl?: string;
  metadata?: Record<string, unknown>;
}

export interface CustomerInfo {
  name: string;
  email?: string;
  phone?: string;
  wechatId?: string;
  notes?: string;
}

export interface PaymentInfo {
  method: PaymentMethod;
  currency: CurrencyCode;
  amount: Money;
  transactionId?: string;
  walletAddress?: string; // For crypto payments
  network?: string;       // For crypto: 'ethereum', 'solana', etc.
  paidAt?: Date;
  confirmedAt?: Date;
  confirmations?: number; // For crypto
}

export interface OrderTimeline {
  status: OrderStatus;
  timestamp: Date;
  note?: string;
  actor?: string;
}

export class Order {
  private constructor(
    public readonly id: string,
    public readonly teacherId: string,
    public readonly qrCodeId: string,
    public status: OrderStatus,
    public paymentStatus: PaymentStatus,
    public items: OrderItem[],
    public customer: CustomerInfo,
    public subtotal: Money,
    public taxAmount: Money,
    public discountAmount: Money,
    public total: Money,
    public currency: CurrencyCode,
    public payment?: PaymentInfo,
    public timeline: OrderTimeline[],
    public notes: string,
    public metadata: Record<string, unknown>,
    public readonly createdAt: Date,
    public updatedAt: Date
  ) {}

  static create(props: {
    id?: string;
    teacherId: string;
    qrCodeId: string;
    items: OrderItem[];
    customer: CustomerInfo;
    currency: CurrencyCode;
    notes?: string;
    metadata?: Record<string, unknown>;
  }): Order {
    if (props.items.length === 0) {
      throw new Error('Order must have at least one item');
    }

    const now = new Date();
    const subtotal = props.items.reduce(
      (sum, item) => sum.add(item.totalPrice),
      Money.zero(props.currency)
    );

    return new Order(
      props.id || `ord_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      props.teacherId,
      props.qrCodeId,
      'pending',
      'pending',
      props.items,
      props.customer,
      subtotal,
      Money.zero(props.currency),
      Money.zero(props.currency),
      subtotal,
      props.currency,
      undefined,
      [{ status: 'pending', timestamp: now }],
      props.notes || '',
      props.metadata || {},
      now,
      now
    );
  }

  // =============================================================================
  // BUSINESS LOGIC
  // =============================================================================

  get itemCount(): number {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  }

  get isPaid(): boolean {
    return this.paymentStatus === 'completed';
  }

  get canCancel(): boolean {
    return ['pending', 'confirmed'].includes(this.status);
  }

  get canRefund(): boolean {
    return ['confirmed', 'fulfilled'].includes(this.status) && this.isPaid;
  }

  // =============================================================================
  // ACTIONS
  // =============================================================================

  addTax(rate: number): void {
    if (this.status !== 'pending') {
      throw new Error('Can only add tax to pending orders');
    }
    
    const tax = this.subtotal.multiply(rate);
    this.taxAmount = tax;
    this.recalculateTotal();
    this.updatedAt = new Date();
  }

  applyDiscount(amount: Money): void {
    if (this.status !== 'pending') {
      throw new Error('Can only apply discount to pending orders');
    }
    
    if (amount.greaterThan(this.subtotal)) {
      throw new Error('Discount cannot exceed subtotal');
    }
    
    this.discountAmount = amount;
    this.recalculateTotal();
    this.updatedAt = new Date();
  }

  recordPayment(payment: PaymentInfo): void {
    if (this.paymentStatus !== 'pending') {
      throw new Error('Payment already recorded');
    }

    if (payment.amount.currency !== this.currency) {
      throw new Error('Payment currency does not match order currency');
    }

    if (Math.abs(payment.amount.amount - this.total.amount) > 0.01) {
      throw new Error('Payment amount does not match order total');
    }

    this.payment = payment;
    this.paymentStatus = 'completed';
    this.status = 'confirmed';
    this.timeline.push({
      status: 'confirmed',
      timestamp: new Date(),
      note: `Payment received via ${payment.method}`,
    });
    this.updatedAt = new Date();
  }

  confirm(): void {
    if (this.status !== 'pending') {
      throw new Error('Only pending orders can be confirmed');
    }

    if (this.paymentStatus !== 'completed') {
      throw new Error('Order must be paid before confirmation');
    }

    this.status = 'confirmed';
    this.timeline.push({
      status: 'confirmed',
      timestamp: new Date(),
    });
    this.updatedAt = new Date();
  }

  startProcessing(): void {
    if (this.status !== 'confirmed') {
      throw new Error('Only confirmed orders can be processed');
    }

    this.status = 'processing';
    this.timeline.push({
      status: 'processing',
      timestamp: new Date(),
    });
    this.updatedAt = new Date();
  }

  fulfill(): void {
    if (this.status !== 'processing') {
      throw new Error('Only processing orders can be fulfilled');
    }

    this.status = 'fulfilled';
    this.timeline.push({
      status: 'fulfilled',
      timestamp: new Date(),
    });
    this.updatedAt = new Date();
  }

  cancel(reason?: string): void {
    if (!this.canCancel) {
      throw new Error('Order cannot be cancelled');
    }

    this.status = 'cancelled';
    this.timeline.push({
      status: 'cancelled',
      timestamp: new Date(),
      note: reason,
    });
    this.updatedAt = new Date();
  }

  refund(amount?: Money, reason?: string): void {
    if (!this.canRefund) {
      throw new Error('Order cannot be refunded');
    }

    const refundAmount = amount || this.total;

    if (refundAmount.greaterThan(this.total)) {
      throw new Error('Refund amount cannot exceed order total');
    }

    if (refundAmount.equals(this.total)) {
      this.paymentStatus = 'refunded';
      this.status = 'refunded';
    } else {
      this.paymentStatus = 'partially_refunded';
    }

    this.timeline.push({
      status: this.status as OrderStatus,
      timestamp: new Date(),
      note: `Refund of ${refundAmount.format()}: ${reason}`,
    });
    this.updatedAt = new Date();
  }

  // =============================================================================
  // PRIVATE HELPERS
  // =============================================================================

  private recalculateTotal(): void {
    this.total = this.subtotal
      .add(this.taxAmount)
      .subtract(this.discountAmount);
  }

  // =============================================================================
  // SERIALIZATION
  // =============================================================================

  toJSON(): Record<string, unknown> {
    return {
      id: this.id,
      teacherId: this.teacherId,
      qrCodeId: this.qrCodeId,
      status: this.status,
      paymentStatus: this.paymentStatus,
      items: this.items.map(item => ({
        ...item,
        unitPrice: item.unitPrice.toJSON(),
        totalPrice: item.totalPrice.toJSON(),
      })),
      customer: this.customer,
      subtotal: this.subtotal.toJSON(),
      taxAmount: this.taxAmount.toJSON(),
      discountAmount: this.discountAmount.toJSON(),
      total: this.total.toJSON(),
      currency: this.currency,
      payment: this.payment ? {
        ...this.payment,
        amount: this.payment.amount.toJSON(),
        paidAt: this.payment.paidAt?.toISOString(),
        confirmedAt: this.payment.confirmedAt?.toISOString(),
      } : undefined,
      timeline: this.timeline.map(t => ({
        ...t,
        timestamp: t.timestamp.toISOString(),
      })),
      notes: this.notes,
      metadata: this.metadata,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString(),
    };
  }
}
