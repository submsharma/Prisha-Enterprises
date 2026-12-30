CREATE DATABASE IF NOT EXISTS prisha_enterprises
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE prisha_enterprises;

CREATE TABLE IF NOT EXISTS admin_users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'Admin',
  status TINYINT(1) NOT NULL DEFAULT 1,
  last_login DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_admin_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS brands (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_brands_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS product_categories (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  slug VARCHAR(180) NOT NULL,
  description TEXT NULL,
  image VARCHAR(500) NULL,
  status TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_product_categories_slug (slug),
  KEY idx_product_categories_created (created_at, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS products (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(200) NOT NULL,
  slug VARCHAR(220) NOT NULL,
  category_id INT UNSIGNED NULL,
  brand_id INT UNSIGNED NULL,
  brand_type VARCHAR(50) NOT NULL DEFAULT 'Own',
  description TEXT NULL,
  image VARCHAR(500) NULL,
  applications LONGTEXT NULL,
  featured TINYINT(1) NOT NULL DEFAULT 0,
  status TINYINT(1) NOT NULL DEFAULT 0,
  deleted_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_products_slug (slug),
  KEY idx_products_category_id (category_id),
  KEY idx_products_brand_id (brand_id),
  KEY idx_products_status_featured_created (status, featured, created_at),
  CONSTRAINT fk_products_brand
    FOREIGN KEY (brand_id) REFERENCES brands (id)
    ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS projects (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(200) NOT NULL,
  slug VARCHAR(220) NOT NULL,
  category VARCHAR(100) NOT NULL,
  location VARCHAR(150) NOT NULL,
  duration VARCHAR(100) NOT NULL,
  description TEXT NULL,
  cover_image VARCHAR(500) NULL,
  photos LONGTEXT NULL,
  services LONGTEXT NULL,
  status TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_projects_slug (slug),
  KEY idx_projects_status_created (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS enquiries (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  email VARCHAR(150) NULL,
  enquiry_type VARCHAR(100) NULL,
  product_id INT UNSIGNED NULL,
  project_id INT UNSIGNED NULL,
  location VARCHAR(150) NULL,
  message TEXT NULL,
  status ENUM('New', 'Contacted', 'In Progress', 'Converted', 'Closed') NOT NULL DEFAULT 'New',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_enquiries_status_created (status, created_at),
  KEY idx_enquiries_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS seo_settings (
  page_key VARCHAR(80) NOT NULL,
  meta_title VARCHAR(70) NOT NULL,
  meta_description VARCHAR(160) NOT NULL,
  keywords TEXT NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (page_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO seo_settings (page_key, meta_title, meta_description, keywords) VALUES
  ('home', 'Prisha Enterprises | Plywood, Laminates & Interiors', 'Explore plywood, laminates, hardware, and interior solutions from Prisha Enterprises for residential and commercial spaces.', 'plywood, laminates, hardware, interior solutions'),
  ('about', 'About Prisha Enterprises | Building Materials & Interiors', 'Learn about Prisha Enterprises and our range of building materials, interior products, and complete interior solutions.', 'Prisha Enterprises, interior products, building materials'),
  ('products', 'Plywood, Laminates & Interior Products | Prisha Enterprises', 'Browse plywood, laminates, hardware, and interior products for residential and commercial projects.', 'plywood, laminates, hardware, interior products'),
  ('brands', 'Brands | Prisha Enterprises', 'Discover building material and interior product brands available through Prisha Enterprises.', 'interior product brands, building material brands'),
  ('interior-solutions', 'Interior Design & Home Solutions | Prisha Enterprises', 'Explore kitchen, wardrobe, bedroom, living room, and complete interior solutions from Prisha Enterprises.', 'interior design, modular kitchen, wardrobes, home interiors'),
  ('contracting', 'Interior Contracting & Turnkey Projects | Prisha Enterprises', 'Explore interior contracting and turnkey project services from Prisha Enterprises.', 'interior contracting, turnkey interior projects'),
  ('projects', 'Interior Projects & Portfolio | Prisha Enterprises', 'View completed interior design, renovation, and turnkey projects by Prisha Enterprises.', 'interior projects, renovation, turnkey interiors'),
  ('contact', 'Contact Prisha Enterprises | Product & Interior Enquiries', 'Contact Prisha Enterprises for product enquiries, interior planning, and project consultation.', 'contact Prisha Enterprises, product enquiry, interior consultation');
