-- =========================================
-- USERS
-- =========================================

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- =========================================
-- CATEGORIES
-- =========================================

CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- =========================================
-- PRODUCTS
-- =========================================

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    category_id INTEGER
        REFERENCES categories(id)
        ON DELETE SET NULL,

    name VARCHAR(200) NOT NULL,
    description TEXT,

    price NUMERIC(12, 2)
        NOT NULL
        CHECK (price >= 0),

    brand VARCHAR(100),

    featured BOOLEAN
        DEFAULT FALSE,

    created_at TIMESTAMP
        DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP
        DEFAULT CURRENT_TIMESTAMP
);


-- =========================================
-- PRODUCT IMAGES
-- =========================================

CREATE TABLE IF NOT EXISTS product_images (
    id SERIAL PRIMARY KEY,

    product_id INTEGER NOT NULL
        REFERENCES products(id)
        ON DELETE CASCADE,

    image_url TEXT NOT NULL,

    is_primary BOOLEAN
        DEFAULT FALSE,

    created_at TIMESTAMP
        DEFAULT CURRENT_TIMESTAMP
);


-- =========================================
-- PRODUCT VARIANTS
-- =========================================

CREATE TABLE IF NOT EXISTS product_variants (
    id SERIAL PRIMARY KEY,

    product_id INTEGER NOT NULL
        REFERENCES products(id)
        ON DELETE CASCADE,

    variant_name VARCHAR(100) NOT NULL,

    variant_value VARCHAR(100) NOT NULL
);


-- =========================================
-- INVENTORY
-- =========================================

CREATE TABLE IF NOT EXISTS inventory (
    id SERIAL PRIMARY KEY,

    product_id INTEGER NOT NULL
        REFERENCES products(id)
        ON DELETE CASCADE,

    variant_id INTEGER
        REFERENCES product_variants(id)
        ON DELETE CASCADE,

    quantity INTEGER
        NOT NULL
        DEFAULT 0
        CHECK (quantity >= 0),

    updated_at TIMESTAMP
        DEFAULT CURRENT_TIMESTAMP
);


-- =========================================
-- ADDRESSES
-- =========================================

CREATE TABLE IF NOT EXISTS addresses (
    id SERIAL PRIMARY KEY,

    user_id INTEGER
        REFERENCES users(id)
        ON DELETE CASCADE,

    full_name VARCHAR(150)
        NOT NULL,

    phone VARCHAR(30)
        NOT NULL,

    address_line VARCHAR(255)
        NOT NULL,

    city VARCHAR(100)
        NOT NULL,

    state VARCHAR(100),

    country VARCHAR(100)
        NOT NULL,

    postal_code VARCHAR(20),

    created_at TIMESTAMP
        DEFAULT CURRENT_TIMESTAMP
);


-- =========================================
-- ORDERS
-- =========================================

CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,

    user_id INTEGER
        REFERENCES users(id)
        ON DELETE SET NULL,

    customer_email VARCHAR(255),

    total_amount NUMERIC(12, 2)
        NOT NULL
        CHECK (total_amount >= 0),

    status VARCHAR(30)
        NOT NULL
        DEFAULT 'pending',

    payment_status VARCHAR(30)
        NOT NULL
        DEFAULT 'pending',

    shipping_address_id INTEGER
        REFERENCES addresses(id)
        ON DELETE SET NULL,

    fulfillment_method VARCHAR(20)
        NOT NULL
        DEFAULT 'delivery'
        CHECK (
            fulfillment_method
            IN ('delivery', 'pickup')
        ),

    delivery_fee NUMERIC(12, 2)
        NOT NULL
        DEFAULT 0,

    delivery_estimate VARCHAR(100),

    pickup_location TEXT,

    pickup_hours VARCHAR(255),

    created_at TIMESTAMP
        DEFAULT CURRENT_TIMESTAMP
);


-- =========================================
-- ORDER ITEMS
-- =========================================

CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,

    order_id INTEGER NOT NULL
        REFERENCES orders(id)
        ON DELETE CASCADE,

    product_id INTEGER
        REFERENCES products(id)
        ON DELETE SET NULL,

    variant_id INTEGER
        REFERENCES product_variants(id)
        ON DELETE SET NULL,

    quantity INTEGER
        NOT NULL
        CHECK (quantity > 0),

    price NUMERIC(12, 2)
        NOT NULL
        CHECK (price >= 0)
);


-- =========================================
-- PAYMENTS
-- =========================================

CREATE TABLE IF NOT EXISTS payments (
    id SERIAL PRIMARY KEY,

    order_id INTEGER NOT NULL
        REFERENCES orders(id)
        ON DELETE CASCADE,

    provider VARCHAR(50)
        NOT NULL,

    transaction_reference VARCHAR(255)
        UNIQUE,

    amount NUMERIC(12, 2)
        NOT NULL
        CHECK (amount >= 0),

    status VARCHAR(30)
        NOT NULL
        DEFAULT 'pending',

    created_at TIMESTAMP
        DEFAULT CURRENT_TIMESTAMP
);


-- =========================================
-- STORE SETTINGS
-- =========================================

CREATE TABLE IF NOT EXISTS store_settings (
    id SERIAL PRIMARY KEY,

    store_name VARCHAR(150)
        NOT NULL
        DEFAULT 'The Monarch Collection',

    delivery_fee NUMERIC(12, 2)
        NOT NULL
        DEFAULT 0,

    delivery_estimate VARCHAR(100)
        NOT NULL
        DEFAULT '2–4 business days',

    pickup_location TEXT,

    pickup_hours VARCHAR(255),

    updated_at TIMESTAMP
        DEFAULT CURRENT_TIMESTAMP
);


-- =========================================
-- ORDER NOTIFICATIONS
-- =========================================

CREATE TABLE IF NOT EXISTS order_notifications (
    id SERIAL PRIMARY KEY,

    order_id INTEGER NOT NULL
        REFERENCES orders(id)
        ON DELETE CASCADE,

    notification_type VARCHAR(50)
        NOT NULL,

    status VARCHAR(20)
        NOT NULL
        DEFAULT 'pending',

    sent_at TIMESTAMP,

    created_at TIMESTAMP
        DEFAULT CURRENT_TIMESTAMP,

    UNIQUE (
        order_id,
        notification_type
    )
);