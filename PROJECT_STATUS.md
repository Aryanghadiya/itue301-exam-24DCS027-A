# SwiftParcel Project Status

**Course:** ITUE301 – Advanced Web Development Frameworks (Set A)  
**Roll Number:** 24DCS027  
**Batch:** A  
**Updated:** December 8, 2026  

---

## Task Completion Summary

| Task | Description | Status |
| :--- | :--- | :--- |
| Task 1 | React Component Architecture, Routing & State (Minimal SaaS UI) | Complete & Verified |
| Task 2 | API Consumption, `React.lazy` + `Suspense` & Bundle Optimization | Complete & Verified |
| Task 3 | Express REST API (8 Endpoints), JWT Auth & Middleware | Complete & Verified |
| Task 4 | MongoDB, Mongoose Schemas, Compound Index & Business Rules | Complete & Verified |
| Task 5 | `node-cache` (TTL 60s, Invalidation) & `EventEmitter` Async Notify | Complete & Verified |

---

## Build & Verification Evidence

- **Frontend Production Build (`npm run build`):**
  - Passed with 0 errors (`43 modules transformed`, `1.26s`).
  - Main JS bundle: `dist/assets/index-DIqBcGba.js` (`177.40 kB`, gzip: `57.20 kB`).
  - Separate lazy chunk: `dist/assets/AgentPanel-CtPqnBkA.js` (`3.78 kB`, gzip: `1.38 kB`).
- **Backend Endpoints Verified:** All 8 endpoints (`register`, `login`, `GET /hubs`, `PATCH /hubs/:id`, `POST /parcels`, `GET /parcels/my`, `PATCH /parcels/:id/cancel`, `PATCH /parcels/:id/status`) plus `400`, `401`, `403`, `404`, and `409` responses.
- **Caching & EventEmitter:** Verified `X-Cache: MISS` → `HIT` → `PATCH /hubs/:id` invalidation → `MISS`, and `[POST] /api/v1/parcels 201` logged before `[NOTIFY] done`.

---

## Pending Manual Items (Desktop GUI Tools)

- **GitHub Remote Push:** Run `gh auth login` and `gh repo create itue301-exam-24DCS027-A --public --source=. --remote=origin --push` to push local `main` branch.
- **Desktop GUI Screenshots:** Capture Postman (`201`, `400/409`, `X-Cache: MISS/HIT` timings), MongoDB Compass (`swiftparcel.parcels` document), and Chrome DevTools Slow 3G Network tab if required by the examiner.
