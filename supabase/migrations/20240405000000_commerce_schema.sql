-- Commerce System Schema
-- Creates tables for products, orders, QR codes, and payments

-- =============================================================================
-- PRODUCTS TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    type TEXT NOT NULL CHECK (type IN ('physical', 'digital', 'service', 'subscription')),
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'archived')),
    
    -- Pricing
    base_price DECIMAL(12, 2) NOT NULL,
    sale_price DECIMAL(12, 2),
    currency TEXT NOT NULL DEFAULT 'USD',
    
    -- Tax
    is_taxable BOOLEAN DEFAULT true,
    tax_rate DECIMAL(5, 4) DEFAULT 0.00,
    
    -- Images (JSON array)
    images JSONB DEFAULT '[]'::jsonb,
    
    -- Variants
    variants JSONB DEFAULT '[]'::jsonb,
    
    -- Categorization
    categories TEXT[] DEFAULT '{}',
    tags TEXT[] DEFAULT '{}',
    
    -- Metadata
    custom_fields JSONB DEFAULT '{}'::jsonb,
    
    -- Stats
    view_count INTEGER DEFAULT 0,
    sales_count INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    published_at TIMESTAMPTZ
);

-- Indexes
CREATE INDEX idx_products_teacher ON products(teacher_id);
CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_products_type ON products(type);
CREATE INDEX idx_products_categories ON products USING GIN(categories);

-- RLS Policies
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Teachers can manage own products" ON products
    FOR ALL USING (auth.uid() = teacher_id);

CREATE POLICY "Public can view active products" ON products
    FOR SELECT USING (status = 'active');

-- =============================================================================
-- QR CODES TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS qr_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- QR Code Info
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('catalog', 'product', 'category', 'custom')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'expired')),
    
    -- Target
    target_id UUID REFERENCES products(id) ON DELETE SET NULL,
    target_category TEXT,
    
    -- Styling
    style JSONB DEFAULT '{
        "foregroundColor": "#000000",
        "backgroundColor": "#FFFFFF",
        "size": 512,
        "includeFrame": true
    }'::jsonb,
    
    -- Allowed currencies
    allowed_currencies TEXT[] DEFAULT '{}',
    
    -- Expiration
    expires_at TIMESTAMPTZ,
    
    -- Analytics
    scan_count INTEGER DEFAULT 0,
    unique_scanners INTEGER DEFAULT 0,
    conversion_count INTEGER DEFAULT 0,
    total_revenue DECIMAL(12, 2) DEFAULT 0.00,
    last_scanned_at TIMESTAMPTZ,
    
    -- Metadata
    metadata JSONB DEFAULT '{}'::jsonb,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_qr_codes_teacher ON qr_codes(teacher_id);
CREATE INDEX idx_qr_codes_code ON qr_codes(code);
CREATE INDEX idx_qr_codes_status ON qr_codes(status);

-- RLS Policies
ALTER TABLE qr_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Teachers can manage own QR codes" ON qr_codes
    FOR ALL USING (auth.uid() = teacher_id);

CREATE POLICY "Public can view active QR codes" ON qr_codes
    FOR SELECT USING (status = 'active');

