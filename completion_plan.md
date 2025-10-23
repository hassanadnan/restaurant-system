# Restaurant System Completion Plan

## 1. Infrastructure Hardening
- Validate `.env.local` for Supabase URL/keys and SMS provider credentials; extend `lib/supabase/client.ts` guards to emit descriptive errors when variables are missing.
- Execute migrations `003`–`007` via `node lib/supabase/migrations/apply-migration.js`, resolve any conflicts, and record outcomes in `docs/SMS_PROVIDER_SETUP.md`.
- Add an automated health-check script to ensure environment variables and migrations remain in sync for local development and CI pipelines.

## 2. Data & Service Layer
- Audit `lib/api` usage, refactor consumers to the Supabase services (`DishService`, `CategoryService`, `IngredientService`, `UserService`, `SessionService`), and retire the legacy clients.
- Finish the `IngredientService` Vitest suite with comprehensive mocked Supabase coverage matching the other service specs.
- Implement `OrderService` and `PaymentService`, including schema-aligned lifecycle methods (creation, status transitions, refunds/settlements) and dedicated Vitest suites.

## 3. State Management & UI Integration
- Update Redux slices (`categorySlice`, `ingredientSlice`, `menuSlice`) to rely solely on the new services, standardising loading/error handling.
- Wire admin and customer pages (`/admin/menu`, `/admin/orders`, `/meny`, `/order`, `/kassa`, etc.) to fetch via the Redux thunks, add loading and permission UI states, and complete the `components/admin/ingredient-management/IngredientsTable.tsx` implementation.
- Ensure admin route guards leverage `SessionService` role checks across layouts and navigation flows.

## 4. Real-Time & Background Processes
- Enable Supabase Realtime subscriptions (or a polling fallback) for orders, stock levels, and category/dish updates, integrating the results into contexts and slices with optimistic updates.
- Create background task handlers (Node scripts or queue workers) covering stock depletion processing, OTP resend throttling, and session cleanup; document scheduling requirements.

## 5. Quality Assurance & Launch Readiness
- Expand Vitest coverage across services, hooks, and critical components; re-enable linting plus strict TypeScript checks and address resulting diagnostics.
- Build end-to-end smoke tests that cover authentication, menu browsing, and checkout, then compile rollback/deployment SOPs and wire checks into CI.
- Conduct a final regression pass verifying migrations, environment configuration, realtime flows, and background tasks before production release.
