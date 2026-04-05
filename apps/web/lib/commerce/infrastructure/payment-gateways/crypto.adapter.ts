/**
 * Crypto Wallet Adapter
 * 
 * Implementation for cryptocurrency payments.
 * Supports Bitcoin, Ethereum, Solana, BNB, USDC, USDT, and Base.
 */

import {
  PaymentRequest,
  PaymentResponse,
  PaymentConfirmation,
  RefundRequest,
  RefundResponse,
  CryptoGateway,
  WalletBalance,
  WithdrawalRequest,
  WithdrawalResponse,
} from '../../application/ports/payment-gateway.port';
import { Money, CurrencyCode } from '../../domain/value-objects/money';

export interface CryptoGatewayConfig {
  // API keys for various services
  infuraKey?: string;
  alchemyKey?: string;
  quickNodeKey?: string;
  moralisKey?: string;
  
  // Merchant wallet addresses
  merchantAddresses: Record<CurrencyCode, string>;
  
  // Network configurations
  networks: {
    ethereum?: { rpcUrl: string; chainId: number };
    solana?: { rpcUrl: string; cluster: 'mainnet-beta' | 'devnet' | 'testnet' };
    bsc?: { rpcUrl: string; chainId: number };
    base?: { rpcUrl: string; chainId: number };
    bitcoin?: { apiUrl: string; network: 'mainnet' | 'testnet' };
  };
  
  // Confirmation requirements
  minConfirmations: Record<CurrencyCode, number>;
  
  // Webhook settings
  webhookSecret: string;
  webhookUrl: string;
}

export class CryptoAdapter implements CryptoGateway {
  readonly id = 'crypto';
  readonly name = 'Cryptocurrency';
  readonly type = 'crypto' as const;
  readonly supportedMethods = [
    'bitcoin',
    'ethereum',
    'solana',
    'bnb',
    'usdc',
    'usdt',
    'base_eth',
  ] as const;
  
  readonly supportedCurrencies: CurrencyCode[] = ['BTC', 'ETH', 'SOL', 'BNB', 'USDC', 'USDT', 'BASE'];
  readonly supportedNetworks = ['bitcoin', 'ethereum', 'solana', 'bsc', 'base'];

  private config: CryptoGatewayConfig;
  private isInitialized = false;
  private activeWatchers = new Map<string, () => void>(); // transaction hash -> unsubscribe

  constructor(config: CryptoGatewayConfig) {
    this.config = config;
  }

  async initialize(): Promise<void> {
    if (!this.config.merchantAddresses) {
      throw new Error('Merchant addresses required');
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
      throw new Error('Crypto gateway not initialized');
    }

    try {
      const currency = request.amount.currency;
      const network = this.getNetworkForCurrency(currency);
      
      // Generate unique payment address for this order
      const paymentAddress = await this.generateWalletAddress(currency, network);
      
      // Create payment ID
      const paymentId = `CRYPTO_${currency}_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`;
      
      // Calculate exact amount including any fees
      const exactAmount = request.amount;
      
      // Start watching for payment
      this.startWatchingForPayment(paymentId, paymentAddress, exactAmount, network);

      // Generate QR code data
      const qrData = this.generatePaymentQR(currency, paymentAddress, exactAmount);

      return {
        success: true,
        status: 'pending',
        transactionId: paymentId,
        qrCodeUrl: qrData,
        metadata: {
          address: paymentAddress,
          network,
          currency,
          amount: exactAmount.amount,
          confirmationsRequired: this.config.minConfirmations[currency] || 1,
        },
      };
    } catch (error) {
      return {
        success: false,
        status: 'failed',
        error: {
          code: 'PAYMENT_CREATION_FAILED',
          message: error instanceof Error ? error.message : 'Unknown error',
        },
      };
    }
  }

  // =============================================================================
  // PAYMENT CONFIRMATION
  // =============================================================================

  async confirmPayment(transactionId: string): Promise<PaymentConfirmation> {
    // This would check our database for the payment status
    // Since we're watching the blockchain, the status would be updated there
    throw new Error('Use webhook or polling for crypto payment confirmation');
  }

