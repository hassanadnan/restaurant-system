## Executive Summary — Food Today Platform

Scope: Administrative Portal ("Mina sidor"), Customer Website, and Mobile Application (iOS/Android)
Source reference for current portal UI: `https://minasidor.foodtoday.se/dashboard.aspx`

### Purpose and Business Outcomes
- Unify restaurant operations and customer engagement across admin, web, and mobile.
- Increase revenue through better menu merchandising, upsells, and reliable ordering.
- Reduce operational overhead with fast menu/price updates, stock toggles, and accurate hours.

Target 6–12 month outcomes:
- +8–15% order conversion uplift on web/mobile.
- −30% time to update menu/prices/stock.
- < 60s p95 propagation of admin changes to channels.
- 99.9% availability for ordering APIs; p95 API latency < 500 ms.

### What We’re Delivering
- Admin Portal
  - Dashboard (Översikt): Sales report by date range, monthly sales (SEK), latest orders, payout reports, and invoices.
  - Menu Management: Dishes (Maträtter) with categories, pricing, discounts, availability; Ingredients (Ingredienser) with pricing, tax, images, stock; bulk tools and imports.
  - Opening Hours (Öppettider): Pickup/Delivery schedules with periods, closures, and scoped edits.
  - Image Gallery (Bildgalleri): Upload, preview, reorder, and assign media to items.
- Customer Channels
  - Website and Mobile App: Real-time catalog, customization, cart/checkout, secure payments, order tracking.
  - Availability and stock reflect admin settings; images and promotions surfaced consistently.

### Architecture (High-Level)
- Presentation: Admin portal + Web storefront + Mobile app (native or hybrid) consuming a common API.
- Backend Services: Catalog, Pricing/Discounts, Orders, Payments, Payouts/Invoices, Auth/OTP, Notifications.
- Data: Relational store for core entities; CDN/object storage for images; analytics pipeline for funnels and ops metrics.
- Integrations: SMS OTP, payment gateway(s) (e.g., card + local methods), optional POS, billing/export for payouts/invoices.
- Observability & SRE: Metrics, traces, and structured logs; error budgets and automated alerts.

### Security, Compliance, and Privacy
- GDPR compliant data handling; consent and retention controls.
- OWASP ASVS L2 controls, HTTPS/TLS 1.2+, secure/HTTP-only cookies, CSRF protection, input validation.
- Role-based access for admin/staff/finance; audit trails for auth and configuration changes.

### Key KPIs
- Ordering conversion rate (web/mobile), cart abandonment.
- Time-to-reflect admin changes on channels.
- OTP login success rate and resend rate.
- Payment success rate and declines.
- Average ticket size; category performance; stock-out frequency.

### Delivery Plan (Phased)
- Phase 1 (MVP): Dashboard essentials; Dishes/Ingredients with stock toggles; Opening Hours; Image upload; Web checkout with card payments.
- Phase 2: Discounts/upsells; imports; payout/invoice downloads; Mobile app ordering.
- Phase 3: Advanced analytics, promotions/loyalty, push notifications, POS deepening.

### Risks and Mitigations
- Data Propagation Delays: Event-driven updates with retries; cache invalidation strategy; p95 < 60s.
- Payment Localization (e.g., Swish/Klarna): Abstracted payments with phased enablement and A/B monitoring.
- Discount Conflicts: Deterministic precedence model with validation and preview tooling.
- Operational Errors: RBAC, change auditing, and rollback for imports and bulk edits.

### Immediate Next Steps
- Confirm payment methods for Swedish market and mobile technology choice (native vs hybrid).
- Validate POS/billing integration scope and cadence.
- Finalize KPIs and error budgets; align SLOs with platform constraints.
- Approve Phase 1 scope for implementation kickoff.

This summary reflects the current portal capabilities observed on the “Mina sidor” dashboard and extends them into a cohesive, scalable platform spanning admin, web, and mobile ordering channels.

Market positioning and priorities (informed by competitors):
- Compete with Quickorder’s breadth by excelling in admin depth and fast channel propagation; selectively add QR and loyalty to win dine-in and retention.
- Counter Lumit’s entry simplicity with a clear starter path (templated site/app onboarding) while maintaining scalability.

References:
- `https://www.quickorder.se/#features`
- `https://quickorder.io/en/what-we-do/online-ordering/?utm_source=openai`
- `https://academy.quickorder.io/en/hybrid-ordering-is-here?utm_source=openai`
- `https://quickorder.io/en/what-we-do?utm_source=openai`
- `https://lumit.app/se/en/`
