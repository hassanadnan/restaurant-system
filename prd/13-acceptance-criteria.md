## 13) Acceptance Criteria (summary)

- Admin edits propagate to channels within 60s p95.
- Hours and stock correctly constrain ordering and scheduling.
- Sales/payouts/invoices render as specified with pagination and exports.
- Web/mobile checkout completes with valid payments; notifications sent.
- Accessibility checks pass WCAG 2.1 AA for critical flows.

Additions:
- QR dine-in: scanning a valid table QR starts a table session and allows successful ordering and payment; orders attribute to the correct table.
- Loyalty: points accrue per configured rules; vouchers redeem with correct constraints; abuse prevention in place.
- Payments localization: Swish/Klarna flows complete successfully across web/mobile/QR; success rates within targets.
- SEO: menu pages meet core web vitals thresholds and expose structured data.
