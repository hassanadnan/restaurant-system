# Restaurant System – Delivery Plan for Agents

## 1. Infrastructure Hardening
- Verify `.env.local` contains Supabase (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) and SMS provider keys (Twilio/MessageBird/Vonage). Add guards in `lib/supabase/client.ts` so missing variables surface clear errors.
- Apply pending migrations (`003`–`007`) via `node lib/supabase/migrations/apply-migration.js`. Confirm outputs and update Supabase dashboard if conflicts appear.
- Record the validated environment checklist in `docs/SMS_PROVIDER_SETUP.md` so deployments stay consistent.

## 2. Data & Service Layer Completion
- Replace legacy REST clients in `lib/api` with the new Supabase services (`DishService`, `CategoryService`, `IngredientService`, `UserService`, `SessionService`).
- Implement missing domains: build `OrderService` and `PaymentService` to cover creation, status transitions, settlement, refunds, and reconciliations.
- Finish `IngredientService` test coverage (the current spec file is a placeholder) and align all service types with `lib/supabase/database.types.ts`.

## 3. State Management & UI Integration
- Refactor Redux slices (`categorySlice`, `ingredientSlice`, `menuSlice`) to consume Supabase services instead of mock APIs.
- Update admin pages (`/admin/menu`, `/admin/menu/categories`, `/admin/orders`, `/admin/settings`, etc.) and customer surfaces (`/meny`, `/order`, `/kassa`) to load real data with loading, error, and permission handling.
- Complete the ingredient management UI (`components/admin/ingredient-management/IngredientsTable.tsx`) and ensure Auth/Session guards protect every admin route.

## 4. Real-Time & Background Processes
- Hook Supabase Realtime (or polling fallback) for live order updates, stock changes, and category/dish adjustments used by dashboards and SSE hooks.
- Introduce background tasks/queues for stock depletion, OTP resend throttling, and session cleanup where needed.

## 5. Quality Assurance & Launch Readiness
- Expand Vitest suites to cover services, hooks, and critical components; ensure OTP/auth/route-protection tests run cleanly.
- Re-enable linting and strict TypeScript checks now that code compiles against the Supabase types.
- Script end-to-end smoke tests (auth + menu + checkout) and document rollback plus deployment steps before production cutover.
