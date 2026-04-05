# Commerce System

**E-commerce & Payment Platform for Teachers**

A complete commerce solution allowing teachers to sell products and services via QR codes, with support for both fiat (WeChat, Alipay, Bank) and cryptocurrency payments.

---

## 📋 Overview

The Commerce System enables:
- **QR Code Menus** - Customers scan to view products/services
- **Multi-Currency Payments** - Fiat (USD, CNY, etc.) + Crypto (BTC, ETH, SOL, etc.)
- **Product Management** - Digital, physical, service, subscription products
- **Order Management** - Complete order lifecycle
- **Wallet Integration** - Unified access to funds (bank, WeChat, Alipay, crypto)
- **Analytics** - Sales tracking and revenue reports

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        COMMERCE ARCHITECTURE                             │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Domain Layer                                                            │
│  ├── Money              Value object with multi-currency support         │
│  ├── Product            Products/services for sale                       │
│  ├── Order              Customer orders                                  │
│  └── QRCode             Scannable payment codes                          │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Application Layer                                                       │
│  ├── OrderService       Order creation & management                      │
│  └── PaymentGateway     Abstract payment processing                      │
│       ├── FiatGateway   WeChat, Alipay, Bank                             │
│       └── CryptoGateway Bitcoin, Ethereum, Solana, etc.                  │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  State Management                                                        │
│  ├── CommerceStore      Cart, checkout, orders                           │
│  ├── Cart               Shopping cart with persistence                   │
│  └── PaymentState       Payment flow state                               │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Client-Facing UI                                                        │
│  ├── Menu Page          Product catalog from QR scan                     │
│  ├── Cart Page          Shopping cart                                    │
│  ├── Checkout Flow      Customer info → Payment → Confirmation           │
│  └── QR Scanner         Scan teacher QR codes                            │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Teacher Dashboard                                                       │
│  ├── Products           Manage catalog                                   │
│  ├── QR Codes           Generate payment codes                           │
│  ├── Orders             View and manage orders                           │
│  └── Wallet             Withdraw funds                                   │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 💰 Supported Currencies

### Fiat
| Currency | Code | Methods |
|----------|------|---------|
| US Dollar | USD | Bank, Card |
| Chinese Yuan | CNY | WeChat Pay, Alipay, Bank |
| Euro | EUR | Bank, Card |
| British Pound | GBP | Bank, Card |
| Japanese Yen | JPY | Bank |
| Korean Won | KRW | Bank |
| Singapore Dollar | SGD | Bank |
| Hong Kong Dollar | HKD | Bank |
| Australian Dollar | AUD | Bank |
| Canadian Dollar | CAD | Bank |

### Cryptocurrency
| Currency | Code | Networks |
|----------|------|----------|
| Bitcoin | BTC | Bitcoin |
| Ethereum | ETH | Ethereum |
| Solana | SOL | Solana |
| BNB | BNB | BSC |
| USD Coin | USDC | Ethereum, Solana, BSC, Base |
| Tether | USDT | Ethereum, Solana, BSC |
| Base ETH | BASE | Base |

---

## 🚀 Quick Start

### For Teachers

```typescript
import { QRCode, Product, useCommerceStore } from '@/lib/commerce';

// 1. Create products
const product = Product.create({
  teacherId: 'teacher_123',
  name: 'Math Tutoring Session',
  description: 'One-on-one math tutoring',
  type: 'service',
  basePrice: new Money(50, 'USD'),
  allowedCurrencies: ['USD', 'CNY', 'USDC'],
});

// 2. Generate QR code
const qrCode = QRCode.create({
  teacherId: 'teacher_123',
  type: 'catalog',
  name: 'My Store',
  baseUrl: 'https://app.com',
});

// 3. Download and display QR code
const qrUrl = generateQRCodeData(qrCode.code);
```

### For Customers

```typescript
import { useCommerceStore, parseQRCodeData } from '@/lib/commerce';

// 1. Scan QR code
const scannedData = parseQRCodeData(qrData);
// { teacherId: '...', qrCodeId: '...', type: 'catalog' }

// 2. Add to cart
const { actions } = useCommerceStore();
actions.addToCart({
  productId: 'prod_123',
  productName: 'Math Tutoring',
  quantity: 1,
  unitPrice: new Money(50, 'USD'),
  maxQuantity: 10,
});

// 3. Checkout
actions.setCheckoutStep('payment');
actions.setPaymentMethod('wechat_pay');
```

