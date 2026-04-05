/**
 * QR Code Entity
 * 
 * Represents a scannable QR code that links to a teacher's menu/catalog.
 * Can be linked to specific products, categories, or the full catalog.
 */

import { Money, CurrencyCode } from '../value-objects/money';

export type QRCodeType = 'catalog' | 'product' | 'category' | 'custom';
export type QRCodeStatus = 'active' | 'paused' | 'expired';

export interface QRCodeStyle {
  foregroundColor: string;
  backgroundColor: string;
  logoUrl?: string;
  size: number;
  includeFrame: boolean;
  frameText?: string;
}

export interface QRCodeAnalytics {
  scanCount: number;
  uniqueScanners: number;
  conversionCount: number;
  totalRevenue: Money;
  lastScannedAt?: Date;
}

export class QRCode {
  private constructor(
    public readonly id: string,
    public readonly teacherId: string,
    public type: QRCodeType,
    public status: QRCodeStatus,
    public name: string,
    public code: string, // The actual QR code data/string
    public imageUrl: string,
    public targetId?: string, // Product ID or Category ID if applicable
    public allowedCurrencies: CurrencyCode[],
    public style: QRCodeStyle,
    public expiresAt?: Date,
    public analytics: QRCodeAnalytics,
    public metadata: Record<string, unknown>,
    public readonly createdAt: Date,
    public updatedAt: Date
  ) {}

  static create(props: {
    id?: string;
    teacherId: string;
    type: QRCodeType;
    name: string;
    targetId?: string;
    allowedCurrencies?: CurrencyCode[];
    style?: Partial<QRCodeStyle>;
    expiresAt?: Date;
    baseUrl: string;
  }): QRCode {
    const now = new Date();
    const id = props.id || `qr_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Generate the QR code URL
    const code = QRCode.generateCode(props.baseUrl, id, props.teacherId, props.type, props.targetId);
    
    // Default style
    const style: QRCodeStyle = {
      foregroundColor: '#000000',
      backgroundColor: '#FFFFFF',
      size: 512,
      includeFrame: true,
      ...props.style,
    };

    return new QRCode(
      id,
      props.teacherId,
      props.type,
      'active',
      props.name,
      code,
      '', // imageUrl will be generated separately
      props.targetId,
      props.allowedCurrencies || [],
      style,
      props.expiresAt,
      {
        scanCount: 0,
        uniqueScanners: 0,
        conversionCount: 0,
        totalRevenue: Money.zero('USD'),
      },
      {},
      now,
      now
    );
  }

  // =============================================================================
  // CODE GENERATION
  // =============================================================================

  static generateCode(
    baseUrl: string,
    qrId: string,
    teacherId: string,
    type: QRCodeType,
    targetId?: string
  ): string {
    const params = new URLSearchParams({
      t: teacherId,
      q: qrId,
      type,
    });

    if (targetId) {
      params.set('target', targetId);
    }

    return `${baseUrl}/order?${params.toString()}`;
  }

  static generateShortCode(): string {
    // Generate a short, readable code for manual entry
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Excluding confusing chars
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
      if (i === 3) code += '-'; // Add separator: XXXX-XXXX
    }
    return code;
  }

  // =============================================================================
  // URL GENERATION
  // =============================================================================

  getPublicUrl(baseUrl: string): string {
    return `${baseUrl}/menu/${this.id}`;
  }

  getOrderUrl(baseUrl: string): string {
    const params = new URLSearchParams({
      t: this.teacherId,
      q: this.id,
    });
    return `${baseUrl}/order?${params.toString()}`;
  }

  // =============================================================================
  // BUSINESS LOGIC
  // =============================================================================

  get isExpired(): boolean {
    if (!this.expiresAt) return false;
    return new Date() > this.expiresAt;
  }

  get isActive(): boolean {
    return this.status === 'active' && !this.isExpired;
  }

  get conversionRate(): number {
    if (this.analytics.scanCount === 0) return 0;
    return (this.analytics.conversionCount / this.analytics.scanCount) * 100;
  }

  // =============================================================================
  // ACTIONS
  // =============================================================================

  activate(): void {
    if (this.status === 'expired' || this.isExpired) {
      throw new Error('Cannot activate expired QR code');
    }
    this.status = 'active';
    this.updatedAt = new Date();
  }

  pause(): void {
    if (this.status !== 'active') {
      throw new Error('Only active QR codes can be paused');
    }
    this.status = 'paused';
    this.updatedAt = new Date();
  }

  expire(): void {
    this.status = 'expired';
    this.updatedAt = new Date();
  }

  recordScan(scannerId?: string): void {
    this.analytics.scanCount++;
    if (scannerId) {
      // Would check uniqueness in real implementation
      this.analytics.uniqueScanners++;
    }
    this.analytics.lastScannedAt = new Date();
    this.updatedAt = new Date();
  }

  recordConversion(amount: Money): void {
    this.analytics.conversionCount++;
    this.analytics.totalRevenue = this.analytics.totalRevenue.add(amount);
    this.updatedAt = new Date();
  }

  updateStyle(style: Partial<QRCodeStyle>): void {
    this.style = { ...this.style, ...style };
    this.updatedAt = new Date();
  }

  extendExpiration(newDate: Date): void {
    if (newDate <= new Date()) {
      throw new Error('New expiration date must be in the future');
    }
    this.expiresAt = newDate;
    if (this.status === 'expired') {
      this.status = 'active';
    }
    this.updatedAt = new Date();
  }

  // =============================================================================
  // SERIALIZATION
  // =============================================================================

  toJSON(): Record<string, unknown> {
    return {
      id: this.id,
      teacherId: this.teacherId,
      type: this.type,
      status: this.status,
      name: this.name,
      code: this.code,
      imageUrl: this.imageUrl,
      targetId: this.targetId,
      allowedCurrencies: this.allowedCurrencies,
      style: this.style,
      expiresAt: this.expiresAt?.toISOString(),
      analytics: {
        ...this.analytics,
        totalRevenue: this.analytics.totalRevenue.toJSON(),
        lastScannedAt: this.analytics.lastScannedAt?.toISOString(),
      },
      metadata: this.metadata,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString(),
    };
  }
}
