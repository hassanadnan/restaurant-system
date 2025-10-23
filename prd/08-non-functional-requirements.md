## 08) Non-Functional Requirements

- Availability: 99.9% monthly for ordering APIs; 99.5% admin portal.
- Performance: p95 API < 500 ms; initial web page TTI ≤ 3 s on 4G.
- Security: HTTPS, HSTS, secure/HTTP-only cookies, CSRF, input validation, RBAC, audit logs.
- Privacy: GDPR compliance; consent and retention policies.
- Accessibility: WCAG 2.1 AA; keyboard-friendly OTP and table navigation.
- Localization: Swedish primary; framework support for additional locales.

Additions:
- Dine-in QR SLOs: scan → menu TTI ≤ 2 s p95; order submission < 400 ms backend p95.
- SEO performance budgets: LCP ≤ 2.5 s, CLS < 0.1, INP ≤ 200 ms on catalog pages.
- Data propagation SLA: admin changes reflected on channels within 60 s p95.
