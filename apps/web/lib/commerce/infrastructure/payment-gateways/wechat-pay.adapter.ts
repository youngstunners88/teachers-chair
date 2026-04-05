/**
 * WeChat Pay Adapter
 * 
 * Implementation of WeChat Pay for Chinese customers.
 * Supports both QR code payments and native app payments.
 */

import {
  PaymentRequest,
  PaymentResponse,
  PaymentConfirmation,
  RefundRequest,
  RefundResponse,
  FiatGateway,
  BankTransferDetails,
  WithdrawalRequest,
  WithdrawalResponse,
  WalletBalance,
} from '../../application/ports/payment-gateway.port';
import { Money, CurrencyCode } from '../../domain/value-objects/money';

export interface WeChatPayConfig {
  appId: string;
  mchId: string; // Merchant ID
  apiKey: string;
  apiEndpoint: string;
  notifyUrl: string; // Webhook URL
}

export class WeChatPayAdapter implements FiatGateway {
  readonly id = 'wechat_pay';
  readonly name = 'WeChat Pay';
  readonly type = 'fiat' as const;
  readonly supportedMethods = ['wechat_pay'] as const;
  readonly supportedCurrencies: CurrencyCode[] = ['CNY', 'USD', 'HKD'];

  private config: WeChatPayConfig;
  private isInitialized = false;

  constructor(config: WeChatPayConfig) {
    this.config = config;
  }

  async initialize(): Promise<void> {
    // Validate configuration
    if (!this.config.appId || !this.config.mchId || !this.config.apiKey) {
      throw new Error('WeChat Pay configuration incomplete');
    }
    this.isInitialized = true;
  }

  isAvailable(): boolean {
    return this.isInitialized;
  }

  // =============================================================================
  // PAYMENT CREATION
  // =============================================================================

  async createPayment(request: PaymentRequest): Promise<PaymentResponse> {
    if (!this.isInitialized) {
      throw new Error('WeChat Pay not initialized');
    }

    try {
      // Generate unique transaction ID
      const transactionId = `WX${Date.now()}${Math.random().toString(36).substr(2, 6)}`;

      // Create payment parameters
      const params = {
        appid: this.config.appId,
        mch_id: this.config.mchId,
        nonce_str: this.generateNonce(),
        body: request.description,
        out_trade_no: request.orderId,
        total_fee: this.convertToCents(request.amount),
        spbill_create_ip: '127.0.0.1', // Should be client's IP
        notify_url: this.config.notifyUrl,
        trade_type: 'NATIVE', // QR code payment
        product_id: request.orderId,
      };

      // Sign the request
      const sign = this.generateSignature(params);

      // Call WeChat API (mock for now)
      const response = await this.callWeChatAPI('pay/unifiedorder', {
        ...params,
        sign,
      });

      if (response.return_code === 'SUCCESS' && response.result_code === 'SUCCESS') {
        return {
          success: true,
          status: 'pending',
          transactionId,
          qrCodeUrl: response.code_url, // QR code for scanning
        };
      } else {
        return {
          success: false,
          status: 'failed',
          error: {
            code: response.err_code || 'UNKNOWN',
            message: response.err_code_des || 'Payment creation failed',
          },
        };
      }
    } catch (error) {
      return {
        success: false,
        status: 'failed',
        error: {
          code: 'SYSTEM_ERROR',
          message: error instanceof Error ? error.message : 'Unknown error',
        },
      };
    }
  }

  // =============================================================================
  // PAYMENT CONFIRMATION
  // =============================================================================

  async confirmPayment(transactionId: string): Promise<PaymentConfirmation> {
    try {
      const params = {
        appid: this.config.appId,
        mch_id: this.config.mchId,
        nonce_str: this.generateNonce(),
        out_trade_no: transactionId,
      };

      const sign = this.generateSignature(params);
      const response = await this.callWeChatAPI('pay/orderquery', {
        ...params,
        sign,
      });

      if (response.return_code === 'SUCCESS') {
        const status = this.mapWeChatStatus(response.trade_state);
        
        return {
          transactionId,
          orderId: response.out_trade_no,
          status,
          amount: Money.fromString(
            (parseInt(response.total_fee) / 100).toString(),
            'CNY'
          ),
          paidAt: status === 'completed' ? new Date() : undefined,
        };
      }

      throw new Error('Query failed');
    } catch (error) {
      throw new Error(`Failed to confirm payment: ${error}`);
    }
  }

  async checkPaymentStatus(transactionId: string): Promise<PaymentConfirmation> {
    return this.confirmPayment(transactionId);
  }

  async cancelPayment(transactionId: string): Promise<boolean> {
    try {
      const params = {
        appid: this.config.appId,
        mch_id: this.config.mchId,
        nonce_str: this.generateNonce(),
        out_trade_no: transactionId,
      };

      const sign = this.generateSignature(params);
      const response = await this.callWeChatAPI('pay/closeorder', {
        ...params,
        sign,
      });

      return response.return_code === 'SUCCESS';
    } catch {
      return false;
    }
  }

  // =============================================================================
  // REFUNDS
  // =============================================================================