  async checkPaymentStatus(transactionId: string): Promise<PaymentConfirmation> {
    // Parse transaction ID
    const [_, currency, timestamp] = transactionId.split('_');
    
    // This would query our payment database
    // Return current status from database
    return {
      transactionId,
      orderId: '', // Would be looked up
      status: 'pending',
      amount: Money.zero(currency as CurrencyCode),
    };
  }

  async cancelPayment(transactionId: string): Promise<boolean> {
    // Stop watching for this payment
    const unsubscribe = this.activeWatchers.get(transactionId);
    if (unsubscribe) {
      unsubscribe();
      this.activeWatchers.delete(transactionId);
    }
    return true;
  }

  // =============================================================================
  // REFUNDS
  // =============================================================================

  async processRefund(request: RefundRequest): Promise<RefundResponse> {
    // For crypto, refunds require the merchant to manually send funds back
    // We can facilitate this by preparing a transaction
    
    return {
      success: false,
      status: 'failed',
      error: {
        code: 'MANUAL_REFUND_REQUIRED',
        message: 'Crypto refunds must be processed manually. Please send funds from your merchant wallet.',
      },
    };
  }

  // =============================================================================
  // WEBHOOK HANDLING
  // =============================================================================

  verifyWebhook(payload: unknown, signature: string): boolean {
    // Verify webhook signature using HMAC
    const data = JSON.stringify(payload);
    const expectedSign = this.hmacSha256(data, this.config.webhookSecret);
    return expectedSign === signature;
  }

  parseWebhook(payload: unknown): PaymentConfirmation {
    const data = payload as {
      transactionHash: string;
      orderId: string;
      from: string;
      to: string;
      amount: string;
      currency: CurrencyCode;
      network: string;
      confirmations: number;
      status: 'confirmed' | 'pending' | 'failed';
      timestamp: number;
    };

    return {
      transactionId: data.transactionHash,
      orderId: data.orderId,
      status: data.status === 'confirmed' ? 'completed' : data.status,
      amount: Money.fromString(data.amount, data.currency),
      confirmations: data.confirmations,
      paidAt: new Date(data.timestamp),
      metadata: {
        from: data.from,
        to: data.to,
        network: data.network,
      },
    };
  }

  // =============================================================================
  // CRYPTO-SPECIFIC OPERATIONS
  // =============================================================================

  async generateWalletAddress(currency: CurrencyCode, network?: string): Promise<string> {
    // In production, this would:
    // 1. Derive a new address from HD wallet
    // 2. Or use a payment processor API (Coinbase Commerce, BitPay, etc.)
    // 3. Store the address mapping in database
    
    const networkToUse = network || this.getNetworkForCurrency(currency);
    
    // Generate placeholder address based on currency
    switch (currency) {
      case 'BTC':
        return this.generateBTCAddress();
      case 'ETH':
      case 'USDC':
      case 'USDT':
        return this.generateETHAddress(networkToUse);
      case 'SOL':
        return this.generateSOLAddress();
      case 'BNB':
        return this.generateBNBAddress();
      case 'BASE':
        return this.generateBaseAddress();
      default:
        throw new Error(`Unsupported currency: ${currency}`);
    }
  }

  validateAddress(address: string, currency: CurrencyCode, network?: string): boolean {
    switch (currency) {
      case 'BTC':
        return this.validateBTCAddress(address);
      case 'ETH':
      case 'USDC':
      case 'USDT':
      case 'BASE':
        return this.validateETHAddress(address);
      case 'SOL':
        return this.validateSOLAddress(address);
      case 'BNB':
        return this.validateBNBAddress(address);
      default:
        return false;
    }
  }

  async watchTransaction(txHash: string, network: string): Promise<PaymentConfirmation> {
    // Set up blockchain listener for this transaction
    return new Promise((resolve, reject) => {
      const checkInterval = setInterval(async () => {
        try {
          const confirmations = await this.getTransactionConfirmations(txHash, network);
          
          if (confirmations >= (this.config.minConfirmations[this.getCurrencyForNetwork(network)] || 1)) {
            clearInterval(checkInterval);
            resolve({
              transactionId: txHash,
              orderId: '', // Would be looked up
              status: 'completed',
              amount: Money.zero('USD'), // Would be actual amount
              confirmations,
              paidAt: new Date(),
            });
          }
        } catch (error) {
          clearInterval(checkInterval);
          reject(error);
        }
      }, 30000); // Check every 30 seconds
      
      // Timeout after 24 hours
      setTimeout(() => {
        clearInterval(checkInterval);
        reject(new Error('Payment timeout'));
      }, 24 * 60 * 60 * 1000);
    });
  }