---

## 📦 Products

### Product Types

```typescript
type ProductType = 'physical' | 'digital' | 'service' | 'subscription';
```

### Creating Products

```typescript
const product = Product.create({
  teacherId: 'teacher_123',
  name: 'Advanced Math Course',
  description: 'Complete algebra and calculus course',
  type: 'digital',
  basePrice: new Money(99, 'USD'),
  salePrice: new Money(79, 'USD'), // Optional
  categories: ['education', 'math'],
  tags: ['algebra', 'calculus', 'course'],
  allowedCurrencies: ['USD', 'CNY', 'ETH', 'USDC'],
  isTaxable: true,
  taxRate: 0.1, // 10%
});

// Add variants
product.addVariant({
  id: 'var_1',
  name: 'Basic Package',
  sku: 'MATH-BASIC',
  price: new Money(49, 'USD'),
  options: { access: '1_month' },
});

product.addVariant({
  id: 'var_2',
  name: 'Premium Package',
  sku: 'MATH-PREMIUM',
  price: new Money(99, 'USD'),
  options: { access: 'lifetime' },
});

// Publish
product.publish();
```

---

## 📱 QR Codes

### Types

```typescript
type QRCodeType = 'catalog' | 'product' | 'category' | 'custom';
```

### Usage

```typescript
// Catalog QR - Shows all products
const catalogQR = QRCode.create({
  teacherId: 'teacher_123',
  type: 'catalog',
  name: 'My Store',
  baseUrl: 'https://app.com',
});

// Product-specific QR - Goes directly to product
const productQR = QRCode.create({
  teacherId: 'teacher_123',
  type: 'product',
  name: 'Math Course QR',
  targetId: 'prod_123', // Product ID
  baseUrl: 'https://app.com',
});

// Category QR - Shows filtered products
const categoryQR = QRCode.create({
  teacherId: 'teacher_123',
  type: 'category',
  name: 'Math Category',
  targetId: 'category_math',
  baseUrl: 'https://app.com',
});

// Styling
qrCode.updateStyle({
  foregroundColor: '#000000',
  backgroundColor: '#FFFFFF',
  includeFrame: true,
  frameText: 'Scan to Pay',
});

// Analytics
console.log(qrCode.analytics.scanCount);
console.log(qrCode.analytics.conversionCount);
console.log(qrCode.conversionRate);
```

---

## 🛒 Orders

### Order Lifecycle

```
pending → confirmed → processing → fulfilled
   ↓
cancelled / refunded
```

### Creating Orders

```typescript
import { OrderService } from '@/lib/commerce';

const orderService = new OrderService(
  productRepository,
  orderRepository,
  qrCodeRepository
);

const order = await orderService.createOrder({
  teacherId: 'teacher_123',
  qrCodeId: 'qr_456',
  items: [
    { productId: 'prod_1', quantity: 2 },
    { productId: 'prod_2', variantId: 'var_1', quantity: 1 },
  ],
  customer: {
    name: 'John Doe',
    email: 'john@example.com',
    phone: '+1234567890',
  },
  currency: 'USD',
});
```

### Payment Processing

```typescript
// Process payment
const { order: paidOrder, paymentUrl } = await orderService.processPayment({
  orderId: order.id,
  method: 'wechat_pay',
  gateway: wechatGateway,
  returnUrl: 'https://app.com/payment/return',
});

// For redirect-based payments
if (paymentUrl) {
  window.location.href = paymentUrl;
}
```

---

## 💳 Payments

### Payment Methods

```typescript
// Fiat
const fiatMethods = [
  'wechat_pay',
  'alipay',
  'bank_transfer',
  'credit_card',
  'cash',
];

// Crypto
const cryptoMethods = [
  'bitcoin',
  'ethereum',
  'solana',
  'bnb',
  'usdc',
  'usdt',
  'base_eth',
];
```

### Checking Payment Type

```typescript
import { isCryptoPayment, isFiatPayment } from '@/lib/commerce';

isCryptoPayment('bitcoin'); // true
isFiatPayment('wechat_pay'); // true
```

