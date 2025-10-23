# Design Document

## Overview

This document outlines the technical design for a comprehensive restaurant management system that includes an administrative portal and customer ordering channels. The system builds upon an existing Next.js application and extends it to provide full restaurant operations management with Swedish market localization.

## Architecture

### High-Level Architecture

The system follows a modern, scalable architecture with clear separation of concerns:

```mermaid
graph TB
    subgraph "Frontend Layer"
        A[Admin Portal<br/>Next.js]
        B[Customer Web<br/>Next.js]
        C[Mobile App<br/>PWA/React Native]
    end
    
    subgraph "API Layer"
        D[Next.js API Routes]
        E[Authentication Service]
        F[Payment Service]
    end
    
    subgraph "Supabase Services"
        G[PostgreSQL Database]
        H[Supabase Auth]
        I[Supabase Storage]
        J[Supabase Realtime]
    end
    
    subgraph "External Services"
        K[Payment Gateways<br/>Swish, Klarna, PayPal]
        L[SMS Service<br/>Twilio]
        M[Email Service<br/>Mailtrap]
    end
    
    A --> D
    B --> D
    C --> D
    D --> G
    D --> H
    D --> I
    D --> J
    D --> K
    D --> L
    D --> M
    E --> D
    F --> D
```

### Technology Stack

**Frontend:**
- Next.js 15 with App Router for server-side rendering and optimal performance
- React 19 with TypeScript for type safety and modern development
- Tailwind CSS for responsive, utility-first styling
- Radix UI for accessible, customizable components
- React Hook Form with Zod for form validation
- SWR for data fetching and caching
- Zustand for client-side state management

**Backend:**
- Next.js API Routes for rapid development and deployment
- Supabase for database operations and real-time features
- PostgreSQL (via Supabase) for relational data storage
- Supabase Auth for authentication and session management
- Supabase Storage for image and file storage