  async getTransactionConfirmations(txHash: string, network: string): Promise<number> {
    // Query blockchain for transaction confirmations
    switch (network) {
      case 'ethereum':
        return this.getEthereumConfirmations(txHash);
      case 'solana':
        return this.getSolanaConfirmations(txHash);
      case 'bsc':
        return this.getBSCConfirmations(txHash);
      case 'base':
        return this.getBaseConfirmations(txHash);
      case 'bitcoin':
        return this.getBitcoinConfirmations(txHash);
      default:
        throw new Error(`Unsupported network: ${network}`);
    }
  }

  async getWalletBalance(currency: CurrencyCode): Promise<WalletBalance> {
    const address = this.config.merchantAddresses[currency];
    if (!address) {
      throw new Error(`No merchant address configured for ${currency}`);
    }

    // Query blockchain for balance
    const balance = await this.queryBalance(address, currency);
    
    return {
      currency,
      available: balance,
      pending: Money.zero(currency),
      reserved: Money.zero(currency),
    };
  }

  async sendToWallet(toAddress: string, amount: Money, network?: string): Promise<{ txHash: string }> {
    // This would create and broadcast a transaction
    // Requires private key management (should be in secure backend)
    throw new Error('sendToWallet must be called from secure backend');
  }

  async getExchangeRate(from: CurrencyCode, to: CurrencyCode): Promise<number> {
    // Fetch exchange rate from CoinGecko or similar
    const response = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${this.getCoinGeckoId(from)}&vs_currencies=${this.getCoinGeckoId(to)}`
    );
    const data = await response.json();
    return data[this.getCoinGeckoId(from)][this.getCoinGeckoId(to)];
  }

  // =============================================================================
  // PRIVATE HELPERS
  // =============================================================================

  private getNetworkForCurrency(currency: CurrencyCode): string {
    const networkMap: Record<CurrencyCode, string> = {
      BTC: 'bitcoin',
      ETH: 'ethereum',
      SOL: 'solana',
      BNB: 'bsc',
      USDC: 'ethereum', // Default, could be others
      USDT: 'ethereum',
      BASE: 'base',
      USD: '',
      CNY: '',
      EUR: '',
      GBP: '',
      JPY: '',
      KRW: '',
      SGD: '',
      HKD: '',
      AUD: '',
      CAD: '',
    };
    return networkMap[currency];
  }

  private getCurrencyForNetwork(network: string): CurrencyCode {
    const currencyMap: Record<string, CurrencyCode> = {
      bitcoin: 'BTC',
      ethereum: 'ETH',
      solana: 'SOL',
      bsc: 'BNB',
      base: 'BASE',
    };
    return currencyMap[network] || 'ETH';
  }

  private generatePaymentQR(currency: CurrencyCode, address: string, amount: Money): string {
    // Generate payment URI for QR code
    const amountStr = amount.amount.toFixed(8);
    
    switch (currency) {
      case 'BTC':
        return `bitcoin:${address}?amount=${amountStr}`;
      case 'ETH':
      case 'BASE':
        return `ethereum:${address}?value=${amountStr}`;
      case 'SOL':
        return `solana:${address}?amount=${amountStr}`;
      case 'BNB':
        return `bnb:${address}?amount=${amountStr}`;
      case 'USDC':
      case 'USDT':
        // ERC-20 tokens
        return `ethereum:${address}?value=0&gas=42000&data=0xa9059cbb...`; // Would encode transfer
      default:
        return address;
    }
  }

  private startWatchingForPayment(
    paymentId: string,
    address: string,
    amount: Money,
    network: string
  ): void {
    // Set up blockchain watcher for this address
    // In production, use WebSocket or webhook from node provider
    const checkInterval = setInterval(async () => {
      try {
        const received = await this.checkAddressForPayment(address, amount, network);
        if (received) {
          clearInterval(checkInterval);
          // Trigger webhook or callback
          this.notifyPaymentReceived(paymentId, received);
        }
      } catch (error) {
        console.error('Error watching for payment:', error);
      }
    }, 10000); // Check every 10 seconds

    this.activeWatchers.set(paymentId, () => clearInterval(checkInterval));
  }

  private async checkAddressForPayment(
    address: string,
    expectedAmount: Money,
    network: string
  ): Promise<{ txHash: string; amount: Money; confirmations: number } | null> {
    // Query blockchain for recent transactions to this address
    // Return transaction details if payment detected
    return null; // Placeholder
  }

  private notifyPaymentReceived(
    paymentId: string,
    details: { txHash: string; amount: Money; confirmations: number }
  ): void {
    // Send webhook notification
    fetch(this.config.webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Webhook-Signature': this.hmacSha256(JSON.stringify(details), this.config.webhookSecret),
      },
      body: JSON.stringify({
        paymentId,
        transactionHash: details.txHash,
        amount: details.amount.toJSON(),
        confirmations: details.confirmations,
        timestamp: Date.now(),
      }),
    });
  }

  // =============================================================================
  // ADDRESS GENERATION (Placeholders)
  // =============================================================================

  private generateBTCAddress(): string {
    // In production: Derive from HD wallet or use payment processor
    return `bc1q${Math.random().toString(36).substring(2, 15)}`;
  }

  private generateETHAddress(network: string): string {
    return `0x${Math.random().toString(36).substring(2, 42)}`;
  }

  private generateSOLAddress(): string {
    return `${Math.random().toString(36).substring(2, 44)}`;
  }

  private generateBNBAddress(): string {
    return `0x${Math.random().toString(36).substring(2, 42)}`;
  }

  private generateBaseAddress(): string {
    return `0x${Math.random().toString(36).substring(2, 42)}`;
  }

  // =============================================================================
  // ADDRESS VALIDATION
  // =============================================================================

  private validateBTCAddress(address: string): boolean {
    // Bech32 (bc1...) or Legacy/Base58
    return /^(bc1|[13])[a-zA-HJ-NP-Z0-9]{25,62}$/.test(address);
  }

  private validateETHAddress(address: string): boolean {
    return /^0x[a-fA-F0-9]{40}$/.test(address);
  }

  private validateSOLAddress(address: string): boolean {
    return /^[A-HJ-NP-Za-km-z1-9]{32,44}$/.test(address);
  }

  private validateBNBAddress(address: string): boolean {
    return /^0x[a-fA-F0-9]{40}$/.test(address) || /^bnb1[a-z0-9]{39}$/.test(address);
  }

  // =============================================================================
  // BLOCKCHAIN QUERIES (Placeholders)
  // =============================================================================

  private async getEthereumConfirmations(txHash: string): Promise<number> {
    // Query Ethereum node for confirmations
    return 0;
  }

  private async getSolanaConfirmations(txHash: string): Promise<number> {
    // Query Solana node for confirmations
    return 0;
  }

  private async getBSCConfirmations(txHash: string): Promise<number> {
    // Query BSC node for confirmations
    return 0;
  }

  private async getBaseConfirmations(txHash: string): Promise<number> {
    // Query Base node for confirmations
    return 0;
  }

  private async getBitcoinConfirmations(txHash: string): Promise<number> {
    // Query Bitcoin node for confirmations
    return 0;
  }

  private async queryBalance(address: string, currency: CurrencyCode): Promise<Money> {
    // Query blockchain for balance
    return Money.zero(currency);
  }

  private getCoinGeckoId(currency: CurrencyCode): string {
    const idMap: Record<CurrencyCode, string> = {
      BTC: 'bitcoin',
      ETH: 'ethereum',
      SOL: 'solana',
      BNB: 'binancecoin',
      USDC: 'usd-coin',
      USDT: 'tether',
      BASE: 'ethereum',
      USD: 'usd',
      CNY: 'cny',
      EUR: 'eur',
      GBP: 'gbp',
      JPY: 'jpy',
      KRW: 'krw',
      SGD: 'sgd',
      HKD: 'hkd',
      AUD: 'aud',
      CAD: 'cad',
    };
    return idMap[currency] || currency.toLowerCase();
  }

  private hmacSha256(data: string, secret: string): string {
    // Placeholder - use proper HMAC in production
    return `HMAC_${data.length}_${secret.length}`;
  }
}

// Factory function
export function createCryptoAdapter(config: CryptoGatewayConfig): CryptoAdapter {
  return new CryptoAdapter(config);
}
