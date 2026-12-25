-- =====================================================================
-- Magical Hair Studio — Extended E-Commerce & Admin MySQL Schema
-- Run: mysql -u root -p < schema.sql
-- =====================================================================

CREATE DATABASE IF NOT EXISTS magical_hair_studio
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE magical_hair_studio;

-- 1. Admins Table (separate credential login from customer OTP)
CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(191) NOT NULL UNIQUE,
  full_name VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(40) NOT NULL DEFAULT 'super_admin',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  last_login_at DATETIME DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Users Table (Customer Email OTP login)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(191) NOT NULL UNIQUE,
  full_name VARCHAR(150) DEFAULT NULL,
  phone VARCHAR(30) DEFAULT NULL,
  gender VARCHAR(30) DEFAULT NULL,
  date_of_birth DATE DEFAULT NULL,
  hair_type VARCHAR(60) DEFAULT NULL,
  notes TEXT DEFAULT NULL,
  is_verified TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 3. Email OTPs Table
CREATE TABLE IF NOT EXISTS email_otps (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(191) NOT NULL,
  otp_hash VARCHAR(128) NOT NULL,
  expires_at DATETIME NOT NULL,
  used TINYINT(1) NOT NULL DEFAULT 0,
  attempts INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email_otps_lookup (email, used, expires_at)
);

-- 4. Shipping Addresses with Geolocation Coordinates
CREATE TABLE IF NOT EXISTS user_addresses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  label VARCHAR(50) NOT NULL DEFAULT 'Home',
  recipient_name VARCHAR(150) DEFAULT NULL,
  phone VARCHAR(30) DEFAULT NULL,
  address_line VARCHAR(255) NOT NULL,
  landmark VARCHAR(180) DEFAULT NULL,
  city VARCHAR(120) DEFAULT NULL,
  state VARCHAR(120) DEFAULT NULL,
  pincode VARCHAR(20) DEFAULT NULL,
  country VARCHAR(100) DEFAULT 'India',
  latitude DECIMAL(10, 7) DEFAULT NULL,
  longitude DECIMAL(10, 7) DEFAULT NULL,
  is_default TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_addresses_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 5. Categories Table (Parent for Subcategories via Foreign Key)
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(80) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  tagline VARCHAR(200) DEFAULT NULL,
  image VARCHAR(255) NOT NULL DEFAULT '/images/banner-cutting.jpg',
  icon_key VARCHAR(40) NOT NULL DEFAULT 'cutting',
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 6. Subcategories Table (Foreign Key -> categories.id)
CREATE TABLE IF NOT EXISTS subcategories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  group_heading VARCHAR(120) NOT NULL DEFAULT 'Signature Selection',
  slug VARCHAR(100) NOT NULL UNIQUE,
  name VARCHAR(140) NOT NULL,
  description VARCHAR(220) DEFAULT NULL,
  image VARCHAR(255) NOT NULL DEFAULT '/images/banner-cutting.jpg',
  badge VARCHAR(30) DEFAULT NULL,
  price_label VARCHAR(40) DEFAULT NULL,
  featured_product_id VARCHAR(80) DEFAULT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_subcategories_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
  INDEX idx_subcategories_category (category_id)
);

