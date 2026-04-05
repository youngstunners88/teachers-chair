/**
 * Payment Gateway Adapters
 * 
 * Concrete implementations of payment gateways.
 */

// WeChat Pay
export {
  WeChatPayAdapter,
  createWeChatPayAdapter,
  type WeChatPayConfig,
} from './wechat-pay.adapter';

// Alipay
export {
  AlipayAdapter,
  createAlipayAdapter,
  type AlipayConfig,
} from './alipay.adapter';

// Cryptocurrency
export {
  CryptoAdapter,
  createCryptoAdapter,
  type CryptoGatewayConfig,
} from './crypto.adapter';

// =============================================================================
// GATEWAY REGISTRY
// =============================================================================

import { PaymentGateway, GatewayType } from '../../application/ports/payment-gateway.port';
import { WeChatPayAdapter } from './wechat-pay.adapter';
import { AlipayAdapter } from './alipay.adapter';
import { CryptoAdapter } from './crypto.adapter';

export class PaymentGatewayRegistry {
  private gateways = new Map<GatewayType, PaymentGateway>();

  register(type: GatewayType, gateway: PaymentGateway): void {
    this.gateways.set(type, gateway);
  }

  get(type: GatewayType): PaymentGateway | undefined {
    return this.gateways.get(type);
  }

  getAll(): PaymentGateway[] {
    return Array.from(this.gateways.values());
  }

  async initializeAll(): Promise<void> {
    for (const gateway of this.gateways.values()) {
      await gateway.initialize();
    }
  }
}

// Singleton instance
export const gatewayRegistry = new PaymentGatewayRegistry();

// =============================================================================
// FACTORY
// =============================================================================

export interface GatewayConfigMap {
  wechat_pay: ConstructorParameters<typeof WeChatPayAdapter>[0];
  alipay: ConstructorParameters<typeof AlipayAdapter>[0];
  crypto: ConstructorParameters<typeof CryptoAdapter>[0];
}

export function createGateway<T extends GatewayType>(
  type: T,
  config: GatewayConfigMap[T]
): PaymentGateway {
  switch (type) {
    case 'wechat_pay':
      return new WeChatPayAdapter(config as GatewayConfigMap['wechat_pay']);
    case 'alipay':
      return new AlipayAdapter(config as GatewayConfigMap['alipay']);
    case 'crypto':
      return new CryptoAdapter(config as GatewayConfigMap['crypto']);
    default:
      throw new Error(`Unknown gateway type: ${type}`);
  }
}
