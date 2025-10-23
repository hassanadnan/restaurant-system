# Requirements Document

## Introduction

This document outlines the requirements for a comprehensive restaurant management system that includes an administrative portal ("Mina sidor") for restaurant operators and customer-facing ordering channels (web and mobile). The system is designed for the Swedish market with Swedish locale (sv-SE) and SEK currency support.

The system builds upon an existing Next.js application with basic menu display functionality and extends it to include full restaurant operations management, order processing, and multi-channel customer ordering capabilities.

## Requirements

### Requirement 1: Administrative Dashboard (Översikt)

**User Story:** As a restaurant manager, I want a comprehensive dashboard to monitor sales, orders, and financial data, so that I can make informed business decisions and track restaurant performance.

#### Acceptance Criteria

1. WHEN I access the dashboard THEN the system SHALL display a sales report with date filter functionality
2. WHEN I select a date range THEN the system SHALL generate accurate sales totals and allow CSV/PDF export
3. WHEN new orders are placed THEN the system SHALL display them in the "Latest Orders" section within 10 seconds
4. WHEN I view sales data THEN the system SHALL show monthly aggregated sales in SEK with pagination
5. WHEN I access payout reports THEN the system SHALL display weekly payout data with download functionality
6. WHEN I view invoices THEN the system SHALL show outstanding invoices with due dates and amounts

### Requirement 2: Menu Management System (Maträtter)

**User Story:** As a restaurant operator, I want to manage dishes with categories, pricing, and availability, so that I can maintain an accurate and up-to-date menu for customers.

#### Acceptance Criteria

1. WHEN I navigate menu categories THEN the system SHALL display dishes organized by categories (Dagens Lunch, Pizzor, etc.)
2. WHEN I search for dishes THEN the system SHALL return results by name or dish number within 2 seconds
3. WHEN I toggle stock availability THEN the system SHALL reflect changes on customer channels within 60 seconds (p95)
4. WHEN I edit dish details THEN the system SHALL allow modification of pricing, ingredients, and options
5. WHEN I apply bulk operations THEN the system SHALL support copying dishes, reordering, and batch price updates
6. WHEN I configure discounts THEN the system SHALL support fixed/percentage discounts with time windows and delivery scope

### Requirement 3: Ingredient Management System (Ingredienser)

**User Story:** As a restaurant staff member, I want to manage ingredients with pricing, categories, and stock levels, so that I can control dish customization options and costs.

#### Acceptance Criteria

1. WHEN I view ingredients THEN the system SHALL organize them by categories (Dessert, Drycker, Grönsaker, etc.)
2. WHEN I edit ingredient details THEN the system SHALL allow inline editing of price, tax rate, and stock status
3. WHEN I update ingredient availability THEN the system SHALL propagate changes to associated dishes immediately
4. WHEN I use bulk tools THEN the system SHALL support filtering and batch operations on ingredients
5. WHEN I import ingredients THEN the system SHALL provide preview, validation, and rollback functionality
6. WHEN I configure ingredient discounts THEN the system SHALL support percentage and fixed discounts with delivery scope

### Requirement 4: Image Gallery Management (Bildgalleri)

**User Story:** As a restaurant manager, I want to upload and manage images for dishes and ingredients, so that I can enhance the visual appeal of my menu on customer channels.

#### Acceptance Criteria

1. WHEN I upload images THEN the system SHALL accept JPEG/PNG/WebP formats with size limits
2. WHEN I drag and drop images THEN the system SHALL provide visual feedback and show thumbnails within 5 seconds
3. WHEN I manage images THEN the system SHALL allow delete, replace, reorder, and caption functionality
4. WHEN I assign images to dishes THEN the system SHALL display them on web and mobile channels
5. WHEN the gallery is empty THEN the system SHALL show appropriate empty state messaging
6. WHEN I reorder images THEN the system SHALL persist the new order to customer channels

### Requirement 5: Opening Hours Management (Öppettider)

**User Story:** As a restaurant manager, I want to set and manage opening hours for pickup and delivery, so that customers can only place orders during operational hours.

#### Acceptance Criteria

1. WHEN I configure hours THEN the system SHALL support separate schedules for pickup (Avhämtning) and delivery (Utkörning)
2. WHEN I edit daily schedules THEN the system SHALL allow per-weekday configuration with multiple time periods
3. WHEN I add time periods THEN the system SHALL support date ranges, weekday selection, and closure settings
4. WHEN I update hours THEN the system SHALL enforce availability on customer channels immediately
5. WHEN customers attempt to order THEN the system SHALL only allow scheduling within open windows
6. WHEN I use bulk operations THEN the system SHALL support adding and clearing time periods across multiple days

### Requirement 6: Customer Web Ordering Channel

**User Story:** As a customer, I want to browse the menu, customize dishes, and place orders online, so that I can conveniently order food for pickup or delivery.