-- =============================================================================
-- ORDERS TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    qr_code_id UUID REFERENCES qr_codes(id) ON DELETE SET NULL,
    
    -- Status
    status TEXT NOT NULL DEFAULT 'pending' 
        CHECK (status IN ('pending', 'confirmed', 'processing', 'fulfilled', 'cancelled', 'refunded')),
    payment_status TEXT NOT NULL DEFAULT 'pending'
        CHECK (payment_status IN ('pending', 'processing', 'completed', 'failed', 'refunded', 'partially_refunded')),
    
    -- Items (JSON array)
    items JSONB NOT NULL,
    
    -- Customer
    customer_name TEXT NOT NULL,
    customer_email TEXT,
    customer_phone TEXT,
    customer_notes TEXT,
    
    -- Pricing
    subtotal DECIMAL(12, 2) NOT NULL,
    tax_amount DECIMAL(12, 2) DEFAULT 0.00,
    discount_amount DECIMAL(12, 2) DEFAULT 0.00,
    total DECIMAL(12, 2) NOT NULL,
    currency TEXT NOT NULL DEFAULT 'USD',
    
    -- Payment
    payment_method TEXT,
    transaction_id TEXT,
    wallet_address TEXT,
    network TEXT,
    paid_at TIMESTAMPTZ,
    confirmed_at TIMESTAMPTZ,
    confirmations INTEGER,
    
    -- Timeline (JSON array of status changes)
    timeline JSONB DEFAULT '[]'::jsonb,
    
    -- Metadata
    metadata JSONB DEFAULT '{}'::jsonb,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_orders_teacher ON orders(teacher_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_payment_status ON orders(payment_status);
CREATE INDEX idx_orders_transaction ON orders(transaction_id);
CREATE INDEX idx_orders_created ON orders(created_at DESC);

-- RLS Policies
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Teachers can view own orders" ON orders
    FOR SELECT USING (auth.uid() = teacher_id);

CREATE POLICY "Teachers can update own orders" ON orders
    FOR UPDATE USING (auth.uid() = teacher_id);

CREATE POLICY "Customers can view own orders" ON orders
    FOR SELECT USING (
        customer_email = auth.email() OR
        EXISTS (
            SELECT 1 FROM qr_codes 
            WHERE qr_codes.id = orders.qr_code_id 
            AND qr_codes.teacher_id = auth.uid()
        )
    );

-- =============================================================================
-- WALLETS TABLE (Teacher withdrawal methods)
-- =============================================================================

CREATE TABLE IF NOT EXISTS wallets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Wallet Info
    type TEXT NOT NULL CHECK (type IN ('bank_account', 'wechat', 'alipay', 'crypto')),
    currency TEXT NOT NULL,
    
    -- Bank Account
    account_name TEXT,
    account_number TEXT,
    bank_name TEXT,
    bank_code TEXT,
    swift_code TEXT,
    
    -- Crypto
    wallet_address TEXT,
    network TEXT,
    
    -- WeChat/Alipay
    app_id TEXT,
    
    -- Status
    is_default BOOLEAN DEFAULT false,
    is_verified BOOLEAN DEFAULT false,
    
    -- Metadata
    metadata JSONB DEFAULT '{}'::jsonb,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_wallets_teacher ON wallets(teacher_id);
CREATE INDEX idx_wallets_type ON wallets(type);

-- RLS Policies
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Teachers can manage own wallets" ON wallets
    FOR ALL USING (auth.uid() = teacher_id);

-- =============================================================================
-- WITHDRAWALS TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS withdrawals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    wallet_id UUID REFERENCES wallets(id),
    
    -- Amount
    amount DECIMAL(12, 2) NOT NULL,
    currency TEXT NOT NULL,
    fee DECIMAL(12, 2) DEFAULT 0.00,
    
    -- Status
    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    
    -- Processing
    processor_transaction_id TEXT,
    processed_at TIMESTAMPTZ,
    estimated_arrival TIMESTAMPTZ,
    
    -- Failure
    failure_reason TEXT,
    
    -- Metadata
    metadata JSONB DEFAULT '{}'::jsonb,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_withdrawals_teacher ON withdrawals(teacher_id);
CREATE INDEX idx_withdrawals_status ON withdrawals(status);

-- RLS Policies
ALTER TABLE withdrawals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Teachers can view own withdrawals" ON withdrawals
    FOR SELECT USING (auth.uid() = teacher_id);

-- =============================================================================
-- FUNCTIONS
-- =============================================================================

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply to all tables
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_qr_codes_updated_at BEFORE UPDATE ON qr_codes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_wallets_updated_at BEFORE UPDATE ON wallets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_withdrawals_updated_at BEFORE UPDATE ON withdrawals
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to increment product view count
CREATE OR REPLACE FUNCTION increment_product_views(product_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE products 
    SET view_count = view_count + 1 
    WHERE id = product_id;
END;
$$ LANGUAGE plpgsql;

-- Function to record QR scan
CREATE OR REPLACE FUNCTION record_qr_scan(qr_code_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE qr_codes 
    SET 
        scan_count = scan_count + 1,
        last_scanned_at = NOW(),
        updated_at = NOW()
    WHERE id = qr_code_id;
END;
$$ LANGUAGE plpgsql;

-- Function to record order conversion
CREATE OR REPLACE FUNCTION record_order_conversion(
    qr_code_id UUID,
    amount DECIMAL
)
RETURNS VOID AS $$
BEGIN
    UPDATE qr_codes 
    SET 
        conversion_count = conversion_count + 1,
        total_revenue = total_revenue + amount,
        updated_at = NOW()
    WHERE id = qr_code_id;
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- VIEWS
-- =============================================================================

-- Teacher revenue summary
CREATE OR REPLACE VIEW teacher_revenue_summary AS
SELECT 
    teacher_id,
    DATE_TRUNC('day', created_at) as date,
    COUNT(*) as order_count,
    SUM(total) as total_revenue,
    currency
FROM orders
WHERE payment_status = 'completed'
GROUP BY teacher_id, DATE_TRUNC('day', created_at), currency;

-- Product performance
CREATE OR REPLACE VIEW product_performance AS
SELECT 
    p.id,
    p.name,
    p.teacher_id,
    p.view_count,
    p.sales_count,
    COALESCE(
        (SELECT SUM((item->>'quantity')::int)
         FROM orders o,
         LATERAL jsonb_array_elements(o.items) as item
         WHERE item->>'productId' = p.id::text
         AND o.payment_status = 'completed'),
        0
    ) as units_sold,
    COALESCE(
        (SELECT SUM(o.total)
         FROM orders o,
         LATERAL jsonb_array_elements(o.items) as item
         WHERE item->>'productId' = p.id::text
         AND o.payment_status = 'completed'),
        0
    ) as revenue
FROM products p;

-- =============================================================================
-- SEED DATA (Optional)
-- =============================================================================

-- Example: Insert default currencies
-- INSERT INTO currencies (code, name, symbol, type) VALUES
--     ('USD', 'US Dollar', '$', 'fiat'),
--     ('CNY', 'Chinese Yuan', '¥', 'fiat'),
--     ('BTC', 'Bitcoin', '₿', 'crypto'),
--     ('ETH', 'Ethereum', 'Ξ', 'crypto')
-- ON CONFLICT (code) DO NOTHING;