---

## 🏦 Wallet & Withdrawals

### Wallet Structure

```typescript
interface WalletBalance {
  currency: CurrencyCode;
  available: Money;
  pending: Money;
  reserved: Money;
}
```

### Withdrawal Methods

```typescript
// Bank transfer
const withdrawal: WithdrawalRequest = {
  amount: new Money(1000, 'USD'),
  destination: {
    type: 'bank_account',
    accountNumber: '****1234',
    bankName: 'Bank of America',
  },
};

// WeChat
const wechatWithdrawal: WithdrawalRequest = {
  amount: new Money(500, 'CNY'),
  destination: {
    type: 'wechat',
  },
};

// Crypto
const cryptoWithdrawal: WithdrawalRequest = {
  amount: new Money(1, 'ETH'),
  destination: {
    type: 'crypto_wallet',
    walletAddress: '0x...',
    network: 'ethereum',
  },
};
```

---

## 📊 State Management

### Cart State

```typescript
import { useCommerceStore, useCart } from '@/lib/commerce';

// Access cart
const cart = useCart();
console.log(cart.items, cart.total, cart.itemCount);

// Cart actions
const { actions } = useCommerceStore();
actions.addToCart(item);
actions.removeFromCart(itemId);
actions.updateQuantity(itemId, 3);
actions.clearCart();
```

### Checkout State

```typescript
import { useCheckout } from '@/lib/commerce';

const { step, customer, payment, order } = useCheckout();

// Update customer info
actions.updateCustomerForm({ name: 'John', email: 'john@example.com' });

// Set payment method
actions.setPaymentMethod('alipay');

// Change step
actions.setCheckoutStep('payment');
```

---

## 🛣️ Routing

### Client Routes

| Route | Description |
|-------|-------------|
| `/scan` | QR scanner |
| `/menu/:qrCodeId` | Product menu |
| `/order` | Order placement |
| `/checkout/cart` | Shopping cart |
| `/checkout/payment` | Payment page |
| `/track/:orderId` | Order tracking |

### Teacher Routes

| Route | Description |
|-------|-------------|
| `/commerce` | Commerce dashboard |
| `/commerce/products` | Product management |
| `/commerce/qr-codes` | QR code management |
| `/commerce/orders` | Order management |
| `/commerce/wallet` | Wallet & withdrawals |

---

## 🔐 Security

### Validation

```typescript
import { validatePhone, validateEmail, validateCryptoAddress } from '@/lib/commerce';

// Phone validation
validatePhone('+8613800138000'); // true

// Email validation
validateEmail('user@example.com'); // true

// Crypto address validation
validateCryptoAddress('0x...', 'ETH'); // true/false
```

---

## 📈 Analytics

### QR Code Analytics

```typescript
qrCode.analytics.scanCount;        // Total scans
qrCode.analytics.uniqueScanners;   // Unique users
qrCode.analytics.conversionCount;  // Completed orders
qrCode.analytics.totalRevenue;     // Total revenue
qrCode.conversionRate;             // Conversion %
```

### Revenue Tracking

```typescript
import { useTeacherCommerce } from '@/lib/commerce';

const { revenue } = useTeacherCommerce();
console.log(revenue.today.format());
console.log(revenue.week.format());
console.log(revenue.month.format());
```

---

## 🧪 Testing

### Mock Payment Gateway

```typescript
const mockGateway: PaymentGateway = {
  id: 'mock',
  name: 'Mock Gateway',
  supportedMethods: ['wechat_pay'],
  supportedCurrencies: ['USD', 'CNY'],
  
  async createPayment(request) {
    return {
      success: true,
      status: 'completed',
      transactionId: 'mock_txn_123',
    };
  },
  
  // ... other methods
};
```

---

## 🔮 Future Enhancements

- [ ] Subscription billing with recurring payments
- [ ] Inventory management for physical products
- [ ] Discount codes and promotions
- [ ] Multi-vendor marketplace
- [ ] Invoice generation
- [ ] Tax calculation by jurisdiction
- [ ] Multi-language product descriptions

---

## 📚 Related

- [State Management](./STATE_MANAGEMENT.md)
- [File System](./FILESYSTEM.md)
- [Routing](./ROUTING.md)
