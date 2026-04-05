import { PaymentGateway, FiatGateway, CryptoGateway, PaymentMethodType } from '../../application/ports/payment-gateway.port';
import { WeChatPayAdapter } from './wechat-adapter';
import { AlipayAdapter } from './alipay-adapter';
import { CryptoWalletAdapter } from './crypto-adapter';

export type GatewayType = 'wechat_pay' | 'alipay' | 'crypto_btc' | 'crypto_eth' | 'crypto_sol' | 'crypto_usdc' | 'crypto_usdt';

export class PaymentGatewayFactory {
  private static instances = new Map<GatewayType, PaymentGateway>();
  
  /**
   * Get or create a payment gateway instance
   */
  static create(type: GatewayType): PaymentGateway {
    // Return cached instance if available
    if (this.instances.has(type)) {
      return this.instances.get(type)!;
    }
    
    let gateway: PaymentGateway;
    
    switch (type) {
      case 'wechat_pay':
        gateway = new WeChatPayAdapter();
        break;
      case 'alipay':
        gateway = new AlipayAdapter();
        break;
      case 'crypto_btc':
      case 'crypto_eth':
      case 'crypto_sol':
      case 'crypto_usdc':
      case 'crypto_usdt':
        gateway = new CryptoWalletAdapter();
        break;
      default:
        throw new Error(`Unknown gateway type: ${type}`);
    }
    
    // Cache instance
    this.instances.set(type, gateway);
    return gateway;
  }
  
  /**
   * Get appropriate gateway for payment method
   */
  static forMethod(method: PaymentMethodType): PaymentGateway {
    switch (method) {
      case 'wechat_pay':
        return this.create('wechat_pay');
      case 'alipay':
        return this.create('alipay');
      case 'crypto':
        return this.create('crypto_usdc'); // Default to USDC
      case 'card':
        throw new Error('Card payments not implemented yet');
      default:
        throw new Error(`Unknown payment method: ${method}`);
    }
  }
  
  /**
   * Clear all cached instances (useful for testing)
   */
  static clearCache(): void {
    this.instances.clear();
  }
  
  /**
   * Get supported currencies for a gateway type
   */
  static getSupportedCurrencies(type: GatewayType): string[] {
    const gateway = this.create(type);
    return gateway.supportedCurrencies;
  }
  
  /**
   * Check if a gateway supports a specific currency
   */
  static supportsCurrency(type: GatewayType, currency: string): boolean {
    const gateway = this.create(type);
    return gateway.supportedCurrencies.includes(currency);
  }
}

// Export singleton instance for convenience
export const paymentGatewayFactory = PaymentGatewayFactory;
