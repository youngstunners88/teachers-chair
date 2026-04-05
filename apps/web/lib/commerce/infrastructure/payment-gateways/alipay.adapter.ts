/**
 * Alipay Adapter
 * 
 * Implementation of Alipay for Chinese and international customers.
 * Supports QR code, web, and mobile payments.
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

export interface AlipayConfig {
  appId: string;
  privateKey: string;
  alipayPublicKey: string;
  gatewayUrl: string;
  notifyUrl: string;
  returnUrl: string;
  signType: 'RSA2' | 'RSA';
}

export class AlipayAdapter implements FiatGateway {
  readonly id = 'alipay';
  readonly name = 'Alipay';
  readonly type = 'fiat' as const;
  readonly supportedMethods = ['alipay'] as const;
  readonly supportedCurrencies: CurrencyCode[] = ['CNY', 'USD', 'EUR', 'GBP', 'JPY', 'HKD', 'SGD', 'AUD', 'CAD'];

  private config: AlipayConfig;
  private isInitialized = false;

  constructor(config: AlipayConfig) {
    this.config = config;
  }

  async initialize(): Promise<void> {
    if (!this.config.appId || !this.config.privateKey) {
      throw new Error('Alipay configuration incomplete');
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
      throw new Error('Alipay not initialized');
    }

    try {
      const bizContent = {
        out_trade_no: request.orderId,
        total_amount: request.amount.amount.toFixed(2),
        subject: request.description,
        product_code: 'FACE_TO_FACE_PAYMENT', // For QR code
        qr_code_timeout_express: '30m',
      };

      const params = this.buildRequestParams('alipay.trade.precreate', bizContent);
      const sign = this.generateSignature(params);

      const response = await this.callAlipayAPI({ ...params, sign });

      if (response.alipay_trade_precreate_response?.code === '10000') {
        return {
          success: true,
          status: 'pending',
          transactionId: request.orderId,
          qrCodeUrl: response.alipay_trade_precreate_response.qr_code,
        };
      } else {
        return {
          success: false,
          status: 'failed',
          error: {
            code: response.alipay_trade_precreate_response?.code || 'UNKNOWN',
            message: response.alipay_trade_precreate_response?.msg || 'Payment creation failed',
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
      const bizContent = {
        out_trade_no: transactionId,
      };

      const params = this.buildRequestParams('alipay.trade.query', bizContent);
      const sign = this.generateSignature(params);

      const response = await this.callAlipayAPI({ ...params, sign });
      const result = response.alipay_trade_query_response;

      if (result?.code === '10000') {
        const status = this.mapAlipayStatus(result.trade_status);
        
        return {
          transactionId: result.trade_no,
          orderId: result.out_trade_no,
          status,
          amount: Money.fromString(result.total_amount, result.currency || 'CNY'),
          paidAt: status === 'completed' ? new Date() : undefined,
        };
      }

      throw new Error(result?.msg || 'Query failed');
    } catch (error) {
      throw new Error(`Failed to confirm payment: ${error}`);
    }
  }

  async checkPaymentStatus(transactionId: string): Promise<PaymentConfirmation> {
    return this.confirmPayment(transactionId);
  }

  async cancelPayment(transactionId: string): Promise<boolean> {
    try {
      const bizContent = {
        out_trade_no: transactionId,
      };

      const params = this.buildRequestParams('alipay.trade.close', bizContent);
      const sign = this.generateSignature(params);

      const response = await this.callAlipayAPI({ ...params, sign });
      return response.alipay_trade_close_response?.code === '10000';
    } catch {
      return false;
    }
  }

  // =============================================================================
  // REFUNDS
  // =============================================================================

  async processRefund(request: RefundRequest): Promise<RefundResponse> {
    try {
      const bizContent = {
        out_trade_no: request.originalTransactionId,
        refund_amount: request.amount.amount.toFixed(2),
        refund_reason: request.reason || 'Customer refund',
        out_request_no: `REF${Date.now()}`,
      };

      const params = this.buildRequestParams('alipay.trade.refund', bizContent);
      const sign = this.generateSignature(params);

      const response = await this.callAlipayAPI({ ...params, sign });
      const result = response.alipay_trade_refund_response;

      if (result?.code === '10000') {
        return {
          success: true,
          refundId: result.refund_fee,
          status: 'completed',
          refundedAt: new Date(),
        };
      } else {
        return {
          success: false,
          status: 'failed',
          error: {
            code: result?.code || 'REFUND_FAILED',
            message: result?.msg || 'Refund failed',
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
    const data = payload as Record<string, string>;
    const expectedSign = this.generateSignature(data);
    return expectedSign === signature;
  }

  parseWebhook(payload: unknown): PaymentConfirmation {
    const data = payload as Record<string, string>;
    
    return {
      transactionId: data.trade_no,
      orderId: data.out_trade_no,
      status: data.trade_status === 'TRADE_SUCCESS' ? 'completed' : 'pending',
      amount: Money.fromString(data.total_amount, data.currency || 'CNY'),
      paidAt: new Date(),
    };
  }

  // =============================================================================
  // WITHDRAWAL (For teacher payouts)
  // =============================================================================

  async requestWithdrawal(request: WithdrawalRequest): Promise<WithdrawalResponse> {
    // Use Alipay's transfer to account feature
    try {
      const bizContent = {
        out_biz_no: `WD${Date.now()}`,
        trans_amount: request.amount.amount.toFixed(2),
        product_code: 'TRANS_ACCOUNT_NO_PWD',
        biz_scene: 'DIRECT_TRANSFER',
        order_title: 'Teacher payout',
        payee_info: {
          identity: request.destination.accountNumber,
          identity_type: 'ALIPAY_USER_ID',
        },
      };

      const params = this.buildRequestParams('alipay.fund.trans.uni.transfer', bizContent);
      const sign = this.generateSignature(params);

      const response = await this.callAlipayAPI({ ...params, sign });
      const result = response.alipay_fund_trans_uni_transfer_response;

      if (result?.code === '10000') {
        return {
          success: true,
          withdrawalId: result.order_id,
          status: 'processing',
          estimatedArrival: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
        };
      } else {
        return {
          success: false,
          status: 'failed',
          error: {
            code: result?.code || 'TRANSFER_FAILED',
            message: result?.msg || 'Transfer failed',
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

  async getWithdrawalStatus(withdrawalId: string): Promise<WithdrawalResponse> {
    try {
      const bizContent = {
        out_biz_no: withdrawalId,
      };

      const params = this.buildRequestParams('alipay.fund.trans.common.query', bizContent);
      const sign = this.generateSignature(params);

      const response = await this.callAlipayAPI({ ...params, sign });
      const result = response.alipay_fund_trans_common_query_response;

      if (result?.code === '10000') {
        return {
          success: true,
          withdrawalId,
          status: this.mapAlipayTransferStatus(result.status),
        };
      }

      throw new Error(result?.msg);
    } catch (error) {
      return {
        success: false,
        status: 'failed',
        error: {
          code: 'QUERY_FAILED',
          message: error instanceof Error ? error.message : 'Unknown error',
        },
      };
    }
  }

  async getBalance(): Promise<WalletBalance[]> {
    // Query Alipay account balance
    return [
      {
        currency: 'CNY',
        available: Money.zero('CNY'), // Would query actual balance
        pending: Money.zero('CNY'),
        reserved: Money.zero('CNY'),
      },
    ];
  }

  getBankTransferDetails(currency: CurrencyCode): BankTransferDetails {
    throw new Error('Alipay does not support direct bank transfers');
  }

  // =============================================================================
  // PRIVATE HELPERS
  // =============================================================================

  private buildRequestParams(method: string, bizContent: Record<string, unknown>): Record<string, string> {
    const timestamp = new Date().toISOString().replace(/\..+/, '') + '+08:00';
    
    return {
      app_id: this.config.appId,
      method,
      format: 'JSON',
      charset: 'utf-8',
      sign_type: this.config.signType,
      timestamp,
      version: '1.0',
      notify_url: this.config.notifyUrl,
      biz_content: JSON.stringify(bizContent),
    };
  }

  private generateSignature(params: Record<string, string>): string {
    // Sort parameters
    const sorted = Object.keys(params)
      .filter(key => key !== 'sign' && params[key] !== undefined && params[key] !== '')
      .sort()
      .map(key => `${key}=${encodeURIComponent(params[key])}`)
      .join('&');

    // Sign with private key (RSA2/SHA256)
    // This is a placeholder - use proper crypto library
    return this.rsaSign(sorted, this.config.privateKey);
  }

  private async callAlipayAPI(params: Record<string, string>): Promise<Record<string, any>> {
    const formData = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      formData.append(key, value);
    });

    const response = await fetch(this.config.gatewayUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8',
      },
      body: formData,
    });

    return response.json();
  }

  private rsaSign(content: string, privateKey: string): string {
    // Placeholder - use proper RSA signing
    // In production, use crypto library like node-rsa or Web Crypto API
    return `SIGNATURE_PLACEHOLDER_${Date.now()}`;
  }

  private mapAlipayStatus(tradeStatus: string): 'pending' | 'completed' | 'failed' {
    const statusMap: Record<string, 'pending' | 'completed' | 'failed'> = {
      WAIT_BUYER_PAY: 'pending',
      TRADE_CLOSED: 'failed',
      TRADE_SUCCESS: 'completed',
      TRADE_FINISHED: 'completed',
    };
    return statusMap[tradeStatus] || 'pending';
  }

  private mapAlipayTransferStatus(status: string): 'pending' | 'processing' | 'completed' | 'failed' {
    const statusMap: Record<string, 'pending' | 'processing' | 'completed' | 'failed'> = {
      SUCCESS: 'completed',
      FAIL: 'failed',
      DEALING: 'processing',
      REFUND: 'failed',
    };
    return statusMap[status] || 'pending';
  }
}

// Factory function
export function createAlipayAdapter(config: AlipayConfig): AlipayAdapter {
  return new AlipayAdapter(config);
}
