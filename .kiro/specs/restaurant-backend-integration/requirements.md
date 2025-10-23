# Requirements Document - Restaurant Backend Integration

## Introduction

This document outlines the requirements for completing the existing restaurant management system by integrating backend functionality. The current system has a comprehensive frontend implementation with mock data, and this spec focuses on replacing mock implementations with real backend integration using Supabase.

The goal is to transform the existing well-built frontend into a fully operational restaurant management system with real data persistence, authentication, payment processing, and file management.

## Requirements

### Requirement 1: Supabase Database Integration

**User Story:** As a system administrator, I want to replace all mock data with actual Supabase database operations, so that the application can persist and manage real restaurant data.

#### Acceptance Criteria

1. WHEN the application initializes THEN it SHALL connect to a Supabase PostgreSQL database
2. WHEN menu data is requested THEN it SHALL fetch from database tables instead of mock-data.ts
3. WHEN dishes are created or updated THEN they SHALL persist to the dishes table with proper validation
4. WHEN orders are placed THEN they SHALL be stored with complete order details and relationships
5. WHEN categories and ingredients are managed THEN they SHALL use database CRUD operations
6. WHEN data relationships exist THEN they SHALL be properly maintained with foreign keys and constraints

### Requirement 2: Authentication System Implementation

**User Story:** As an admin user, I want secure authentication with real session management, so that I can safely access the admin portal with proper authorization.

#### Acceptance Criteria

1. WHEN I log in with credentials THEN the system SHALL authenticate via Supabase Auth
2. WHEN I complete OTP verification THEN it SHALL use real SMS OTP instead of mock "123456"
3. WHEN I access protected admin routes THEN the system SHALL verify my session with Supabase
4. WHEN my session expires THEN I SHALL be automatically redirected to login
5. WHEN I have different roles THEN the system SHALL enforce role-based access control
6. WHEN I log out THEN my session SHALL be properly terminated and cleared

### Requirement 3: File Upload and Image Management

**User Story:** As a restaurant manager, I want to upload and manage real images for menu items, so that customers can see actual photos instead of placeholder images.

#### Acceptance Criteria

1. WHEN I upload images THEN they SHALL be stored in Supabase Storage buckets
2. WHEN I assign images to dishes THEN they SHALL display on customer pages with proper URLs
3. WHEN I manage the image gallery THEN I SHALL see all uploaded images with metadata
4. WHEN I delete menu items THEN associated images SHALL be properly cleaned up
5. WHEN images are displayed THEN they SHALL be optimized and served efficiently
6. WHEN I crop or resize images THEN the system SHALL process them appropriately

### Requirement 4: Real-time Order Processing

**User Story:** As restaurant staff, I want real-time order management with live updates, so that I can efficiently process orders without manual page refreshes.

#### Acceptance Criteria

1. WHEN customers place orders THEN they SHALL appear immediately in the admin Kanban board
2. WHEN I update order status THEN customers SHALL receive real-time notifications
3. WHEN multiple staff members are online THEN they SHALL all see order updates instantly
4. WHEN the connection is lost THEN the system SHALL reconnect and sync updates
5. WHEN orders change status THEN the system SHALL maintain proper audit trails
6. WHEN notifications are sent THEN they SHALL use appropriate channels (email, SMS)

### Requirement 5: Payment Processing Integration

**User Story:** As a customer, I want to complete actual payments for my orders using Swedish payment methods, so that I can successfully purchase food from the restaurant.

#### Acceptance Criteria

1. WHEN I select card payment THEN the system SHALL process payments through a secure gateway
2. WHEN I choose Swish THEN it SHALL integrate with Swish payment API for Swedish customers
3. WHEN I use Klarna THEN it SHALL process "buy now, pay later" transactions
4. WHEN payment succeeds THEN the order SHALL be confirmed and stored in the database
5. WHEN payment fails THEN I SHALL receive clear error messages and retry options
6. WHEN transactions complete THEN the system SHALL maintain proper payment records

### Requirement 6: Menu Management Backend

**User Story:** As a restaurant manager, I want full menu management with database persistence, so that all menu changes are saved and reflected across all customer channels.

#### Acceptance Criteria

