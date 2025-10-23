## 07) Functional Requirements

### 7.1 Dashboard (Översikt)
- Sales Report Date Filter ("Hämta försäljningsrapport"): two date inputs (from/to) generate a custom report; export CSV/PDF.
- Sales in SEK (Försäljning kr): table columns Datum, kr, Antal, Info; aggregated monthly; pagination.
- Latest Orders (Senaste beställningar): table columns Namn, Telefon, Belopp, Inkom; 5 most recent with pagination and click-through to details.
- Payout Reports (Utbetalningsrapporter): table columns Period, Belopp, Ladda ner; weekly payout downloads.
- Invoices (Fakturor): table columns Förfallodatum, Belopp; outstanding and status.
- Other widgets: activity feed, notifications, quick SMS panel.

Acceptance:
- Date filter totals accurate across ranges; exports succeed.
- Latest orders reflect within 10s; pagination navigates full history.
- Payout/invoice rows match upstream data; downloads work.

### 7.2 Image Gallery (Bildgalleri)
- Upload: clickable area ("Klicka här för att ladda upp bilder") and drag-and-drop; accept JPEG/PNG/WebP; size/dimension limits.
- Preview: thumbnails; empty state "Galleriet är tomt".
- Manage: delete, replace, reorder; optional caption/alt text; basic crop/resize.
- Channels: images selectable on dishes/ingredients and displayed on web/mobile.

Acceptance:
- Upload shows thumbnail within 5s; reorder persists to channels.

### 7.3 Dishes (Maträtter)
- Navigation & Categories: Dagens Lunch, Dagens Pizza, Bygg din egna pizza, Våra Pizzor, Pizzor (Nattmeny); search by name/number.
- Table columns: Maträttsnummer, Maträtt, Ingredienser, Rabatt & Rabattyp, Begränsning, Visa välj dryck, Slutsåld / I lager.
- Row actions: availability toggle (I lager/Slut); Ändra (Edit) for pricing, ingredients, options.
- Bulk tools: Kopiera maträtt, Ändra sortering, Ändra numrering; batch price updates.
- Discounts/Restrictions: fixed/% discounts with scope (pickup/delivery), time windows, item/category constraints.

Acceptance:
- Search results correct; stock toggles reflect on channels < 60s p95.

### 7.4 Ingredients (Ingredienser)
- Categories: Dessert, Drycker, Glass, Grönsaker, Kryddor, Kött, Såser, Tillbehör, Övrigt.
- Table fields: sort index, name, description, usage count, base price, tax rate, dine-in/take-away adjustments, discount (value/type/limitation), delivery availability, pickup flag, upsell flag, IDs, image ref, stock (I lager/Slut).
- Inline editing: price/image dialogs with cropping.
- Bulk toggles: filter "Visa endast drycker och tillbehör".
- Import tools: "Importera från kund" and preset templates; preview, validate, rollback.
- Discount management: modal for %/fixed with delivery scope.
- SMS utility: integrated sender modal for stock/marketing.

Acceptance:
- Inline edits save and propagate to dishes and channels.

### 7.5 Opening Hours (Öppettider)
- Table per weekday with separate Avhämtning and Utkörning schedules; Redigera per day.
- Bulk: "Lägg till tider" to add periods; "Rensa tider" to clear.
- Add Times: date range (Från/Till), weekday multi-select, type (Pickup/Delivery/In-Restaurant), Stäng toggle for closed.
- Scope: apply to upcoming vs all historical entries.
- Search & pagination.

Acceptance:
- Channel availability respects schedules and closures; scheduling limited to open windows.

### 7.6 Customer Ordering Channels (Web & Mobile)
- Catalog: category navigation; dish details show ingredients, choose-drink; upsells; stock reflected; images with alt text.
- Customization: ingredient add/remove; quantity/validation rules; restrictions enforced.
- Cart & Checkout: pickup/delivery selection, address validation, delivery fee rules, scheduled timeslots, tips; taxes shown; SEK; discount codes and automatic promos.
- Payments: PCI-compliant gateway(s), card and local methods.
- Accounts & Orders: optional login (OTP/SSO) or guest; order tracking, history, reorder.
- Notifications: push (mobile), SMS, email for confirmations and readiness/delivery.
- Web performance/SEO: SSR/prerender for menu pages; structured data.

Acceptance:
- Menu parity with admin data; stock/hours enforced; checkout succeeds; notifications sent.

### 7.7 Dine-in QR Table Ordering (Phase 2)
- Generate unique QR codes per table; short, signed URLs with tableId.
- Table session: maintains cart per table; optional split check; staff add-on capability (hybrid) in phase 3.
- Flow: scan → menu with table context → add items → pay (pay-before or pay-at-table if supported) → kitchen ticket.
- Admin: manage QR assets, table naming/numbering, enable/disable QR per area.
- Acceptance: scan-to-menu TTI ≤ 2s; orders correctly attribute to table; analytics capture scans and conversion.

### 7.8 Loyalty, Promotions, and Light CRM (Phase 2)
- Enrollment: opt-in at checkout or account creation; consent management.
- Earning: configurable points per SEK or per item; exclusions by category.
- Redemption: vouchers/coupons or points; single-use codes; min spend; channel scopes.
- Segmentation: basic rules (frequency, AOV, category affinity); export audiences.
- Messaging hooks: push/SMS/email triggers on events (order confirmed, abandoned cart, win-back).
- Acceptance: points accrual accurate; voucher redemption prevents abuse; reporting on enrollments and lift.

### 7.9 SEO and Branded Presence (Web)
- Technical SEO: SSR/prerender of menu/category pages; structured data (Schema.org) for restaurant/menu items; sitemap and robots.
- Content: configurable landing pages, hours, contact, social links; OpenGraph/Twitter cards.
- Acceptance: core web vitals good (LCP ≤ 2.5s, CLS < 0.1, INP ≤ 200ms) on menu pages.

### 7.10 Payments Localization (Phase 1–2)
- Support Swedish methods (e.g., Swish, Klarna) via abstracted payment layer; retain card payments.
- Display method availability by channel (web/mobile/QR) and order type (pickup/delivery).
- Acceptance: method selection and settlement flow succeed; payment success rate tracked by method.
