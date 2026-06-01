-- Canonical warehouse schema for company-connected retail data.
-- A company maps its own source tables into these tables.

CREATE TABLE IF NOT EXISTS product_dim (
    product_id TEXT PRIMARY KEY,
    product_name TEXT NOT NULL,
    category TEXT NOT NULL,
    brand TEXT,
    supplier_id TEXT
);

CREATE TABLE IF NOT EXISTS location_dim (
    location_id TEXT PRIMARY KEY,
    store_name TEXT,
    region TEXT NOT NULL,
    city TEXT,
    country TEXT
);

CREATE TABLE IF NOT EXISTS customer_fact (
    customer_id TEXT PRIMARY KEY,
    region TEXT,
    segment TEXT,
    orders_90d INTEGER,
    days_since_last_order INTEGER,
    return_rate NUMERIC,
    lifetime_value NUMERIC
);

CREATE TABLE IF NOT EXISTS sales_fact (
    transaction_id TEXT NOT NULL,
    transaction_date DATE NOT NULL,
    product_id TEXT NOT NULL REFERENCES product_dim(product_id),
    location_id TEXT NOT NULL REFERENCES location_dim(location_id),
    customer_id TEXT,
    units_sold INTEGER NOT NULL,
    unit_price NUMERIC NOT NULL,
    discount_amount NUMERIC DEFAULT 0,
    revenue NUMERIC NOT NULL,
    profit NUMERIC,
    returns INTEGER DEFAULT 0,
    promotion_flag BOOLEAN DEFAULT FALSE,
    PRIMARY KEY (transaction_id, product_id)
);

CREATE TABLE IF NOT EXISTS inventory_fact (
    snapshot_date DATE NOT NULL,
    product_id TEXT NOT NULL REFERENCES product_dim(product_id),
    location_id TEXT NOT NULL REFERENCES location_dim(location_id),
    current_stock INTEGER NOT NULL,
    reserved_stock INTEGER DEFAULT 0,
    lead_time_days INTEGER NOT NULL,
    safety_stock INTEGER DEFAULT 0,
    PRIMARY KEY (snapshot_date, product_id, location_id)
);

CREATE TABLE IF NOT EXISTS time_dim (
    date_key DATE PRIMARY KEY,
    day_of_week INTEGER NOT NULL,
    week_of_year INTEGER NOT NULL,
    month INTEGER NOT NULL,
    quarter INTEGER NOT NULL,
    year INTEGER NOT NULL,
    is_holiday BOOLEAN DEFAULT FALSE,
    holiday_name TEXT
);

CREATE INDEX IF NOT EXISTS idx_sales_fact_date ON sales_fact(transaction_date);
CREATE INDEX IF NOT EXISTS idx_sales_fact_product ON sales_fact(product_id);
CREATE INDEX IF NOT EXISTS idx_sales_fact_location ON sales_fact(location_id);
CREATE INDEX IF NOT EXISTS idx_inventory_product_location ON inventory_fact(product_id, location_id);
