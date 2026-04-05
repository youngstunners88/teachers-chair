/**
 * Order Service
 * 
 * Application service for managing orders.
 * Orchestrates domain entities and external services.
 */

import { Order, OrderItem, CustomerInfo, PaymentInfo, PaymentMethod } from '../../domain/entities/order';
import { Product } from '../../domain/entities/product';
import { QRCode } from '../../domain/entities/qr-code';
import { Money, CurrencyCode } from '../../domain/value-objects/money';
import { PaymentGateway, PaymentRequest } from '../ports/payment-gateway.port';

export interface CreateOrderRequest {
  teacherId: string;
  qrCodeId: string;
  items: {
    productId: string;
    variantId?: string;
    quantity: number;
  }[];
  customer: CustomerInfo;
  currency: CurrencyCode;
  notes?: string;
}

export interface PaymentOrderRequest {
  orderId: string;
  method: PaymentMethod;
  gateway: PaymentGateway;
  returnUrl?: string;
}

export class OrderService {
  private productRepository: ProductRepository;
  private orderRepository: OrderRepository;
  private qrCodeRepository: QRCodeRepository;

  constructor(
    productRepository: ProductRepository,
    orderRepository: OrderRepository,
    qrCodeRepository: QRCodeRepository
  ) {
    this.productRepository = productRepository;
    this.orderRepository = orderRepository;
    this.qrCodeRepository = qrCodeRepository;
  }

  // =============================================================================
  // ORDER CREATION
  // =============================================================================

  async createOrder(request: CreateOrderRequest): Promise<Order> {
    // Validate QR code
    const qrCode = await this.qrCodeRepository.findById(request.qrCodeId);
    if (!qrCode || !qrCode.isActive) {
      throw new Error('Invalid or inactive QR code');
    }

    // Build order items from products
    const orderItems: OrderItem[] = [];
    
    for (const item of request.items) {
      const product = await this.productRepository.findById(item.productId);
      if (!product || !product.isAvailable) {
        throw new Error(`Product ${item.productId} not available`);
      }

      let unitPrice = product.effectivePrice;
      let variantName: string | undefined;

      // Handle variant
      if (item.variantId) {
        const variant = product.variants.find(v => v.id === item.variantId);
        if (!variant) {
          throw new Error(`Variant ${item.variantId} not found`);
        }
        unitPrice = variant.price;
        variantName = variant.name;
      }

      // Check currency support
      if (product.allowedCurrencies.length > 0 && 
          !product.allowedCurrencies.includes(request.currency)) {
        throw new Error(`Product does not support ${request.currency}`);
      }

      // Convert price if needed
      let finalPrice = unitPrice;
      if (unitPrice.currency !== request.currency) {
        // Would need exchange rate service here
        finalPrice = new Money(unitPrice.amount, request.currency);
      }

      orderItems.push({
        id: `item_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        productId: product.id,
        productName: product.name,
        variantId: item.variantId,
        variantName,
        quantity: item.quantity,
        unitPrice: finalPrice,
        totalPrice: finalPrice.multiply(item.quantity),
        imageUrl: product.primaryImage?.url,
      });
    }

    // Create order
    const order = Order.create({
      teacherId: request.teacherId,
      qrCodeId: request.qrCodeId,
      items: orderItems,
      customer: request.customer,
      currency: request.currency,
      notes: request.notes,
    });

    // Apply taxes
    const taxRate = 0.1; // 10% tax - would come from config
    order.addTax(taxRate);

    // Save order
    await this.orderRepository.save(order);

    // Update QR code analytics
    qrCode.recordScan();
    await this.qrCodeRepository.save(qrCode);

    return order;
  }

  // =============================================================================
  // PAYMENT PROCESSING
  // =============================================================================

  async processPayment(request: PaymentOrderRequest): Promise<{ order: Order; paymentUrl?: string }> {
    const order = await this.orderRepository.findById(request.orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    if (order.status !== 'pending') {
      throw new Error('Order is not pending payment');
    }

    // Create payment request
    const paymentRequest: PaymentRequest = {
      orderId: order.id,
      amount: order.total,
      method: request.method,
      description: `Order #${order.id.slice(-8)}`,
      customerInfo: {
        name: order.customer.name,
        email: order.customer.email,
        phone: order.customer.phone,
      },
      returnUrl: request.returnUrl,
    };

    // Process payment through gateway
    const paymentResponse = await request.gateway.createPayment(paymentRequest);

    if (!paymentResponse.success) {
      throw new Error(paymentResponse.error?.message || 'Payment failed');
    }

    // For redirect-based payments (WeChat, Alipay)
    if (paymentResponse.redirectUrl || paymentResponse.qrCodeUrl) {
      return {
        order,
        paymentUrl: paymentResponse.redirectUrl || paymentResponse.qrCodeUrl,
      };
    }

    // For immediate payments
    if (paymentResponse.status === 'completed') {
      const paymentInfo: PaymentInfo = {
        method: request.method,
        currency: order.currency,
        amount: order.total,
        transactionId: paymentResponse.transactionId,
        paidAt: paymentResponse.paidAt,
      };

      order.recordPayment(paymentInfo);
      await this.orderRepository.save(order);

      // Update QR code conversion
      const qrCode = await this.qrCodeRepository.findById(order.qrCodeId);
      if (qrCode) {
        qrCode.recordConversion(order.total);
        await this.qrCodeRepository.save(qrCode);
      }
    }

    return { order };
  }

  // =============================================================================
  // ORDER MANAGEMENT
  // =============================================================================

  async confirmOrder(orderId: string): Promise<Order> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    order.confirm();
    await this.orderRepository.save(order);

    return order;
  }

  async fulfillOrder(orderId: string): Promise<Order> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    order.fulfill();
    await this.orderRepository.save(order);

    return order;
  }