#### Acceptance Criteria

1. WHEN I browse the menu THEN the system SHALL display dishes organized by categories with images and descriptions
2. WHEN I view dish details THEN the system SHALL show ingredients, customization options, and current availability
3. WHEN I customize dishes THEN the system SHALL allow ingredient additions/removals with price adjustments
4. WHEN I add items to cart THEN the system SHALL calculate totals including taxes, discounts, and delivery fees
5. WHEN I checkout THEN the system SHALL support pickup/delivery selection with address validation
6. WHEN I complete payment THEN the system SHALL process payment securely and send confirmation notifications
7. WHEN I track orders THEN the system SHALL provide real-time status updates and estimated completion times

### Requirement 7: Mobile Application Ordering

**User Story:** As a mobile customer, I want a native or hybrid mobile app to order food, so that I can have a convenient mobile-optimized ordering experience.

#### Acceptance Criteria

1. WHEN I use the mobile app THEN the system SHALL provide feature parity with the web ordering channel
2. WHEN I receive notifications THEN the system SHALL send push notifications for order confirmations and status updates
3. WHEN I browse on mobile THEN the system SHALL provide optimized touch interfaces and responsive design
4. WHEN I use mobile payments THEN the system SHALL support mobile-specific payment methods
5. WHEN I access my account THEN the system SHALL sync order history and preferences across devices

### Requirement 8: Order Management and Processing

**User Story:** As restaurant staff, I want to receive, process, and track orders from all channels, so that I can fulfill customer orders efficiently and accurately.

#### Acceptance Criteria

1. WHEN orders are placed THEN the system SHALL route them to the kitchen/preparation system immediately
2. WHEN I update order status THEN the system SHALL notify customers via their preferred communication method
3. WHEN I view orders THEN the system SHALL display all pending orders with customer details and special instructions
4. WHEN orders are ready THEN the system SHALL trigger appropriate notifications (SMS, push, email)
5. WHEN I process payments THEN the system SHALL handle refunds and payment adjustments securely

### Requirement 9: Multi-language Support

**User Story:** As a customer or staff member, I want the system to support Swedish and English languages, so that I can use the system in my preferred language.

#### Acceptance Criteria

1. WHEN I access any interface THEN the system SHALL support Swedish (sv-SE) as the primary language
2. WHEN I switch languages THEN the system SHALL provide English (en) as a secondary option
3. WHEN I use the system THEN the system SHALL persist my language preference across sessions
4. WHEN displaying currency THEN the system SHALL use SEK formatting appropriate to the selected locale
5. WHEN showing dates and times THEN the system SHALL format them according to Swedish conventions

### Requirement 10: Authentication and User Management

**User Story:** As a system administrator, I want role-based access control for different user types, so that I can ensure appropriate access to system functions and data.

#### Acceptance Criteria

1. WHEN users log in THEN the system SHALL support OTP (One-Time Password) authentication via SMS
2. WHEN I assign roles THEN the system SHALL support Restaurant Manager/Admin, Operations Staff, and Finance/Accounting roles
3. WHEN users access features THEN the system SHALL enforce role-based permissions appropriately
4. WHEN authentication events occur THEN the system SHALL maintain audit trails for security compliance
5. WHEN customers order THEN the system SHALL support both guest checkout and optional account creation

### Requirement 11: Payment Processing and Financial Management

**User Story:** As a restaurant owner, I want secure payment processing with Swedish payment methods and financial reporting, so that I can accept payments and manage restaurant finances effectively.

#### Acceptance Criteria

1. WHEN customers pay THEN the system SHALL support card payments with PCI compliance
2. WHEN Swedish customers pay THEN the system SHALL support local payment methods (Swish, Klarna)
3. WHEN processing payments THEN the system SHALL maintain payment success rate tracking by method
4. WHEN generating reports THEN the system SHALL provide payout reports with weekly summaries
5. WHEN handling transactions THEN the system SHALL calculate and display VAT correctly according to Swedish tax rates
6. WHEN payments fail THEN the system SHALL provide clear error messages and retry mechanisms

### Requirement 12: Performance and Reliability

**User Story:** As a system user, I want fast and reliable system performance, so that I can complete tasks efficiently without interruptions.

#### Acceptance Criteria

1. WHEN I make admin changes THEN the system SHALL propagate updates to customer channels within 60 seconds (p95)
2. WHEN customers browse menus THEN the system SHALL achieve Core Web Vitals scores (LCP ≤ 2.5s, CLS < 0.1, INP ≤ 200ms)
3. WHEN the system processes API requests THEN the system SHALL maintain p95 latency under 500ms
4. WHEN customers place orders THEN the system SHALL maintain 99.9% availability for ordering APIs
5. WHEN I search for items THEN the system SHALL return results within 2 seconds
6. WHEN images are uploaded THEN the system SHALL display thumbnails within 5 seconds