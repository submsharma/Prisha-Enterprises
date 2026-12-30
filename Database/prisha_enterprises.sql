-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 30, 2026 at 07:58 AM
-- Server version: 10.11.20-MariaDB
-- PHP Version: 8.2.37

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `prisha_enterprises`
--

-- --------------------------------------------------------

--
-- Table structure for table `admin_users`
--

CREATE TABLE `admin_users` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(150) NOT NULL,
  `email` varchar(190) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` varchar(50) NOT NULL DEFAULT 'Admin',
  `status` tinyint(1) NOT NULL DEFAULT 1,
  `last_login` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `admin_users`
--

INSERT INTO `admin_users` (`id`, `name`, `email`, `password_hash`, `role`, `status`, `last_login`, `created_at`, `updated_at`) VALUES
(1, 'Prisha Enterprises', 'prisha@gmail.com', '$2b$12$m22.leSar4K2NkIS/4obPeSEhTIiBNbBD9/NUynUMknYSJD2JYF0q', 'Super Admin', 1, '2026-12-30 12:26:53', '2026-12-30 05:13:50', '2026-12-30 06:56:53'),
(2, 'As Contractors', 'as@gmail.com', '$2b$12$TUSjOvK.X87Ki2kYjUBb3uTaYnN5n0LBDJ4u7i3AOJ86V72Lazwla', 'Admin', 1, '2026-12-30 12:26:29', '2026-12-30 06:55:46', '2026-12-30 06:56:29');

-- --------------------------------------------------------

--
-- Table structure for table `brands`
--

CREATE TABLE `brands` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(150) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `brands`
--

INSERT INTO `brands` (`id`, `name`) VALUES
(1, 'A.S.Contractors Lucknow'),
(9, 'Action TESA'),
(20, 'AICA Sunmica'),
(5, 'Archidply'),
(6, 'Austin Plywood'),
(15, 'Blum'),
(21, 'Century Laminates'),
(2, 'CenturyPly'),
(16, 'Dorset'),
(24, 'Durian'),
(4, 'Duroply'),
(12, 'Ebco'),
(13, 'Godrej'),
(17, 'Greenlam'),
(3, 'Greenply'),
(11, 'Häfele'),
(10, 'Hettich'),
(7, 'Kitply'),
(18, 'Merino'),
(14, 'Ozone'),
(19, 'Royale Touche'),
(23, 'Stylam'),
(8, 'Sylvan Ply'),
(22, 'Virgo Laminates');

-- --------------------------------------------------------

--
-- Table structure for table `enquiries`
--

CREATE TABLE `enquiries` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(150) NOT NULL,
  `phone` varchar(30) NOT NULL,
  `email` varchar(150) DEFAULT NULL,
  `enquiry_type` varchar(100) DEFAULT NULL,
  `product_id` int(10) UNSIGNED DEFAULT NULL,
  `project_id` int(10) UNSIGNED DEFAULT NULL,
  `location` varchar(150) DEFAULT NULL,
  `message` text DEFAULT NULL,
  `status` enum('New','Contacted','In Progress','Converted','Closed') NOT NULL DEFAULT 'New',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `enquiries`
--

INSERT INTO `enquiries` (`id`, `name`, `phone`, `email`, `enquiry_type`, `product_id`, `project_id`, `location`, `message`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Naved', '9140847875', 'naved@gmail.com', 'Interior', NULL, NULL, 'Noida', 'hi i want to do some work', 'New', '2026-12-30 05:29:25', '2026-12-30 05:29:25');

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(200) NOT NULL,
  `slug` varchar(220) NOT NULL,
  `category_id` int(10) UNSIGNED DEFAULT NULL,
  `brand_id` int(10) UNSIGNED DEFAULT NULL,
  `brand_type` varchar(50) NOT NULL DEFAULT 'Own',
  `description` text DEFAULT NULL,
  `image` varchar(500) DEFAULT NULL,
  `applications` longtext DEFAULT NULL,
  `featured` tinyint(1) NOT NULL DEFAULT 0,
  `status` tinyint(1) NOT NULL DEFAULT 0,
  `deleted_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `name`, `slug`, `category_id`, `brand_id`, `brand_type`, `description`, `image`, `applications`, `featured`, `status`, `deleted_at`, `created_at`, `updated_at`) VALUES
