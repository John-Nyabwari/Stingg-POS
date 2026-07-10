-- Stingg POS Database Setup for Supabase
-- Run this in the Supabase SQL Editor (https://supabase.com/dashboard)

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  barcode TEXT UNIQUE NOT NULL,
  price NUMERIC(10,2) NOT NULL DEFAULT 0,
  cost NUMERIC(10,2) NOT NULL DEFAULT 0,
  stock INTEGER NOT NULL DEFAULT 0,
  category TEXT NOT NULL DEFAULT 'Uncategorized',
  image TEXT,
  batch_code TEXT,
  points INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Customers table
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT,
  card_number TEXT UNIQUE NOT NULL,
  points INTEGER NOT NULL DEFAULT 0,
  total_spent NUMERIC(10,2) NOT NULL DEFAULT 0,
  visits INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  items JSONB NOT NULL DEFAULT '[]',
  subtotal NUMERIC(10,2) NOT NULL DEFAULT 0,
  discount NUMERIC(10,2) NOT NULL DEFAULT 0,
  total NUMERIC(10,2) NOT NULL DEFAULT 0,
  payment_method TEXT NOT NULL,
  customer_id UUID REFERENCES customers(id),
  mpesa_number TEXT,
  cash_received NUMERIC(10,2),
  change NUMERIC(10,2),
  points_earned INTEGER NOT NULL DEFAULT 0,
  points_redeemed INTEGER NOT NULL DEFAULT 0,
  cashier_id TEXT,
  cashier_name TEXT,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Disable RLS (backend handles auth)
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE customers DISABLE ROW LEVEL SECURITY;
ALTER TABLE transactions DISABLE ROW LEVEL SECURITY;

-- Seed sample products
INSERT INTO products (name, barcode, price, cost, stock, category, batch_code, points) VALUES
  ('Coca-Cola 330ml', '5000112637922', 1.50, 0.80, 120, 'Drinks', 'CC330', 2),
  ('Lay''s Classic Chips', '5000159484695', 2.99, 1.50, 85, 'Snacks', 'LC001', 3),
  ('Whole Wheat Bread', '6291071100468', 3.49, 1.20, 45, 'Bakery', 'WWB01', 4),
  ('Fresh Milk 1L', '6291071200121', 4.99, 2.80, 60, 'Dairy', 'FML01', 5),
  ('Bananas 1kg', '4011900000134', 1.99, 0.60, 200, 'Fruits', 'BAN01', 2),
  ('Chicken Breast 500g', '2000123456789', 8.99, 5.50, 30, 'Meat', 'CHB01', 9),
  ('Organic Eggs (12)', '5000159484701', 5.99, 3.20, 40, 'Dairy', 'OEG12', 6),
  ('Toothpaste Mint', '8710408060421', 3.99, 1.80, 150, 'Personal Care', 'TPM01', 4),
  ('Rice 2kg', '6291071300043', 6.49, 3.00, 75, 'Grains', 'RIC02', 7),
  ('Olive Oil 500ml', '8410113001010', 9.99, 5.80, 35, 'Cooking', 'OOI50', 10),
  ('Green Tea Bags (25)', '4902505415167', 4.49, 2.10, 90, 'Drinks', 'GTB25', 5),
  ('Greek Yogurt 500g', '5200123456789', 3.29, 1.70, 55, 'Dairy', 'GY050', 4)
ON CONFLICT (barcode) DO NOTHING;

-- Seed sample customers
INSERT INTO customers (name, phone, card_number, points, total_spent, visits, created_at) VALUES
  ('Ahmed Hassan', '+1234567890', 'CARD001', 120, 245.50, 12, '2024-01-15'),
  ('Sara Mohamed', '+0987654321', 'CARD002', 85, 180.25, 8, '2024-03-20'),
  ('Omar Ali', '+1122334455', 'CARD003', 200, 520.00, 22, '2023-11-10')
ON CONFLICT (card_number) DO NOTHING;
