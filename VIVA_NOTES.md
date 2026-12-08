# Viva Revision Notes – SwiftParcel (ITUE301)

1. **React Components & Props:** Components are reusable UI functions. `ParcelCard` is a pure presentational component that receives `trackingId`, `destinationCity`, `weightKg`, `serviceType`, `status`, `charge`, and `onCancel` as props and never calls APIs directly.
2. **useState, useEffect, useContext:**
   - `useState` stores component state (form inputs, `parcels`, `loading`, `error`).
   - `useEffect` runs side effects on mount/update, such as fetching `/api/v1/parcels/my` or `/api/v1/hubs`.
   - `useContext` reads global auth state (`customer`, `token`, `role`, `login`, `logout`) from `AuthContext` without prop drilling.
   - Derived values like `estimatedCharge` and `filteredParcels` are computed directly during render rather than stored in extra `useState`.
3. **React Router & ProtectedRoute:** `BrowserRouter`, `Routes`, `Route`, and `Link` enable client-side navigation without full page reloads. `ProtectedRoute` checks `token` (redirects to `/`) and `role` (redirects non-agents to `/my-parcels`).
4. **React.lazy & Suspense:** `React.lazy(() => import('./pages/AgentPanel'))` splits `AgentPanel` into a separate JS chunk (`AgentPanel-*.js`) that is only downloaded when `/agent` is visited. `Suspense` shows `"Loading agent tools…"` while the chunk downloads.
5. **Express Routing & Middleware:** Express routes group endpoints cleanly (`authRoutes`, `hubRoutes`, `parcelRoutes`). Middleware runs in order: `requestLogger` → `express.json()` → routes → `404` handler → global `errorHandler`.
6. **JWT & bcrypt:** `bcrypt` hashes passwords with a salt (`bcrypt.hash(password, 10)`) so plaintext passwords are never stored. `jsonwebtoken` signs a `{ id, role }` payload with `JWT_SECRET` and `1h` expiry; `authGuard` verifies it on protected routes.
7. **Mongoose Schemas & Validation:** Schemas enforce types, `required`, `enum`, `min`/`max`, `match` (6-digit pincode), `unique`, `select: false` on password, `{ timestamps: true }`, and a compound index `{ customerId: 1, createdAt: -1 }` on `Parcel`.
8. **MongoDB References & Populate:** `Parcel.originHubId` stores a Hub `ObjectId` (`ref: 'Hub'`). `.populate('originHubId', 'name city')` replaces that ID with only `name` and `city` from the `hubs` collection.
9. **CRUD Operations:** Create (`POST /parcels`), Read (`GET /hubs`, `GET /parcels/my`), Update (`PATCH /hubs/:id`, `PATCH /parcels/:id/cancel`, `PATCH /parcels/:id/status`).
10. **node-cache & TTL:** `node-cache` caches `hubs:all` in RAM for 60 seconds (`X-Cache: HIT` vs `MISS`). `PATCH /hubs/:id` calls `hubCache.del('hubs:all')` so stale hub statuses are immediately cleared.
11. **EventEmitter & Async Processing:** `parcelEvents` extends `EventEmitter`. `POST /parcels` emits `parcel-booked` and immediately returns `201`. `notificationListener` catches the event and simulates a 2-second SMS via `setTimeout`, so the user never waits for the notification.
12. **Richardson Maturity Model:** Our API is **Level 2** because it uses resource URIs, proper HTTP methods (`GET`, `POST`, `PATCH`), and semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`).
13. **Scaling & Stateless Architecture:** In-memory `node-cache` and in-process `EventEmitter` only live inside one Node process. Across 3 load-balanced instances, they cause cache inconsistency and isolated events. Replacing them with **Redis** (shared cache) and **RabbitMQ/Kafka** (message broker) keeps backend instances stateless.
