/**
 * Commerce Routes
 * 
 * Route definitions for the commerce/payment system.
 * Includes both client-facing (menu/order) and teacher dashboard routes.
 */

import { RouteConfig } from './routes';

// =============================================================================
// CLIENT-FACING ROUTES
// =============================================================================

export const COMMERCE_CLIENT_ROUTES = {
  // Public menu/catalog
  menu: {
    path: '/menu',
    label: 'Menu',
    requiresAuth: false,
    isVisible: false,
    description: 'Browse teacher products and services',
  },
  menuWithQR: {
    path: '/menu/:qrCodeId',
    label: 'Menu',
    requiresAuth: false,
    isVisible: false,
  },
  
  // Order flow
  order: {
    path: '/order',
    label: 'Order',
    requiresAuth: false,
    isVisible: false,
    description: 'Place an order',
  },
  orderQR: {
    path: '/order/:qrCodeId',
    label: 'Order',
    requiresAuth: false,
    isVisible: false,
  },
  
  // Checkout flow
  checkout: {
    path: '/checkout',
    label: 'Checkout',
    requiresAuth: false,
    isVisible: false,
  },
  checkoutCart: {
    path: '/checkout/cart',
    label: 'Shopping Cart',
    parent: '/checkout',
    requiresAuth: false,
    isVisible: false,
  },
  checkoutCustomer: {
    path: '/checkout/customer',
    label: 'Customer Information',
    parent: '/checkout/cart',
    requiresAuth: false,
    isVisible: false,
  },
  checkoutPayment: {
    path: '/checkout/payment',
    label: 'Payment',
    parent: '/checkout/customer',
    requiresAuth: false,
    isVisible: false,
  },
  checkoutConfirmation: {
    path: '/checkout/confirmation',
    label: 'Order Confirmation',
    parent: '/checkout/payment',
    requiresAuth: false,
    isVisible: false,
  },
  
  // Order tracking
  trackOrder: {
    path: '/track/:orderId',
    label: 'Track Order',
    requiresAuth: false,
    isVisible: false,
  },
  
  // QR Scanner
  scan: {
    path: '/scan',
    label: 'Scan QR Code',
    requiresAuth: false,
    isVisible: true,
    icon: 'QrCodeIcon',
    keywords: ['scan', 'qr code', 'pay', 'order'],
  },
} as const;

// =============================================================================
// TEACHER DASHBOARD ROUTES
// =============================================================================

