## 15) Competitive Intelligence — Quickorder vs Lumit vs Food Today Scope

Sources:
- [Quickorder features](https://www.quickorder.se/#features)
- [Quickorder POS](https://quickorder.io/en/what-we-do/pos/?utm_source=openai)
- [Quickorder Online Ordering](https://quickorder.io/en/what-we-do/online-ordering/?utm_source=openai)
- [Quickorder Hybrid Ordering](https://academy.quickorder.io/en/hybrid-ordering-is-here?utm_source=openai)
- [Quickorder overview](https://quickorder.io/en/what-we-do?utm_source=openai)
- [Quickorder home](https://quickorder.io/en/?utm_source=openai)
- [Lumit](https://lumit.app/se/en/)

### Executive highlights
- Quickorder: comprehensive POS-centric platform with strong in-venue flows (table/KDS/printing), QR and hybrid ordering, loyalty/CRM, broad integrations.
- Lumit: streamlined online ordering with branded site/app and simple commercial model; fewer advanced ops/CRM features.
- Food Today scope: admin depth (dishes/ingredients/hours, sales/payouts/invoices), website + mobile ordering; not a POS.

### Feature comparison (parity and gaps)

| Capability | Food Today scope | Quickorder | Lumit |
|---|---|---|---|
| POS (table mgmt, printers/KDS) | Not in scope | Yes (full POS) [POS] | No |
| Online ordering (web) | Yes | Yes [Online Ordering] | Yes (bundled site) |
| Mobile app ordering | Yes | Web/QR; app optional | Branded apps/site |
| QR table ordering | Not yet | Yes (QR) [Online Ordering] | Not emphasized |
| Hybrid ordering (staff + guest same table) | Not yet | Yes [Hybrid Ordering] | No |
| Menu management | Yes (deep categories, pricing, stock) | Yes (POS-native) | Yes (site CMS) |
| Ingredient-level mgmt (tax, adjustments, upsell) | Yes (granular) | Partial (modifiers) | Basic options |
| Discounts and promotions | Yes (rule-based) | Yes (+ loyalty/marketing) [Overview] | Basic deals |
| Loyalty/CRM | Basic notifications; no loyalty | Yes (coupons/points) [home] | Limited |
| Reporting/analytics | Sales, payouts, invoices + dashboards | Real-time analytics | Basic |
| Payouts/invoices visibility | Yes (admin dashboard) | Not explicit | Not explicit |
| Opening hours (pickup/delivery) | Yes (granular) | Yes | Yes |
| Media/Image gallery | Yes | Yes | Yes |
| Payments (local methods) | Planned (e.g., Swish/Klarna) | Integrated providers | Varies |
| Integrations (POS/accounting) | Selective | Broad | Limited |

[POS]: https://quickorder.io/en/what-we-do/pos/?utm_source=openai  
[Online Ordering]: https://quickorder.io/en/what-we-do/online-ordering/?utm_source=openai  
[Hybrid Ordering]: https://academy.quickorder.io/en/hybrid-ordering-is-here?utm_source=openai  
[Overview]: https://quickorder.io/en/what-we-do?utm_source=openai  
[home]: https://quickorder.io/en/?utm_source=openai

### SWOT summaries
- Quickorder
  - Strengths: Full POS suite; QR + hybrid flows; loyalty; integrations; unified analytics.
  - Weaknesses: POS-first complexity; higher onboarding/operational overhead.
  - Opportunities: Consolidate fragmented stacks; upsell loyalty/analytics; QR growth.
  - Threats: Restaurants avoiding POS migration; cost sensitivity vs lighter tools.
- Lumit
  - Strengths: Fast rollout; branded site/app; simple pricing; 24/7 support.
  - Weaknesses: Limited analytics/CRM; fewer integrations; no POS.
  - Opportunities: SMBs starting online; easy onboarding; upsell path.
  - Threats: Feature ceiling for growing operators; POS suites competing down-market.

### Gap analysis vs Food Today scope
- Where we’re strong
  - Deep ingredient model (tax, dine-in/take-away adjustments, upsell), granular opening hours, image gallery.
  - Financial visibility on payouts/invoices in admin.
- Gaps versus Quickorder
  - No POS/table/KDS; no QR table ordering; no hybrid guest/staff ordering; no full loyalty suite.
- Gaps versus Lumit
  - Not yet offering a bundled “starter” website/app package with simplified pricing and terminals.

### Recommendations
1. Payments localization: define and implement Swedish methods (e.g., Swish, Klarna) with an abstracted payments layer.
2. QR and hybrid ordering: add QR table ordering with optional staff co-ordering to bridge dine-in experience.
3. Loyalty/CRM: deliver a minimal viable loyalty (segments, vouchers, points ledger) + marketing hooks.
4. Integration strategy: publish roadmap for POS/accounting/marketing integrations; start with most demanded connectors.
5. SMB bundle: consider a templated site/app onboarding kit and simple commercial terms to compete with Lumit’s entry model.
6. Observability: enforce <60s propagation SLA; add audit logs and rollback for imports/bulk edits.

### Metrics to watch
- Conversion rate (web/mobile), add-to-cart, checkout completion.
- Time-to-reflect admin changes on channels; stock-out frequency.
- OTP success/resend rates; payment acceptance/decline rates.
- Loyalty engagement (if launched): enrollments, redemption, repeat rate.

### Alignment with PRD
This analysis complements the PRD sections:
- Functional Requirements: 7.3 (Maträtter), 7.4 (Ingredienser), 7.5 (Öppettider), 7.6 (Customer Channels).
- NFRs: performance/availability/security for parity with market leaders.
- Release Plan: informs priorities (QR/hybrid, payments, loyalty, integrations).

