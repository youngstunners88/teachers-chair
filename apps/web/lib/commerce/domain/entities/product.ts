/**
 * Product Entity
 * 
 * Represents items or services offered by a teacher.
 * Can be one-time purchases or subscription-based.
 */

import { Money, CurrencyCode } from '../value-objects/money';

export type ProductType = 'physical' | 'digital' | 'service' | 'subscription';
export type ProductStatus = 'draft' | 'active' | 'paused' | 'archived';

export interface ProductVariant {
  id: string;
  name: string;
  sku: string;
  price: Money;
  compareAtPrice?: Money;
  inventoryQuantity?: number;
  options: Record<string, string>; // { size: 'Large', color: 'Blue' }
  imageUrl?: string;
  barcode?: string;
}

export interface ProductImage {
  id: string;
  url: string;
  altText?: string;
  position: number;
}

export interface ProductMetadata {
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
  salesCount: number;
  viewCount: number;
}

export class Product {
  private constructor(
    public readonly id: string,
    public readonly teacherId: string,
    public name: string,
    public description: string,
    public type: ProductType,
    public status: ProductStatus,
    public basePrice: Money,
    public salePrice?: Money,
    public images: ProductImage[],
    public variants: ProductVariant[],
    public categories: string[],
    public tags: string[],
    public metadata: ProductMetadata,
    public qrCodeUrl?: string,
    public isTaxable: boolean = true,
    public taxRate: number = 0,
    public allowedCurrencies: CurrencyCode[] = [],
    public customFields: Record<string, unknown> = {}
  ) {}

  static create(props: {
    id?: string;
    teacherId: string;
    name: string;
    description: string;
    type: ProductType;
    basePrice: Money;
    salePrice?: Money;
    images?: ProductImage[];
    variants?: ProductVariant[];
    categories?: string[];
    tags?: string[];
    allowedCurrencies?: CurrencyCode[];
    isTaxable?: boolean;
    taxRate?: number;
  }): Product {
    if (!props.name || props.name.length < 2) {
      throw new Error('Product name must be at least 2 characters');
    }

    if (props.basePrice.amount <= 0) {
      throw new Error('Product price must be greater than zero');
    }

    const now = new Date();

    return new Product(
      props.id || `prod_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      props.teacherId,
      props.name,
      props.description,
      props.type,
      'draft',
      props.basePrice,
      props.salePrice,
      props.images || [],
      props.variants || [],
      props.categories || [],
      props.tags || [],
      {
        createdAt: now,
        updatedAt: now,
        salesCount: 0,
        viewCount: 0,
      },
      undefined,
      props.isTaxable ?? true,
      props.taxRate ?? 0,
      props.allowedCurrencies || [],
      {}
    );
  }

  // =============================================================================
  // BUSINESS LOGIC
  // =============================================================================

  get effectivePrice(): Money {
    return this.salePrice || this.basePrice;
  }

  get isOnSale(): boolean {
    return !!this.salePrice && this.salePrice.amount < this.basePrice.amount;
  }

  get discountPercentage(): number {
    if (!this.isOnSale) return 0;
    return Math.round(
      ((this.basePrice.amount - this.salePrice!.amount) / this.basePrice.amount) * 100
    );
  }

  get isAvailable(): boolean {
    return this.status === 'active';
  }

  get hasVariants(): boolean {
    return this.variants.length > 0;
  }

  get totalInventory(): number {
    if (this.variants.length === 0) return Infinity; // Unlimited for digital/services
    return this.variants.reduce((sum, v) => sum + (v.inventoryQuantity || 0), 0);
  }

  get primaryImage(): ProductImage | undefined {
    return this.images.find(img => img.position === 0) || this.images[0];
  }

  // =============================================================================
  // ACTIONS
  // =============================================================================

  publish(): void {
    if (this.status !== 'draft') {
      throw new Error('Only draft products can be published');
    }
    this.status = 'active';
    this.metadata.publishedAt = new Date();
    this.metadata.updatedAt = new Date();
  }

  pause(): void {
    if (this.status !== 'active') {
      throw new Error('Only active products can be paused');
    }
    this.status = 'paused';
    this.metadata.updatedAt = new Date();
  }

  activate(): void {
    if (this.status !== 'paused') {
      throw new Error('Only paused products can be activated');
    }
    this.status = 'active';
    this.metadata.updatedAt = new Date();
  }

  archive(): void {
    if (this.status === 'archived') {
      throw new Error('Product is already archived');
    }
    this.status = 'archived';
    this.metadata.updatedAt = new Date();
  }

  updatePrice(newPrice: Money, isSale: boolean = false): void {
    if (isSale) {
      this.salePrice = newPrice;
    } else {
      this.basePrice = newPrice;
    }
    this.metadata.updatedAt = new Date();
  }

  addVariant(variant: ProductVariant): void {
    this.variants.push(variant);
    this.metadata.updatedAt = new Date();
  }

  removeVariant(variantId: string): void {
    this.variants = this.variants.filter(v => v.id !== variantId);
    this.metadata.updatedAt = new Date();
  }

  addImage(image: ProductImage): void {
    this.images.push(image);
    this.images.sort((a, b) => a.position - b.position);
    this.metadata.updatedAt = new Date();
  }

  recordView(): void {
    this.metadata.viewCount++;
  }

  recordSale(quantity: number = 1): void {
    this.metadata.salesCount += quantity;
    this.metadata.updatedAt = new Date();
  }

  // =============================================================================
  // QR CODE
  // =============================================================================

  generateQRCodeUrl(baseUrl: string): string {
    const params = new URLSearchParams({
      teacher: this.teacherId,
      product: this.id,
    });
    return `${baseUrl}/menu?${params.toString()}`;
  }

  // =============================================================================
  // VALIDATION
  // =============================================================================

  validateForPublishing(): string[] {
    const errors: string[] = [];

    if (!this.name || this.name.length < 2) {
      errors.push('Product name is required (min 2 characters)');
    }

    if (!this.description || this.description.length < 10) {
      errors.push('Product description is required (min 10 characters)');
    }

    if (this.basePrice.amount <= 0) {
      errors.push('Product price must be greater than zero');
    }

    if (this.images.length === 0 && this.type === 'physical') {
      errors.push('Physical products require at least one image');
    }

    if (this.hasVariants) {
      for (const variant of this.variants) {
        if (variant.price.amount <= 0) {
          errors.push(`Variant "${variant.name}" must have a price greater than zero`);
        }
      }
    }

    return errors;
  }

  // =============================================================================
  // SERIALIZATION
  // =============================================================================

  toJSON(): Record<string, unknown> {
    return {
      id: this.id,
      teacherId: this.teacherId,
      name: this.name,
      description: this.description,
      type: this.type,
      status: this.status,
      basePrice: this.basePrice.toJSON(),
      salePrice: this.salePrice?.toJSON(),
      images: this.images,
      variants: this.variants.map(v => ({
        ...v,
        price: v.price.toJSON(),
        compareAtPrice: v.compareAtPrice?.toJSON(),
      })),
      categories: this.categories,
      tags: this.tags,
      metadata: {
        ...this.metadata,
        createdAt: this.metadata.createdAt.toISOString(),
        updatedAt: this.metadata.updatedAt.toISOString(),
        publishedAt: this.metadata.publishedAt?.toISOString(),
      },
      qrCodeUrl: this.qrCodeUrl,
      isTaxable: this.isTaxable,
      taxRate: this.taxRate,
      allowedCurrencies: this.allowedCurrencies,
    };
  }
}