1. WHEN I create new dishes THEN they SHALL be validated and saved to the database
2. WHEN I update menu items THEN changes SHALL propagate to customer-facing pages within 60 seconds
3. WHEN I manage ingredients THEN the system SHALL track stock levels and usage counts
4. WHEN I perform bulk operations THEN they SHALL process efficiently with progress tracking
5. WHEN I use the advanced DishesTable component THEN all filtering and sorting SHALL work with real data
6. WHEN I import/export menu data THEN the system SHALL validate and process correctly

### Requirement 7: Opening Hours Management

**User Story:** As a restaurant manager, I want to configure opening hours for pickup and delivery, so that customers can only place orders during operational times.

#### Acceptance Criteria

1. WHEN I set opening hours THEN they SHALL be stored in the database with proper validation
2. WHEN customers visit the ordering page THEN they SHALL see current availability status
3. WHEN the restaurant is closed THEN the ordering system SHALL be disabled with clear messaging
4. WHEN I set special hours or holidays THEN they SHALL override regular schedules
5. WHEN hours change THEN customer-facing displays SHALL update immediately
6. WHEN I manage multiple schedules THEN I SHALL have separate controls for pickup and delivery

### Requirement 8: Error Handling and User Experience

**User Story:** As any user of the system, I want proper error handling and feedback, so that I understand what's happening and can recover from issues gracefully.

#### Acceptance Criteria

1. WHEN database errors occur THEN I SHALL see user-friendly error messages in Swedish/English
2. WHEN operations are processing THEN I SHALL see appropriate loading indicators
3. WHEN network connectivity issues happen THEN the system SHALL handle gracefully with retry options
4. WHEN form validation fails THEN I SHALL see clear field-specific error messages
5. WHEN operations succeed THEN I SHALL receive confirmation messages and feedback
6. WHEN the system is temporarily unavailable THEN I SHALL see proper maintenance messages

### Requirement 9: Performance and Optimization

**User Story:** As a user, I want the application to perform well with real data, so that I can complete tasks efficiently without delays.

#### Acceptance Criteria

1. WHEN pages load with real data THEN they SHALL meet Core Web Vitals performance standards
2. WHEN I navigate between pages THEN transitions SHALL remain smooth and responsive
3. WHEN images are loaded THEN they SHALL be optimized and cached appropriately
4. WHEN I use the app on mobile devices THEN it SHALL perform well on slower connections
5. WHEN large datasets are fetched THEN the system SHALL use efficient pagination and caching
6. WHEN multiple users access the system THEN it SHALL maintain performance under concurrent load

### Requirement 10: Data Migration and Setup

**User Story:** As a developer, I want to migrate existing mock data to the database and set up proper development workflows, so that the transition from mock to real data is seamless.

#### Acceptance Criteria

1. WHEN I set up the database THEN it SHALL include all necessary tables and relationships
2. WHEN I migrate mock data THEN it SHALL be properly transformed and validated for database storage
3. WHEN I set up development environment THEN it SHALL include proper seeding and reset capabilities
4. WHEN I configure Supabase THEN it SHALL include proper RLS policies and security settings
5. WHEN I deploy the application THEN it SHALL work with both development and production Supabase instances
6. WHEN I run database migrations THEN they SHALL be versioned and reversible

## Technical Constraints

- Must use Supabase for database, authentication, storage, and real-time features
- Must maintain existing UI/UX and component architecture
- Must preserve Swedish localization and VAT compliance features
- Must use Mailtrap for email notifications during development
- Must support the existing TypeScript interfaces and data models
- Must maintain compatibility with existing Redux store structure

## Success Criteria

The backend integration will be considered successful when:
- All mock data imports are replaced with Supabase queries
- Users can successfully authenticate and manage sessions
- Menu items can be created, updated, and deleted with database persistence
- Orders can be placed, paid for, and tracked in real-time
- Images can be uploaded and properly associated with menu items
- The admin dashboard shows real data and live updates
- Error handling provides clear feedback for all failure scenarios
- Performance remains acceptable with real data operations

## Out of Scope

This spec does not include:
- Mobile app development (PWA functionality exists)
- Advanced analytics and reporting features
- Loyalty programs or customer accounts
- POS system integration
- Advanced inventory management
- Multi-location support beyond basic multi-tenancy