  async cancelOrder(orderId: string, reason?: string): Promise<Order> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    // If order is paid, process refund
    if (order.isPaid && order.payment?.transactionId) {
      // Would need to get gateway from somewhere
      // await gateway.processRefund({
      //   originalTransactionId: order.payment.transactionId,
      //   amount: order.total,
      //   reason,
      // });
    }

    order.cancel(reason);
    await this.orderRepository.save(order);

    return order;
  }

  // =============================================================================
  // QUERIES
  // =============================================================================

  async getOrderById(orderId: string): Promise<Order | null> {
    return this.orderRepository.findById(orderId);
  }

  async getTeacherOrders(teacherId: string, options?: {
    status?: string;
    from?: Date;
    to?: Date;
    limit?: number;
    offset?: number;
  }): Promise<Order[]> {
    return this.orderRepository.findByTeacher(teacherId, options);
  }

  async getTeacherRevenue(teacherId: string, period: 'day' | 'week' | 'month'): Promise<{
    total: Money;
    orderCount: number;
    currency: CurrencyCode;
  }> {
    const orders = await this.orderRepository.findByTeacher(teacherId, {
      status: 'fulfilled',
    });

    const now = new Date();
    let startDate: Date;

    switch (period) {
      case 'day':
        startDate = new Date(now.setDate(now.getDate() - 1));
        break;
      case 'week':
        startDate = new Date(now.setDate(now.getDate() - 7));
        break;
      case 'month':
        startDate = new Date(now.setMonth(now.getMonth() - 1));
        break;
    }

    const filteredOrders = orders.filter(o => 
      o.createdAt >= startDate && o.paymentStatus === 'completed'
    );

    const total = filteredOrders.reduce(
      (sum, o) => sum.add(o.total),
      Money.zero('USD') // Would need to handle multiple currencies
    );

    return {
      total,
      orderCount: filteredOrders.length,
      currency: 'USD' as CurrencyCode,
    };
  }
}

// =============================================================================
// REPOSITORY INTERFACES (would be in domain)
// =============================================================================

interface ProductRepository {
  findById(id: string): Promise<Product | null>;
  findByTeacher(teacherId: string): Promise<Product[]>;
  save(product: Product): Promise<void>;
}

interface OrderRepository {
  findById(id: string): Promise<Order | null>;
  findByTeacher(teacherId: string, options?: unknown): Promise<Order[]>;
  save(order: Order): Promise<void>;
}

interface QRCodeRepository {
  findById(id: string): Promise<QRCode | null>;
  save(qrCode: QRCode): Promise<void>;
}