export const COMMERCE_TEACHER_ROUTES = {
  // Main commerce section
  commerce: {
    path: '/commerce',
    label: 'Commerce',
    icon: 'ShoppingBagIcon',
    requiresAuth: true,
    isVisible: true,
    description: 'Manage your products, orders, and payments',
    keywords: ['commerce', 'store', 'shop', 'products', 'orders', 'payments'],
  },
  
  // Dashboard/overview
  commerceDashboard: {
    path: '/commerce/dashboard',
    label: 'Commerce Dashboard',
    parent: '/commerce',
    requiresAuth: true,
    isVisible: true,
    icon: 'ChartPieIcon',
  },
  
  // Products
  products: {
    path: '/commerce/products',
    label: 'Products',
    parent: '/commerce',
    requiresAuth: true,
    isVisible: true,
    icon: 'CubeIcon',
    keywords: ['products', 'items', 'catalog', 'inventory'],
  },
  productsNew: {
    path: '/commerce/products/new',
    label: 'Add Product',
    parent: '/commerce/products',
    requiresAuth: true,
    isVisible: false,
  },
  productsEdit: {
    path: '/commerce/products/:productId/edit',
    label: 'Edit Product',
    parent: '/commerce/products',
    requiresAuth: true,
    isVisible: false,
  },
  
  // Orders
  orders: {
    path: '/commerce/orders',
    label: 'Orders',
    parent: '/commerce',
    requiresAuth: true,
    isVisible: true,
    icon: 'ClipboardDocumentListIcon',
    keywords: ['orders', 'sales', 'transactions', 'purchases'],
  },
  ordersDetail: {
    path: '/commerce/orders/:orderId',
    label: 'Order Details',
    parent: '/commerce/orders',
    requiresAuth: true,
    isVisible: false,
  },
  
  // QR Codes
  qrCodes: {
    path: '/commerce/qr-codes',
    label: 'QR Codes',
    parent: '/commerce',
    requiresAuth: true,
    isVisible: true,
    icon: 'QrCodeIcon',
    description: 'Generate and manage payment QR codes',
    keywords: ['qr code', 'scan', 'payment code'],
  },
  qrCodesNew: {
    path: '/commerce/qr-codes/new',
    label: 'Create QR Code',
    parent: '/commerce/qr-codes',
    requiresAuth: true,
    isVisible: false,
  },
  qrCodesDetail: {
    path: '/commerce/qr-codes/:qrCodeId',
    label: 'QR Code Details',
    parent: '/commerce/qr-codes',
    requiresAuth: true,
    isVisible: false,
  },
  
  // Wallet & Payments
  wallet: {
    path: '/commerce/wallet',
    label: 'Wallet',
    parent: '/commerce',
    requiresAuth: true,
    isVisible: true,
    icon: 'WalletIcon',
    description: 'Manage your funds and withdrawals',
    keywords: ['wallet', 'balance', 'funds', 'withdraw', 'payments'],
  },
  walletWithdraw: {
    path: '/commerce/wallet/withdraw',
    label: 'Withdraw Funds',
    parent: '/commerce/wallet',
    requiresAuth: true,
    isVisible: false,
  },
  walletHistory: {
    path: '/commerce/wallet/history',
    label: 'Transaction History',
    parent: '/commerce/wallet',
    requiresAuth: true,
    isVisible: false,
  },
  
  // Settings
  commerceSettings: {
    path: '/commerce/settings',
    label: 'Commerce Settings',
    parent: '/commerce',
    requiresAuth: true,
    isVisible: true,
    icon: 'Cog6ToothIcon',
  },
} as const;

// =============================================================================
// NAVIGATION STRUCTURE
// =============================================================================

export const COMMERCE_NAVIGATION = {
  teacher: [
    {
      section: 'Overview',
      items: ['commerceDashboard'],
    },
    {
      section: 'Catalog',
      items: ['products', 'qrCodes'],
    },
    {
      section: 'Sales',
      items: ['orders'],
    },
    {
      section: 'Finance',
      items: ['wallet'],
    },
  ],
  
  client: [
    {
      section: 'Ordering',
      items: ['scan', 'menu'],
    },
  ],
};

// =============================================================================
// ROUTE HELPERS
// =============================================================================

/**
 * Build menu URL for a QR code
 */
export function buildMenuUrl(baseUrl: string, qrCodeId: string): string {
  return `${baseUrl}/menu/${qrCodeId}`;
}

/**
 * Build order URL with QR data
 */
export function buildOrderUrl(
  baseUrl: string,
  params: {
    teacherId: string;
    qrCodeId: string;
    productId?: string;
  }
): string {
  const searchParams = new URLSearchParams();
  searchParams.set('t', params.teacherId);
  searchParams.set('q', params.qrCodeId);
  if (params.productId) {
    searchParams.set('p', params.productId);
  }
  return `${baseUrl}/order?${searchParams.toString()}`;
}

/**
 * Build order tracking URL
 */
export function buildTrackingUrl(baseUrl: string, orderId: string): string {
  return `${baseUrl}/track/${orderId}`;
}

/**
 * Parse order URL parameters
 */
export function parseOrderUrl(searchParams: URLSearchParams): {
  teacherId: string | null;
  qrCodeId: string | null;
  productId: string | null;
} {
  return {
    teacherId: searchParams.get('t'),
    qrCodeId: searchParams.get('q'),
    productId: searchParams.get('p'),
  };
}

// =============================================================================
// ROUTE GUARDS
// =============================================================================

/**
 * Check if user can access order
 */
export function canAccessOrder(
  orderId: string,
  userId: string | null,
  isTeacher: boolean
): boolean {
  // Teachers can access their own orders
  // Customers can access orders without auth (via tracking link)
  return true; // Simplified - would check actual permissions
}

/**
 * Check if teacher owns product/QR code
 */
export function isTeacherOwner(
  teacherId: string,
  resourceTeacherId: string
): boolean {
  return teacherId === resourceTeacherId;
}