  async processRefund(request: RefundRequest): Promise<RefundResponse> {
    try {
      const params = {
        appid: this.config.appId,
        mch_id: this.config.mchId,
        nonce_str: this.generateNonce(),
        out_trade_no: request.originalTransactionId,
        out_refund_no: `REF${Date.now()}`,
        total_fee: this.convertToCents(request.amount),
        refund_fee: this.convertToCents(request.amount),
        refund_desc: request.reason || 'Customer refund',
      };

      const sign = this.generateSignature(params);
      const response = await this.callWeChatAPI('secapi/pay/refund', {
        ...params,
        sign,
      });

      if (response.return_code === 'SUCCESS' && response.result_code === 'SUCCESS') {
        return {
          success: true,
          refundId: response.refund_id,
          status: 'completed',
          refundedAt: new Date(),
        };
      } else {
        return {
          success: false,
          status: 'failed',
          error: {
            code: response.err_code || 'REFUND_FAILED',
            message: response.err_code_des || 'Refund failed',
          },
        };
      }
    } catch (error) {
      return {
        success: false,
        status: 'failed',
        error: {
          code: 'SYSTEM_ERROR',
          message: error instanceof Error ? error.message : 'Unknown error',
        },
      };
    }
  }

  // =============================================================================
  // WEBHOOK HANDLING
  // =============================================================================

  verifyWebhook(payload: unknown, signature: string): boolean {
    // Verify WeChat webhook signature
    const data = payload as Record<string, string>;
    const expectedSign = this.generateSignature(data);
    return expectedSign === signature;
  }

  parseWebhook(payload: unknown): PaymentConfirmation {
    const data = payload as Record<string, string>;
    
    return {
      transactionId: data.transaction_id,
      orderId: data.out_trade_no,
      status: data.result_code === 'SUCCESS' ? 'completed' : 'failed',
      amount: Money.fromString(
        (parseInt(data.total_fee) / 100).toString(),
        'CNY'
      ),
      paidAt: new Date(),
    };
  }

  // =============================================================================
  // WITHDRAWAL (For teacher payouts)
  // =============================================================================

  async requestWithdrawal(request: WithdrawalRequest): Promise<WithdrawalResponse> {
    // WeChat Pay doesn't support direct withdrawals to personal accounts
    // This would typically be done via partner transfers
    return {
      success: false,
      error: {
        code: 'NOT_SUPPORTED',
        message: 'Direct withdrawals not supported via WeChat Pay. Use bank transfer instead.',
      },
    };
  }

  async getWithdrawalStatus(withdrawalId: string): Promise<WithdrawalResponse> {
    return {
      success: false,
      error: {
        code: 'NOT_SUPPORTED',
        message: 'Withdrawal status tracking not supported',
      },
    };
  }

  async getBalance(): Promise<WalletBalance[]> {
    // This would require querying WeChat merchant balance
    return [
      {
        currency: 'CNY',
        available: Money.zero('CNY'),
        pending: Money.zero('CNY'),
        reserved: Money.zero('CNY'),
      },
    ];
  }

  getBankTransferDetails(currency: CurrencyCode): BankTransferDetails {
    throw new Error('WeChat Pay does not support bank transfers');
  }

  // =============================================================================
  // PRIVATE HELPERS
  // =============================================================================

  private generateNonce(): string {
    return Math.random().toString(36).substring(2, 15) +
           Math.random().toString(36).substring(2, 15);
  }

  private convertToCents(money: Money): number {
    // Convert to smallest currency unit (cents/fen)
    return Math.round(money.amount * 100);
  }

  private generateSignature(params: Record<string, string>): string {
    // Sort parameters and create signature string
    const sorted = Object.keys(params)
      .filter(key => key !== 'sign' && params[key] !== undefined && params[key] !== '')
      .sort()
      .map(key => `${key}=${params[key]}`)
      .join('&');

    const stringSignTemp = `${sorted}&key=${this.config.apiKey}`;
    
    // MD5 hash (in production, use proper crypto library)
    // This is a placeholder
    return this.md5(stringSignTemp).toUpperCase();
  }

  private async callWeChatAPI(endpoint: string, params: Record<string, string>): Promise<Record<string, string>> {
    const response = await fetch(`${this.config.apiEndpoint}/${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/xml',
      },
      body: this.buildXML(params),
    });

    const xml = await response.text();
    return this.parseXML(xml);
  }

  private buildXML(params: Record<string, string>): string {
    const xml = Object.entries(params)
      .map(([key, value]) => `<${key}><![CDATA[${value}]]></${key}>`)
      .join('');
    return `<xml>${xml}</xml>`;
  }

  private parseXML(xml: string): Record<string, string> {
    // Simple XML parsing (use proper library in production)
    const result: Record<string, string> = {};
    const regex = /<(\w+)><!\[CDATA\[(.*?)\]\]><\/\w+>/g;
    let match;
    while ((match = regex.exec(xml)) !== null) {
      result[match[1]] = match[2];
    }
    return result;
  }

  private md5(input: string): string {
    // Placeholder - use proper MD5 implementation
    return input; // This should be replaced with actual MD5
  }

  private mapWeChatStatus(tradeState: string): 'pending' | 'completed' | 'failed' {
    const statusMap: Record<string, 'pending' | 'completed' | 'failed'> = {
      SUCCESS: 'completed',
      REFUND: 'completed',
      NOTPAY: 'pending',
      CLOSED: 'failed',
      REVOKED: 'failed',
      USERPAYING: 'pending',
      PAYERROR: 'failed',
    };
    return statusMap[tradeState] || 'pending';
  }
}

// Factory function
export function createWeChatPayAdapter(config: WeChatPayConfig): WeChatPayAdapter {
  return new WeChatPayAdapter(config);
}