(1, 'Durian 3-Seater Leatherette Sofa', 'durian-3-seater-leatherette-sofa', 1, 24, 'partner', 'Plush 3-seater living room sofa with kiln-dried solid wood frame, high-density foam cushioning, and easy-to-clean upholstery.', NULL, 'Living Room, Lounge, Waiting Area', 1, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(2, 'Floating Walnut TV Media Console', 'floating-walnut-tv-media-console', 1, 1, 'own', 'Wall-mounted TV unit finished in walnut laminate with soft-close storage drawers and concealed cable management channels.', NULL, 'Living Room, Home Theater, Apartment Interior', 1, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(3, 'Sliding Door Hydraulic Wardrobe', 'sliding-door-hydraulic-wardrobe', 2, 1, 'own', 'Space-saving 2-door sliding wardrobe built with 18mm HDHMR board, matte teak finish, full-length mirror, and internal organizer shelves.', NULL, 'Master Bedroom, Guest Room, Dressing Area', 1, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(4, 'King Size Hydraulic Storage Bed', 'king-size-hydraulic-storage-bed', 2, 24, 'partner', 'Engineered solid-wood king bed frame with smooth pneumatic lift-up under-bed storage and cushioned headboard.', NULL, 'Master Bedroom, Villa Interior', 0, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(5, '6-Seater Solid Wood Dining Set', '6-seater-solid-wood-dining-set', 3, 24, 'partner', 'Contemporary 6-seater dining table paired with upholstered ergonomic chairs and scratch-resistant matte polish.', NULL, 'Dining Room, Open Kitchen, Restaurant', 0, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(6, 'Crockery & Sideboard Display Unit', 'crockery-sideboard-display-unit', 3, 1, 'own', 'Custom modular crockery cabinet with tinted glass shutters, warm LED strip grooves, and spacious lower storage drawers.', NULL, 'Dining Room, Living Room', 0, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(7, 'L-Shaped Acrylic Modular Kitchen', 'l-shaped-acrylic-modular-kitchen', 4, 1, 'own', 'Ergonomic L-shaped kitchen built on BWP marine ply carcass with high-gloss acrylic shutters and SS304 tandem drawer channels.', NULL, 'Residential Kitchen, Apartment Remodeling', 1, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(8, 'Blum Aventos Overhead Lift System', 'blum-aventos-overhead-lift-system', 4, 15, 'partner', 'Smooth bi-fold overhead cabinet lift mechanism with integrated soft-close damping for effortless upper kitchen cabinet access.', NULL, 'Modular Kitchen, Upper Cabinets, Pantry', 1, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(9, 'Executive Modular Work Desk', 'executive-modular-work-desk', 5, 1, 'own', 'Spacious L-shaped office desk with integrated lockable pedestal drawers, wire grommets, and scratch-resistant laminate top.', NULL, 'Home Office, Corporate Cabin, Study Room', 0, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(10, 'Slim Foyer Shoe Rack & Bench', 'slim-foyer-shoe-rack-bench', 6, 1, 'own', 'Compact tilt-door shoe cabinet with cushioned seating top and ventilated rear panels, ideal for apartment entryways.', NULL, 'Entryway, Hallway, Foyer', 0, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(11, 'Modular Study Table with Bookshelf', 'modular-study-table-with-bookshelf', 7, 1, 'own', 'Ergonomic kids study workstation featuring rounded safety edges, overhead storage cubbies, and pin-up notice board.', NULL, 'Kids Room, Study Corner, Hostel', 0, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(12, 'All-Weather Patio Bistro Set', 'all-weather-patio-bistro-set', 8, 24, 'partner', 'UV-resistant wicker outdoor seating set with rust-proof powder-coated frame and tempered glass coffee table.', NULL, 'Balcony, Terrace, Garden, Patio', 0, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(13, 'CenturyPly Sainik 710 BWP Marine Plywood (19mm)', 'centuryply-sainik-710-bwp-19mm', 9, 2, 'partner', 'Boiling Water Proof (BWP) marine-grade plywood treated against borers and termites, engineered for heavy moisture areas.', NULL, 'Modular Kitchen, Bathroom Vanity, Wardrobe, Heavy Furniture', 1, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(14, 'Greenply Gold BWR Commercial Plywood (18mm)', 'greenply-gold-bwr-18mm', 9, 3, 'partner', 'Boiling Water Resistant (BWR) hardwood core plywood offering strong screw-holding capacity and dimensional stability.', NULL, 'Wardrobe, Beds, TV Unit, Office Furniture', 1, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(15, 'Duroply Duro Titanium Blockboard (19mm)', 'duroply-titanium-blockboard-19mm', 9, 4, 'partner', 'Seasoned pinewood blockboard ideal for long-span wardrobe shutters, heavy doors, and warp-free furniture panels.', NULL, 'Doors, Wardrobe Shutters, Bookshelves, Tables', 0, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(16, 'Action TESA HDHMR Board (18mm)', 'action-tesa-hdhmr-18mm', 9, 9, 'partner', 'High Density High Moisture Resistance board with uniform density, ideal for CNC routing, kitchen shutters, and wardrobes.', NULL, 'Modular Kitchen Shutters, CNC Jali, Wardrobes, Bathrooms', 1, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(17, 'Sylvan Ply Z+ Marine Grade Plywood (16mm)', 'sylvan-ply-z-plus-16mm', 9, 8, 'partner', 'IS:710 certified waterproof plywood engineered for long-lasting coastal and high-humidity residential interiors.', NULL, 'Kitchen Carcass, Bathroom Cabinets, Exterior Doors', 0, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(18, 'Hettich Sensys Soft-Close Concealed Hinges', 'hettich-sensys-soft-close-hinges', 10, 10, 'partner', 'Precision German-engineered soft-close hinges with integrated damper and tool-free clip-on mounting plate.', NULL, 'Kitchen Cabinets, Wardrobe Doors, TV Units', 1, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(19, 'Hafele Matrix Box Tandem Drawer Channel', 'hafele-matrix-box-tandem-drawer', 10, 11, 'partner', 'Heavy-duty double-wall metal drawer system supporting smooth full-extension gliding and silent soft-close action.', NULL, 'Modular Kitchen, Wardrobe Drawers, Office Storage', 1, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(20, 'Ebco Telescopic Ball Bearing Channel (20 inch)', 'ebco-telescopic-channel-20-inch', 10, 12, 'partner', 'Cold-rolled steel side-mount telescopic drawer slide with zinc plating and smooth ball-bearing movement.', NULL, 'Wardrobes, Study Desks, Dresser Drawers', 0, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(21, 'Godrej Mortise Door Lock Handle Set', 'godrej-mortise-door-lock-handle-set', 10, 13, 'partner', 'Corrosion-resistant stainless steel mortise lock with smooth lever handle and multi-pin brass cylinder.', NULL, 'Main Door, Bedroom Door, Office Cabin', 0, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(22, 'Ozone Glass Patch Fitting & Floor Spring', 'ozone-glass-patch-fitting-floor-spring', 10, 14, 'partner', 'Architectural-grade stainless steel hydraulic floor spring and patch fitting kit for frameless toughened glass doors.', NULL, 'Showrooms, Office Partitions, Balcony Doors', 0, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(23, 'Dorset Satin Brass Cabinet Handles', 'dorset-satin-brass-cabinet-handles', 10, 16, 'partner', 'Ergonomic solid zinc-alloy cabinet pull handles in brushed satin brass finish for modern wardrobes and kitchens.', NULL, 'Wardrobes, Kitchen Cabinets, Drawers, Sideboards', 0, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(24, 'Greenlam 1mm Matte Decorative Laminate', 'greenlam-1mm-matte-laminate', 11, 17, 'partner', 'Anti-bacterial, scratch-resistant high-pressure decorative laminate sheet ideal for contemporary furniture surfacing.', NULL, 'Wardrobes, Kitchen Shutters, Wall Paneling, Desks', 1, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(25, 'Merino High-Gloss Acrylic Laminate Sheet', 'merino-high-gloss-acrylic-laminate', 11, 18, 'partner', 'Mirror-like UV-resistant acrylic finish laminate offering vibrant color depth and easy stain wipe-down.', NULL, 'Modular Kitchen, TV Units, Retail Displays', 1, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(26, 'Royale Touche Luxury Textured Laminate', 'royale-touche-luxury-textured-laminate', 11, 19, 'partner', 'Deep-embossed architectural texture laminate designed to replicate natural wood grain and stone aesthetics.', NULL, 'Feature Walls, Master Wardrobes, Reception Desks', 0, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(27, 'AICA Sunmica Classic Woodgrain Laminate', 'aica-sunmica-classic-woodgrain-laminate', 11, 20, 'partner', 'Durable moisture- and heat-resistant decorative laminate in timeless oak and walnut woodgrain patterns.', NULL, 'Doors, Office Tables, Wardrobes, Shelving', 0, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41'),
(28, 'Century Laminates LookBook Designer Sheet', 'century-laminates-lookbook-designer', 11, 21, 'partner', 'Color-fast, scuff-resistant decorative sheet engineered for high-traffic residential and commercial interiors.', NULL, 'Kitchen Cabinets, Wall Cladding, Hotel Furniture', 0, 1, NULL, '2026-12-30 05:26:41', '2026-12-30 05:26:41');

-- --------------------------------------------------------

--
-- Table structure for table `product_categories`
--

CREATE TABLE `product_categories` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(150) NOT NULL,
  `slug` varchar(180) NOT NULL,
  `description` text DEFAULT NULL,
  `image` varchar(500) DEFAULT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `product_categories`
--

INSERT INTO `product_categories` (`id`, `name`, `slug`, `description`, `image`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Living Room', 'living-room', 'Sofas, sectionals, coffee tables, TV stands/media consoles, armchairs, ottomans, bookshelves', NULL, 1, '2026-12-30 05:19:04', '2026-12-30 05:19:04'),
(2, 'Bedroom', 'bedroom', 'Beds, bed frames, hydraulic wardrobes, nightstands, dressers, chests of drawers, and vanity tables.', NULL, 1, '2026-12-30 05:23:06', '2026-12-30 05:23:06'),
(3, 'Dining Room', 'dining-room', 'Dining tables, dining chairs, sideboards, buffets, bar stools, crockery units, and bar carts.', NULL, 1, '2026-12-30 05:23:06', '2026-12-30 05:23:06'),
(4, 'Modular Kitchen', 'modular-kitchen', 'L-shaped, U-shaped, and straight modular kitchens, tandem drawers, tall pantry units, and kitchen shutters.', NULL, 1, '2026-12-30 05:23:06', '2026-12-30 05:23:06'),
(5, 'Home Office', 'home-office', 'Study desks, computer tables, ergonomic office chairs, filing cabinets, credenzas, and bookshelves.', NULL, 1, '2026-12-30 05:23:06', '2026-12-30 05:23:06'),
(6, 'Entryway & Hallway', 'entryway-hallway', 'Console tables, shoe racks, coat racks, storage benches, and decorative hall partitions.', NULL, 1, '2026-12-30 05:23:06', '2026-12-30 05:23:06'),
(7, 'Kids & Nursery', 'kids-nursery', 'Bunk beds, cribs, study tables, toy chests, storage organizers, and themed bedroom furniture.', NULL, 1, '2026-12-30 05:23:06', '2026-12-30 05:23:06'),
(8, 'Outdoor & Patio', 'outdoor-patio', 'Weather-resistant patio dining sets, lounge chairs, outdoor sofas, hammocks, and garden swings.', NULL, 1, '2026-12-30 05:23:06', '2026-12-30 05:23:06'),
(9, 'Plywood & Boards', 'plywood-boards', 'BWP marine plywood, commercial ply, blockboards, MDF, HDHMR, and flush doors for custom furniture.', NULL, 1, '2026-12-30 05:23:06', '2026-12-30 05:23:06'),
(10, 'Hardware & Fittings', 'hardware-fittings', 'Soft-close hydraulic hinges, telescopic channels, wardrobe sliders, cabinet handles, and locks.', NULL, 1, '2026-12-30 05:23:06', '2026-12-30 05:23:06'),
(11, 'Laminates & Veneers', 'laminates-veneers', 'Decorative laminates, acrylic sheets, natural wood veneers, edge bands, and wall paneling.', NULL, 1, '2026-12-30 05:23:06', '2026-12-30 05:23:06');

-- --------------------------------------------------------

--
-- Table structure for table `projects`
--

CREATE TABLE `projects` (
  `id` int(10) UNSIGNED NOT NULL,
  `title` varchar(200) NOT NULL,
  `slug` varchar(220) NOT NULL,
  `category` varchar(100) NOT NULL,
  `location` varchar(150) NOT NULL,
  `duration` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `cover_image` varchar(500) DEFAULT NULL,
  `photos` longtext DEFAULT NULL,
  `services` longtext DEFAULT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `projects`
--

INSERT INTO `projects` (`id`, `title`, `slug`, `category`, `location`, `duration`, `description`, `cover_image`, `photos`, `services`, `status`, `created_at`, `updated_at`) VALUES
(1, '3BHK Contemporary Family Residence', '3bhk-contemporary-family-residence', 'Turnkey', 'Gomti Nagar, Lucknow', '45 days', 'Complete turnkey interior execution for a 3BHK apartment featuring an L-shaped high-gloss acrylic modular kitchen, hydraulic sliding wardrobes, false ceiling with warm cove lighting, and a custom walnut TV console.', 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80', '[\"https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80\",\"https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80\",\"https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80\"]', '[\"Interior design\",\"modular kitchen\",\"sliding wardrobes\",\"false ceiling\"]', 1, '2026-12-30 06:29:19', '2026-12-30 06:36:39'),
(2, 'Island Acrylic Modular Kitchen & Pantry', 'island-acrylic-modular-kitchen-pantry', 'Kitchen', 'Mughalsarai, Chandauli', '25 days', 'Modern U-shaped modular kitchen with a central breakfast island built on CenturyPly BWP marine plywood carcass, Merino high-gloss acrylic shutters, Hettich soft-close tandem drawers, and a tall pull-out pantry unit.', 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1200&q=80', '[\"https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1200&q=80\",\"https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1200&q=80\",\"https://images.unsplash.com/photo-1565538810643-b5bdb714032a?auto=format&fit=crop&w=1200&q=80\"]', '[\"Modular kitchen\",\"BWP marine carcass\",\"tandem drawers\",\"quartz countertop\"]', 1, '2026-12-30 06:29:19', '2026-12-30 06:36:28'),
(3, 'Master Bedroom Wardrobe & Panelling Suite', 'master-bedroom-wardrobe-panelling-suite', 'Residential', 'Sigra, Varanasi', '20 days', 'Floor-to-ceiling sliding wardrobe with tinted mirror shutters, fluted WPC wall panelling behind a custom upholstered hydraulic king bed, and floating bedside consoles with integrated warm LED lighting.', 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80', '[\"https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80\",\"https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80\",\"https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80\"]', '[\"Hydraulic wardrobe\",\"wall panelling\",\"custom bed\",\"bedroom lighting\"]', 1, '2026-12-30 06:29:19', '2026-12-30 06:36:21'),
(4, 'Luxury Living & Dining Woodwork Makeover', 'luxury-living-dining-woodwork-makeover', 'Residential', 'Hazratganj, Lucknow', '30 days', 'Bespoke living and dining transformation featuring a natural veneer TV feature wall, CNC-cut wooden room partition, glass-shutter crockery unit, and a custom 6-seater solid teak dining table.', 'https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?auto=format&fit=crop&w=1200&q=80', '[\"https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?auto=format&fit=crop&w=1200&q=80\",\"https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=1200&q=80\",\"https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80\"]', '[\"TV media console\",\"CNC partition\",\"crockery unit\",\"custom dining furniture\"]', 1, '2026-12-30 06:29:19', '2026-12-30 06:36:15'),
(5, 'Corporate Executive Office & Conference Studio', 'corporate-executive-office-conference-studio', 'Commercial', 'Indira Nagar, Lucknow', '35 days', 'Modern commercial workspace designed with acoustic laminated wall panels, a 10-seater conference table with concealed power ports, frameless toughened glass partitions with Ozone floor springs, and modular workstations.', 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80', '[\"https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80\",\"https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80\",\"https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=80\"]', '[\"Office workstations\",\"glass partitions\",\"conference table\",\"acoustic panelling\"]', 1, '2026-12-30 06:29:19', '2026-12-30 06:36:06'),
(6, '4BHK Duplex Villa Turnkey Woodwork', '4bhk-duplex-villa-turnkey-woodwork', 'Residential', 'Lanka, Varanasi', '60 days', 'End-to-end architectural woodwork for a duplex villa including main teakwood entrance door, staircase wooden cladding, modular kitchen with Blum lift systems, walk-in closet, and outdoor patio pergola.', 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80', '[\"https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80\",\"https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&w=1200&q=80\",\"https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80\"]', '[\"Turnkey woodwork\",\"walk-in wardrobe\",\"modular kitchen\",\"main door & staircase\"]', 1, '2026-12-30 06:29:19', '2026-12-30 06:33:42');

-- --------------------------------------------------------

--
-- Table structure for table `seo_settings`
--

CREATE TABLE `seo_settings` (
  `page_key` varchar(80) NOT NULL,
  `meta_title` varchar(70) NOT NULL,
  `meta_description` varchar(160) NOT NULL,
  `keywords` text NOT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admin_users`
--
ALTER TABLE `admin_users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_admin_users_email` (`email`);

--
-- Indexes for table `brands`
--
ALTER TABLE `brands`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_brands_name` (`name`);

--
-- Indexes for table `enquiries`
--
ALTER TABLE `enquiries`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_enquiries_status_created` (`status`,`created_at`),
  ADD KEY `idx_enquiries_created_at` (`created_at`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_products_slug` (`slug`),
  ADD KEY `idx_products_category_id` (`category_id`),
  ADD KEY `idx_products_brand_id` (`brand_id`),
  ADD KEY `idx_products_status_featured_created` (`status`,`featured`,`created_at`);

--
-- Indexes for table `product_categories`
--
ALTER TABLE `product_categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_product_categories_slug` (`slug`),
  ADD KEY `idx_product_categories_created` (`created_at`,`id`);

--
-- Indexes for table `projects`
--
ALTER TABLE `projects`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_projects_slug` (`slug`),
  ADD KEY `idx_projects_status_created` (`status`,`created_at`);

--
-- Indexes for table `seo_settings`
--
ALTER TABLE `seo_settings`
  ADD PRIMARY KEY (`page_key`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admin_users`
--
ALTER TABLE `admin_users`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `brands`
--
ALTER TABLE `brands`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

--
-- AUTO_INCREMENT for table `enquiries`
--
ALTER TABLE `enquiries`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=29;

--
-- AUTO_INCREMENT for table `product_categories`
--
ALTER TABLE `product_categories`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `projects`
--
ALTER TABLE `projects`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `fk_products_brand` FOREIGN KEY (`brand_id`) REFERENCES `brands` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