-- 7. Product Masters (Mapped inside Product Creation)
CREATE TABLE IF NOT EXISTS master_brands (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  code VARCHAR(40) DEFAULT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS master_hair_types (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  description VARCHAR(200) DEFAULT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS master_units (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  symbol VARCHAR(30) DEFAULT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS master_tags (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE,
  color VARCHAR(30) NOT NULL DEFAULT '#C59B5F',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS master_taxes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  rate_percent DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. Catalog Products & Studio Services (linked to Category, Subcategory & all Masters)
CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(80) PRIMARY KEY,
  sku VARCHAR(60) DEFAULT NULL,
  name VARCHAR(180) NOT NULL,
  category VARCHAR(40) NOT NULL DEFAULT 'cutting',
  category_id INT DEFAULT NULL,
  subcategory_id INT DEFAULT NULL,
  brand_id INT DEFAULT NULL,
  hair_type_id INT DEFAULT NULL,
  unit_id INT DEFAULT NULL,
  tag_id INT DEFAULT NULL,
  tax_id INT DEFAULT NULL,
  category_label VARCHAR(80) NOT NULL,
  description TEXT NOT NULL,
  long_description TEXT NOT NULL,
  price INT NOT NULL,
  original_price INT DEFAULT NULL,
  stock_qty INT NOT NULL DEFAULT 25,
  badge VARCHAR(60) DEFAULT NULL,
  duration_or_size VARCHAR(80) NOT NULL,
  image VARCHAR(255) NOT NULL,
  gallery_json JSON NOT NULL,
  rating DECIMAL(2, 1) NOT NULL DEFAULT 4.9,
  reviews_count INT NOT NULL DEFAULT 0,
  highlights_json JSON NOT NULL,
  included_json JSON NOT NULL,
  care_note TEXT NOT NULL,
  stylists_json JSON NOT NULL,
  faqs_json JSON NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
  CONSTRAINT fk_products_subcategory FOREIGN KEY (subcategory_id) REFERENCES subcategories(id) ON DELETE SET NULL,
  CONSTRAINT fk_products_brand FOREIGN KEY (brand_id) REFERENCES master_brands(id) ON DELETE SET NULL,
  CONSTRAINT fk_products_hair_type FOREIGN KEY (hair_type_id) REFERENCES master_hair_types(id) ON DELETE SET NULL,
  CONSTRAINT fk_products_unit FOREIGN KEY (unit_id) REFERENCES master_units(id) ON DELETE SET NULL,
  CONSTRAINT fk_products_tag FOREIGN KEY (tag_id) REFERENCES master_tags(id) ON DELETE SET NULL,
  CONSTRAINT fk_products_tax FOREIGN KEY (tax_id) REFERENCES master_taxes(id) ON DELETE SET NULL
);

-- 9. Pending Cart Items (Dynamic DB sync for Admin Pending Carts analytics)
CREATE TABLE IF NOT EXISTS cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id VARCHAR(80) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  service_mode ENUM('store', 'home') NOT NULL DEFAULT 'store',
  booking_date VARCHAR(60) DEFAULT NULL,
  booking_time VARCHAR(40) DEFAULT NULL,
  stylist VARCHAR(120) DEFAULT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_product_mode (user_id, product_id, service_mode),
  CONSTRAINT fk_cart_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_cart_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 10. Pending Wishlist Items (Dynamic DB sync for Admin Pending Wishlists analytics)
CREATE TABLE IF NOT EXISTS wishlist_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id VARCHAR(80) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_wishlist_user_product (user_id, product_id),
  CONSTRAINT fk_wishlist_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_wishlist_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 11. Orders & Fulfillment / Returns
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_ref VARCHAR(40) NOT NULL UNIQUE,
  user_id INT NOT NULL,
  customer_name VARCHAR(150) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  email VARCHAR(191) DEFAULT NULL,
  service_mode ENUM('store', 'home') NOT NULL DEFAULT 'store',
  shipping_address TEXT DEFAULT NULL,
  latitude DECIMAL(10, 7) DEFAULT NULL,
  longitude DECIMAL(10, 7) DEFAULT NULL,
  notes TEXT DEFAULT NULL,
  payment_method VARCHAR(60) NOT NULL,
  promo_code VARCHAR(40) DEFAULT NULL,
  subtotal INT NOT NULL,
  home_service_fee INT NOT NULL DEFAULT 0,
  discount INT NOT NULL DEFAULT 0,
  total_amount INT NOT NULL,
  status VARCHAR(40) NOT NULL DEFAULT 'Confirmed',
  fulfillment_status ENUM('Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled') NOT NULL DEFAULT 'Confirmed',
  return_status ENUM('None', 'Requested', 'Approved', 'Picked Up', 'Refunded', 'Rejected') NOT NULL DEFAULT 'None',
  tracking_number VARCHAR(100) DEFAULT NULL,
  return_reason TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 12. Order Line Items
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id VARCHAR(80) NOT NULL,
  product_name VARCHAR(180) NOT NULL,
  image VARCHAR(255) DEFAULT NULL,
  quantity INT NOT NULL DEFAULT 1,
  unit_price INT NOT NULL,
  home_service_fee INT NOT NULL DEFAULT 0,
  service_mode ENUM('store', 'home') NOT NULL DEFAULT 'store',
  booking_date VARCHAR(60) DEFAULT NULL,
  booking_time VARCHAR(40) DEFAULT NULL,
  stylist VARCHAR(120) DEFAULT NULL,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- 13. Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT DEFAULT NULL,
  title VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  tag VARCHAR(40) NOT NULL DEFAULT 'Studio',
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_notifications_user (user_id, is_read)
);

-- =====================================================================
-- SEED DATA (Safe idempotent inserts)
-- =====================================================================

-- Categories
INSERT INTO categories (slug, name, tagline, image, icon_key, sort_order) VALUES
('cutting', 'Hair Cutting', 'Precision cuts, layers & blowouts', '/images/banner-cutting.jpg', 'cutting', 1),
('solutions', 'Hair Solutions', 'Scalp therapy, elixirs & bond care', '/images/banner-solutions.jpg', 'solutions', 2),
('wigs', 'Custom Wigs', 'Hand-tied HD lace & crown toppers', '/images/banner-wigs.jpg', 'wigs', 3),
('color', 'Color & Gloss', 'Balayage, toning & mirror glaze', '/images/sub-balayage.jpg', 'color', 4)
ON DUPLICATE KEY UPDATE name = VALUES(name), image = VALUES(image), tagline = VALUES(tagline);

-- Subcategories (linked by Foreign Key category_id)
INSERT INTO subcategories (category_id, group_heading, slug, name, description, image, badge, price_label, featured_product_id, sort_order)
SELECT id, 'Signature Haircuts', 'precision-bob-lob', 'Precision Bob & Lob', 'Crisp architectural ends & shape', '/images/banner-cutting.jpg', 'Popular', '₹1,499', 'cut-signature', 1 FROM categories WHERE slug = 'cutting'
ON DUPLICATE KEY UPDATE name = VALUES(name), image = VALUES(image);

INSERT INTO subcategories (category_id, group_heading, slug, name, description, image, badge, price_label, featured_product_id, sort_order)
SELECT id, 'Signature Haircuts', 'butterfly-layers', 'Butterfly Layers', 'Voluminous face-framing cascade', '/images/sub-layers.jpg', 'New', '₹1,899', 'cut-layers', 2 FROM categories WHERE slug = 'cutting'
ON DUPLICATE KEY UPDATE name = VALUES(name), image = VALUES(image);

INSERT INTO subcategories (category_id, group_heading, slug, name, description, image, badge, price_label, featured_product_id, sort_order)
SELECT id, 'Styling & Finish', 'bridal-event-waves', 'Bridal & Event Waves', 'Sculpted soft-glam ripples', '/images/sub-bridal-waves.jpg', 'Pro', '₹2,999', 'cut-bridal', 3 FROM categories WHERE slug = 'cutting'
ON DUPLICATE KEY UPDATE name = VALUES(name), image = VALUES(image);

INSERT INTO subcategories (category_id, group_heading, slug, name, description, image, badge, price_label, featured_product_id, sort_order)
SELECT id, 'Scalp & Root Elixirs', 'golden-growth-serum', 'Golden Growth Serum', 'Cold-pressed root density drops', '/images/banner-solutions.jpg', 'Popular', '₹1,299', 'sol-elixir', 1 FROM categories WHERE slug = 'solutions'
ON DUPLICATE KEY UPDATE name = VALUES(name), image = VALUES(image);

INSERT INTO subcategories (category_id, group_heading, slug, name, description, image, badge, price_label, featured_product_id, sort_order)
SELECT id, 'Repair Treatments', 'velvet-keratin-bond', 'Velvet Keratin Bond', '90-min mirror-smooth infusion', '/images/sub-keratin.jpg', 'Pro', '₹3,499', 'sol-keratin', 2 FROM categories WHERE slug = 'solutions'
ON DUPLICATE KEY UPDATE name = VALUES(name), image = VALUES(image);

INSERT INTO subcategories (category_id, group_heading, slug, name, description, image, badge, price_label, featured_product_id, sort_order)
SELECT id, 'Lace Front Units', 'honey-wave-hd-lace', 'Honey Wave HD Lace', 'Pre-plucked 20 in Remy waves', '/images/banner-wigs.jpg', 'New', '₹14,999', 'wig-honey', 1 FROM categories WHERE slug = 'wigs'
ON DUPLICATE KEY UPDATE name = VALUES(name), image = VALUES(image);

INSERT INTO subcategories (category_id, group_heading, slug, name, description, image, badge, price_label, featured_product_id, sort_order)
SELECT id, 'Lace Front Units', 'espresso-silk-straight', 'Espresso Silk Straight', 'Glass-hair sleek finish', '/images/sub-straight-wig.jpg', 'Popular', '₹12,499', 'wig-espresso', 2 FROM categories WHERE slug = 'wigs'
ON DUPLICATE KEY UPDATE name = VALUES(name), image = VALUES(image);

INSERT INTO subcategories (category_id, group_heading, slug, name, description, image, badge, price_label, featured_product_id, sort_order)
SELECT id, 'Dimensional Color', 'soft-balayage-melt', 'Soft Balayage Melt', 'Sun-kissed hand-painted blend', '/images/sub-balayage.jpg', 'Popular', '₹4,299', 'color-balayage', 1 FROM categories WHERE slug = 'color'
ON DUPLICATE KEY UPDATE name = VALUES(name), image = VALUES(image);

-- Masters
INSERT INTO master_brands (name, code) VALUES
('Magical Atelier', 'MHS'),
('Kérastase Botanical', 'KER'),
('Aurelia Remy', 'AUR')
ON DUPLICATE KEY UPDATE code = VALUES(code);

INSERT INTO master_hair_types (name, description) VALUES
('All Hair Types', 'Suitable across straight, wavy & curly textures'),
('Fine & Straight', 'Adds airy volume without weight'),
('Wavy & Frizz-Prone', 'Humidity control and smooth shine'),
('Coarse & Treated', 'Deep bond & moisture restoration')
ON DUPLICATE KEY UPDATE description = VALUES(description);

INSERT INTO master_units (name, symbol) VALUES
('60 min session', '60m'),
('90 min session', '90m'),
('50 ml dropper', '50ml'),
('18 in Cap', '18"'),
('20 in Cap', '20"')
ON DUPLICATE KEY UPDATE symbol = VALUES(symbol);

INSERT INTO master_tags (name, color) VALUES
('Most Booked', '#C59B5F'),
('Trending', '#B76E79'),
('Bestseller', '#1F5E4B'),
('Limited Drop', '#8F6A35'),
('New Arrival', '#1E3A5F')
ON DUPLICATE KEY UPDATE color = VALUES(color);

INSERT INTO master_taxes (name, rate_percent) VALUES
('GST 5%', 5.00),
('GST 12%', 12.00),
('GST 18%', 18.00),
('Exempt 0%', 0.00)
ON DUPLICATE KEY UPDATE rate_percent = VALUES(rate_percent);