**Infrastructure:**
- Vercel for frontend deployment and CDN
- Supabase for managed PostgreSQL, real-time features, and storage
- Supabase Storage for image storage and delivery
- Upstash Redis for session caching (Supabase doesn't include Redis, but we can use Upstash for caching needs)

**External Integrations:**
- Swish and Klarna for Swedish payment methods
- PayPal or similar for international card payments
- Twilio for SMS notifications and OTP
- Mailtrap for email notifications and testing

## Components and Interfaces

### Admin Portal Components

#### Dashboard Component
```typescript
interface DashboardProps {
  dateRange: { from: Date; to: Date }
  salesData: SalesReport[]
  recentOrders: Order[]
  payoutReports: PayoutReport[]
  invoices: Invoice[]
}
```

**Features:**
- Interactive date range picker for sales reports
- Real-time sales charts with monthly aggregation
- Recent orders table with pagination and filtering
- Payout reports with CSV/PDF export functionality
- Invoice management with status tracking

#### Menu Management Component
```typescript
interface MenuManagementProps {
  categories: Category[]
  dishes: Dish[]
  filters: MenuFilters
  bulkActions: BulkAction[]
}
```

**Features:**
- Category-based navigation with search functionality
- Inline editing for dish details, pricing, and availability
- Bulk operations for copying, reordering, and price updates
- Stock status toggles with real-time propagation
- Discount configuration with time-based rules

#### Ingredient Management Component
```typescript
interface IngredientManagementProps {
  ingredientCategories: IngredientCategory[]
  ingredients: Ingredient[]
  importTemplates: ImportTemplate[]
}
```

**Features:**
- Category-based organization with filtering
- Inline price and tax rate editing
- Stock management with usage tracking
- Import/export functionality with validation
- Discount management with delivery scope

#### Image Gallery Component
```typescript
interface ImageGalleryProps {
  images: Image[]
  uploadConfig: UploadConfig
  assignmentOptions: AssignmentOption[]
}
```

**Features:**
- Drag-and-drop upload with progress indicators
- Image cropping and resizing tools
- Bulk operations for organization and assignment
- Preview functionality with metadata editing
- Integration with dish and ingredient management

### Customer Channel Components

#### Menu Catalog Component
```typescript
interface MenuCatalogProps {
  categories: Category[]
  dishes: Dish[]
  searchQuery: string
  filters: CustomerFilters
}
```

**Features:**
- Category navigation with visual indicators
- Search functionality with autocomplete
- Dish cards with images, pricing, and availability
- Filtering by dietary restrictions and preferences
- Real-time stock status updates

#### Dish Detail Component
```typescript
interface DishDetailProps {
  dish: Dish
  availableIngredients: Ingredient[]
  customizationRules: CustomizationRule[]
}
```

**Features:**
- High-quality image gallery
- Ingredient customization with price adjustments
- Quantity selection with validation
- Dietary information and allergen warnings
- Related dish recommendations

#### Shopping Cart Component
```typescript
interface ShoppingCartProps {
  items: CartItem[]
  totals: CartTotals
  discountCodes: DiscountCode[]
  deliveryOptions: DeliveryOption[]
}
```

**Features:**
- Item quantity management
- Real-time total calculations including taxes
- Discount code application
- Delivery/pickup selection with fee calculation
- Estimated preparation time display

#### Checkout Component
```typescript
interface CheckoutProps {
  cart: Cart
  paymentMethods: PaymentMethod[]
  deliveryOptions: DeliveryOption[]
  customerInfo: CustomerInfo
}
```

**Features:**
- Customer information collection
- Address validation for delivery orders
- Payment method selection (cards, Swish, Klarna)
- Order scheduling with time slot selection
- Order confirmation and receipt generation

### Shared Components

#### Authentication System
```typescript
interface AuthenticationProps {
  providers: AuthProvider[]
  otpConfig: OTPConfig
  sessionConfig: SessionConfig
}
```

**Features:**
- SMS-based OTP authentication via Supabase Auth
- Role-based access control with Supabase RLS policies
- Session management with Supabase Auth tokens
- Guest checkout support
- Multi-factor authentication for admin users
- Social login providers (Google, Facebook) via Supabase Auth

#### Notification System
```typescript
interface NotificationProps {
  channels: NotificationChannel[]
  templates: NotificationTemplate[]
  preferences: NotificationPreference[]
}
```

**Features:**
- Multi-channel delivery (SMS, email, push)
- Template-based messaging with localization
- Delivery status tracking and retries
- User preference management
- Real-time order status updates

## Data Models

### Core Entities

#### Restaurant Model
```typescript
interface Restaurant {
  id: string
  name: string
  address: string
  phone: string
  email: string
  settings: RestaurantSettings
  openingHours: OpeningHours[]
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}
```

#### User Model
```typescript
interface User {
  id: string
  email: string
  phone?: string
  name: string
  role: UserRole
  restaurantId: string
  permissions: Permission[]
  lastLoginAt?: Date
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}
```

#### Dish Model
```typescript
interface Dish {
  id: string
  number: string
  name: string
  description: string
  categoryId: string
  price: number
  discountRules: DiscountRule[]
  restrictions: string[]
  chooseDrinkFlag: boolean
  stockStatus: StockStatus
  images: Image[]
  ingredients: DishIngredient[]
  nutritionInfo?: NutritionInfo
  isActive: boolean
  sortOrder: number
  createdAt: Date
  updatedAt: Date
}
```

#### Order Model
```typescript
interface Order {
  id: string
  orderNumber: string
  customerId?: string
  restaurantId: string
  items: OrderItem[]
  totals: OrderTotals
  type: OrderType
  status: OrderStatus
  scheduledAt?: Date
  customerInfo: CustomerInfo
  deliveryInfo?: DeliveryInfo
  paymentInfo: PaymentInfo
  notes?: string
  createdAt: Date
  updatedAt: Date
}
```

### Database Schema Design

**Key Design Principles:**
- Normalized structure with appropriate foreign key relationships
- Soft deletes for audit trails and data recovery
- Comprehensive indexing for performance optimization
- Row Level Security (RLS) policies for multi-tenancy and data isolation
- Flexible pricing model with support for complex discount rules
- Supabase real-time subscriptions for live updates

**Performance Considerations:**
- Composite indexes on frequently queried columns
- Supabase connection pooling (PgBouncer) for optimal resource utilization
- Supabase Edge Functions for complex business logic
- Real-time subscriptions for live data updates
- Supabase Storage CDN for optimized image delivery

## Error Handling

### Error Categories and Strategies

#### User Input Errors
- **Client-side validation:** Immediate feedback with Zod schemas
- **Server-side validation:** Comprehensive validation with detailed error messages
- **Localized error messages:** Swedish and English error text
- **Progressive enhancement:** Graceful degradation for JavaScript-disabled clients

#### System Errors
- **Database failures:** Connection pooling with automatic retry
- **API timeouts:** Circuit breaker pattern with fallback responses
- **Service unavailability:** Graceful degradation with cached data
- **Memory/resource limits:** Monitoring and alerting with automatic scaling

#### Business Logic Errors
- **Stock unavailability:** Real-time inventory checks with alternative suggestions
- **Restaurant closure:** Dynamic availability checking with clear messaging
- **Payment failures:** Multiple retry attempts with alternative payment methods
- **Order conflicts:** Optimistic locking with conflict resolution

#### Integration Errors
- **Payment gateway failures:** Fallback to alternative providers
- **SMS delivery failures:** Email fallback with delivery status tracking
- **Image upload failures:** Progress indicators with retry mechanisms
- **External API failures:** Circuit breakers with cached responses

### Error Recovery Mechanisms

```typescript
interface ErrorRecoveryConfig {
  retryAttempts: number
  backoffStrategy: BackoffStrategy
  fallbackMethods: FallbackMethod[]
  userNotification: NotificationConfig
}
```

**Implementation Strategy:**
- Exponential backoff for transient failures
- Dead letter queues for failed operations
- Comprehensive logging with structured data
- Real-time monitoring and alerting
- Automated recovery procedures where possible

## Testing Strategy

### Testing Pyramid

#### Unit Tests (70%)
- **Component testing:** React components with React Testing Library
- **Utility functions:** Pure functions with comprehensive edge case coverage
- **Business logic:** Core algorithms and calculations
- **Validation schemas:** Zod schema testing with various input scenarios

#### Integration Tests (20%)
- **API endpoints:** Full request/response cycle testing
- **Database operations:** CRUD operations with transaction testing
- **External service integration:** Mock-based testing with contract verification
- **Authentication flows:** Complete login/logout scenarios

#### End-to-End Tests (10%)
- **Critical user journeys:** Order placement, payment processing, admin operations
- **Cross-browser compatibility:** Chrome, Firefox, Safari, Edge
- **Mobile responsiveness:** Touch interactions and responsive layouts
- **Performance testing:** Load testing with realistic user scenarios

### Testing Tools and Framework

```typescript
interface TestingConfig {
  unitTests: {
    framework: 'Jest'
    renderer: 'React Testing Library'
    coverage: 90
  }
  integrationTests: {
    framework: 'Supertest'
    database: 'Test PostgreSQL'
    mocking: 'MSW'
  }
  e2eTests: {
    framework: 'Playwright'
    browsers: ['chromium', 'firefox', 'webkit']
    devices: ['desktop', 'mobile']
  }
}
```

### Continuous Integration

- **Automated test execution:** All tests run on every pull request
- **Code coverage reporting:** Minimum 85% coverage requirement
- **Performance regression testing:** Automated performance benchmarks
- **Security scanning:** Dependency vulnerability checks
- **Accessibility testing:** Automated a11y compliance verification

## Security Considerations

### Authentication and Authorization
- **Multi-factor authentication:** SMS OTP via Supabase Auth for admin users
- **Role-based access control:** Supabase RLS policies with granular permissions
- **Session management:** Supabase Auth JWT tokens with automatic refresh
- **Password policies:** Supabase Auth password requirements and complexity rules

### Data Protection
- **Encryption at rest:** Supabase provides automatic database and storage encryption
- **Encryption in transit:** HTTPS/TLS 1.3 for all communications
- **PII handling:** GDPR-compliant data processing and retention with Supabase compliance
- **Audit logging:** Comprehensive activity tracking using Supabase audit logs

### Application Security
- **Input validation:** Server-side validation for all user inputs
- **SQL injection prevention:** Supabase client with parameterized queries and RLS policies
- **XSS protection:** Content Security Policy and input sanitization
- **CSRF protection:** Supabase Auth token-based CSRF prevention
- **Rate limiting:** API endpoint protection with Supabase rate limiting and custom middleware

### Infrastructure Security
- **Network security:** VPC with private subnets for databases
- **Access control:** IAM roles with least privilege principle
- **Monitoring:** Real-time security event monitoring and alerting
- **Backup and recovery:** Encrypted backups with point-in-time recovery

This design provides a comprehensive foundation for building a scalable, secure, and user-friendly restaurant management system that meets all the specified requirements while maintaining high performance and reliability standards.