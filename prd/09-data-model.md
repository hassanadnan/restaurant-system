## 09) Data Model (high level)

- Dish: id, number, name, description, categoryId, price, discount, restrictions, chooseDrinkFlag, stockStatus, imageIds.
- Ingredient: id, categoryId, name, description, basePrice, taxRate, adjustments, discount, flags (delivery/pickup/upsell), stockStatus, imageId, usageCount.
- Category: id, name, sortIndex, channelVisibility.
- Order: id, customerId, items[], totals, discounts, type (pickup/delivery), scheduledAt, status, createdAt.
- PayoutReport: id, periodStart/End, amount, downloadUrl.
- Invoice: id, dueDate, amount, status.
- OpeningHours: id, weekday, type (pickup/delivery/in-restaurant), periods[], closed, validityRange.

Additional Entities:
- Table: id, name/number, area, active, qrCodeId
- QRCode: id, tableId, urlToken, createdAt, lastUsedAt
- Customer: id, contact info, preferences, loyaltyAccountId
- LoyaltyAccount: id, customerId, pointsBalance, tier?, createdAt
- Voucher: id, code, type (amount/percent/points), constraints (channel, minSpend, categories), status, expiresAt
- Campaign/Audience: id, rules, segment size, channels (push/SMS/email), status
