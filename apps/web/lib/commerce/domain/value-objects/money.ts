/**
 * Money Value Object
 * 
 * Represents monetary values with currency information.
 * Supports both fiat and cryptocurrencies.
 */

export type CurrencyCode = 
  // Fiat
  | 'USD' | 'CNY' | 'EUR' | 'GBP' | 'JPY' | 'KRW' | 'SGD' | 'HKD' | 'AUD' | 'CAD'
  // Crypto
  | 'BTC' | 'ETH' | 'SOL' | 'BNB' | 'USDC' | 'USDT' | 'BASE';

export type CurrencyType = 'fiat' | 'crypto';

export interface Currency {
  code: CurrencyCode;
  type: CurrencyType;
  name: string;
  symbol: string;
  decimals: number;
  icon?: string;
  networks?: string[]; // For crypto: ['ethereum', 'solana', 'bsc']
}

export const CURRENCIES: Record<CurrencyCode, Currency> = {
  // Fiat
  USD: { code: 'USD', type: 'fiat', name: 'US Dollar', symbol: '$', decimals: 2 },
  CNY: { code: 'CNY', type: 'fiat', name: 'Chinese Yuan', symbol: '¥', decimals: 2 },
  EUR: { code: 'EUR', type: 'fiat', name: 'Euro', symbol: '€', decimals: 2 },
  GBP: { code: 'GBP', type: 'fiat', name: 'British Pound', symbol: '£', decimals: 2 },
  JPY: { code: 'JPY', type: 'fiat', name: 'Japanese Yen', symbol: '¥', decimals: 0 },
  KRW: { code: 'KRW', type: 'fiat', name: 'Korean Won', symbol: '₩', decimals: 0 },
  SGD: { code: 'SGD', type: 'fiat', name: 'Singapore Dollar', symbol: 'S$', decimals: 2 },
  HKD: { code: 'HKD', type: 'fiat', name: 'Hong Kong Dollar', symbol: 'HK$', decimals: 2 },
  AUD: { code: 'AUD', type: 'fiat', name: 'Australian Dollar', symbol: 'A$', decimals: 2 },
  CAD: { code: 'CAD', type: 'fiat', name: 'Canadian Dollar', symbol: 'C$', decimals: 2 },
  
  // Crypto
  BTC: { 
    code: 'BTC', 
    type: 'crypto', 
    name: 'Bitcoin', 
    symbol: '₿', 
    decimals: 8,
    networks: ['bitcoin']
  },
  ETH: { 
    code: 'ETH', 
    type: 'crypto', 
    name: 'Ethereum', 
    symbol: 'Ξ', 
    decimals: 18,
    networks: ['ethereum']
  },
  SOL: { 
    code: 'SOL', 
    type: 'crypto', 
    name: 'Solana', 
    symbol: '◎', 
    decimals: 9,
    networks: ['solana']
  },
  BNB: { 
    code: 'BNB', 
    type: 'crypto', 
    name: 'BNB', 
    symbol: 'BNB', 
    decimals: 18,
    networks: ['bsc']
  },
  USDC: { 
    code: 'USDC', 
    type: 'crypto', 
    name: 'USD Coin', 
    symbol: 'USDC', 
    decimals: 6,
    networks: ['ethereum', 'solana', 'bsc', 'base']
  },
  USDT: { 
    code: 'USDT', 
    type: 'crypto', 
    name: 'Tether', 
    symbol: 'USDT', 
    decimals: 6,
    networks: ['ethereum', 'solana', 'bsc']
  },
  BASE: { 
    code: 'BASE', 
    type: 'crypto', 
    name: 'Base ETH', 
    symbol: 'ETH', 
    decimals: 18,
    networks: ['base']
  },
};

export class Money {
  constructor(
    public readonly amount: number,
    public readonly currency: CurrencyCode
  ) {
    if (amount < 0) {
      throw new Error('Money amount cannot be negative');
    }
  }

  static zero(currency: CurrencyCode): Money {
    return new Money(0, currency);
  }

  static fromString(amount: string, currency: CurrencyCode): Money {
    const parsed = parseFloat(amount);
    if (isNaN(parsed)) {
      throw new Error('Invalid amount string');
    }
    return new Money(parsed, currency);
  }

  get currencyInfo(): Currency {
    return CURRENCIES[this.currency];
  }

  get isCrypto(): boolean {
    return this.currencyInfo.type === 'crypto';
  }

  get isFiat(): boolean {
    return this.currencyInfo.type === 'fiat';
  }

  add(other: Money): Money {
    if (this.currency !== other.currency) {
      throw new Error('Cannot add money with different currencies');
    }
    return new Money(this.amount + other.amount, this.currency);
  }

  subtract(other: Money): Money {
    if (this.currency !== other.currency) {
      throw new Error('Cannot subtract money with different currencies');
    }
    const result = this.amount - other.amount;
    if (result < 0) {
      throw new Error('Result cannot be negative');
    }
    return new Money(result, this.currency);
  }

  multiply(factor: number): Money {
    if (factor < 0) {
      throw new Error('Cannot multiply by negative factor');
    }
    return new Money(this.amount * factor, this.currency);
  }

  equals(other: Money): boolean {
    return this.currency === other.currency && this.amount === other.amount;
  }

  greaterThan(other: Money): boolean {
    if (this.currency !== other.currency) {
      throw new Error('Cannot compare money with different currencies');
    }
    return this.amount > other.amount;
  }

  format(locale?: string): string {
    const currency = this.currencyInfo;
    
    if (this.isCrypto) {
      // Crypto formatting
      const decimals = this.amount < 0.001 ? 8 : 6;
      return `${currency.symbol} ${this.amount.toFixed(decimals)}`;
    }
    
    // Fiat formatting
    return new Intl.NumberFormat(locale || 'en-US', {
      style: 'currency',
      currency: this.currency,
    }).format(this.amount);
  }

  toJSON(): { amount: number; currency: CurrencyCode } {
    return {
      amount: this.amount,
      currency: this.currency,
    };
  }

  toString(): string {
    return `${this.currency} ${this.amount}`;
  }
}

// =============================================================================
// EXCHANGE RATE UTILITIES
// =============================================================================

export interface ExchangeRate {
  from: CurrencyCode;
  to: CurrencyCode;
  rate: number;
  timestamp: number;
}

export function convertMoney(money: Money, toCurrency: CurrencyCode, rate: number): Money {
  const convertedAmount = money.amount * rate;
  return new Money(convertedAmount, toCurrency);
}

export function getSupportedCurrencies(type?: CurrencyType): Currency[] {
  return Object.values(CURRENCIES).filter(c => !type || c.type === type);
}

export function getCryptoCurrencies(): Currency[] {
  return getSupportedCurrencies('crypto');
}

export function getFiatCurrencies(): Currency[] {
  return getSupportedCurrencies('fiat');
}
