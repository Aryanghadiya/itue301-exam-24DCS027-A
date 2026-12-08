# SwiftParcel Project Status & Codex Handover

**Course:** ITUE301 – Advanced Web Development Frameworks (Set A)  
**Student Roll Number:** 24DCS027 | **Batch:** A  
**Branch:** `main` (Latest commit before handover: `96d58cd`)  
**Updated:** December 8, 2026  

---

## 1. Project Architecture & Folder Structure

SwiftParcel is a full-stack MERN-style (React + Express + MongoDB) courier booking and parcel tracking application split into two standalone packages (`frontend/` and `backend/`).

```text
awdff_prac/
├── frontend/
│   ├── index.html                  # Loads Inter font and mounts #root
│   ├── vite.config.js              # Vite + @vitejs/plugin-react config
│   ├── .env.example                # VITE_API_URL=http://localhost:5000
│   ├── package.json
│   └── src/
│       ├── main.jsx                # ReactDOM root
│       ├── App.jsx                 # BrowserRouter, Routes, React.lazy(AgentPanel), Suspense
│       ├── index.css               # Current minimal SaaS CSS variables and styles
│       ├── context/
│       │   └── AuthContext.jsx     # Auth state ({ customer, token, role }, login, logout)
│       ├── components/
│       │   ├── NavBar.jsx          # Top navigation using React Router Link
│       │   ├── ParcelCard.jsx      # Presentational parcel card with status badge & Cancel
│       │   └── ProtectedRoute.jsx  # Auth & role guard (/ -> login, non-agent -> /my-parcels)
│       └── pages/
│           ├── LoginPage.jsx       # Login & Register segmented tabs
│           ├── BookParcelPage.jsx  # Controlled booking form + live render-time charge estimate
│           ├── MyParcelsPage.jsx   # Parcel list, status filter bar, in-place cancellation
│           └── AgentPanel.jsx      # Lazy-loaded hub toggle & parcel status progression
│
├── backend/
│   ├── server.js                   # Express app, middleware order, EventEmitter registration, DB connect
│   ├── seedHubs.js                 # Seeds 3 initial hubs (1 non-operational)
│   ├── .env.example                # PORT, MONGO_URI, JWT_SECRET template
│   ├── package.json
│   ├── config/
│   │   ├── db.js                   # Mongoose connection helper
│   │   └── cache.js                # Shared node-cache instance (TTL: 60s)
│   ├── models/
│   │   ├── Customer.js             # Customer schema (name, email, password select:false, phone, role)
│   │   ├── Hub.js                  # Hub schema (name, city, pincode 6-digit, isOperational)
│   │   └── Parcel.js               # Parcel schema + compound index { customerId: 1, createdAt: -1 }
│   ├── routes/
│   │   ├── authRoutes.js           # /api/v1/auth (register, login)
│   │   ├── hubRoutes.js            # /api/v1/hubs (list cached, toggle operational)
│   │   └── parcelRoutes.js         # /api/v1/parcels (book, my, cancel, status)
│   ├── middleware/
│   │   ├── requestLogger.js        # Global [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms] logger
│   │   ├── authGuard.js            # Bearer JWT verification -> req.user = { id, role }
│   │   ├── authorize.js            # Role-based 403 guard
│   │   ├── validateParcel.js       # Pre-DB validation for destinationCity, weightKg, serviceType
│   │   └── errorHandler.js         # 404 handler + global errorHandler (400/409/500, no stack traces)
│   ├── events/
│   │   └── parcelEvents.js         # Shared EventEmitter instance
│   └── listeners/
│       └── notificationListener.js # Async 2s simulated SMS logger on 'parcel-booked'
│
├── screenshots/                    # agent-panel.png, my-parcels-page.png
├── README.md
├── SETUP.md
├── API_DOCUMENTATION.md
├── VIVA_NOTES.md
├── PROJECT_STATUS.md
├── 24DCS027_SetA_Report.pdf
└── .gitignore
```

---

## 2. Technologies & Dependencies

### Frontend (`frontend/package.json`)
- `react` `^18.3.1`
- `react-dom` `^18.3.1`
- `react-router-dom` `^6.26.1`
- `vite` `^5.4.1` (devDependency)
- `@vitejs/plugin-react` `^4.3.1` (devDependency)
- Plain CSS (`frontend/src/index.css`) — no Tailwind, Redux, TypeScript, or UI component libraries.

### Backend (`backend/package.json`)
- `express` `^4.19.2`
- `mongoose` `^8.5.1`
- `bcrypt` `^5.1.1`
- `jsonwebtoken` `^9.0.2`
- `node-cache` `^5.1.2`
- `cors` `^2.8.5`
- `dotenv` `^16.4.5`
- Node.js built-in `events` (`EventEmitter`)

---

## 3. Current Frontend Pages & Reusable Components

### Pages (`frontend/src/pages/`)
| Route | Component | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `/` | `LoginPage` | Public | Login & Customer Registration tabs |
| `/book` | `BookParcelPage` | Protected (authenticated) | Hub selection, weight/service inputs, live render-time charge estimate, `POST /api/v1/parcels` |
| `/my-parcels` | `MyParcelsPage` | Protected (authenticated) | Fetches `GET /api/v1/parcels/my`, status filter (`All`, `booked`, `in-transit`, `out-for-delivery`, `delivered`, `cancelled`), in-place cancel |
| `/agent` | `AgentPanel` | Protected (`requiredRole="agent"`, `React.lazy`) | Toggle hub `isOperational` and advance parcel status by MongoDB `_id` |

### Reusable Components & Context
- `AuthContext.jsx`: Exposes `{ customer, token, role, login, logout }` backed by `useState` and `localStorage` (`swiftparcel_customer`, `swiftparcel_token`, `swiftparcel_role`).
- `NavBar.jsx`: Uses React Router `Link` (no `<a>` tags for internal routes); displays role-appropriate links and `Logout` button.
- `ProtectedRoute.jsx`: Redirects unauthenticated users to `/` and non-agent users on `/agent` to `/my-parcels`.
- `ParcelCard.jsx`: Pure presentational component accepting `{ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }`. Uses a status colour-map (`booked: blue`, `in-transit: orange`, `out-for-delivery: purple`, `delivered: green`, `cancelled: grey`), shows `EXPRESS` tag for express parcels, and renders `Cancel` button only when `status === 'booked'`.

---

## 4. Backend API Endpoints

Base URL: `http://localhost:5000` (configured on frontend via `VITE_API_URL`).

| # | Method & Path | Auth / Role | Purpose |
| :--- | :--- | :--- | :--- |
| 1 | `POST /api/v1/auth/register` | Public | Registers customer with `bcrypt` hash; forces `role: 'customer'` |
| 2 | `POST /api/v1/auth/login` | Public | Verifies password, returns 1-hour JWT (`{ id, role }`) |
| 3 | `GET /api/v1/hubs` | Public | Lists hubs sorted by name; uses `node-cache` (`hubs:all`, TTL 60s, `X-Cache: HIT/MISS`) |
| 4 | `PATCH /api/v1/hubs/:id` | Agent only | Toggles `isOperational` and deletes `hubs:all` cache key |
| 5 | `POST /api/v1/parcels` | Customer only | Validates hub & input, computes charge on server, saves parcel, emits `parcel-booked` |
| 6 | `GET /api/v1/parcels/my` | Customer only | Returns logged-in customer's parcels sorted newest first, populating `originHubId` (`name`, `city`) |
| 7 | `PATCH /api/v1/parcels/:id/cancel` | Owner (Customer) | Cancels own parcel only when `status === 'booked'` |
| 8 | `PATCH /api/v1/parcels/:id/status` | Agent only | Advances status strictly along `booked → in-transit → out-for-delivery → delivered` |

---

## 5. Authentication & User Roles

- **JWT:** Signed with `process.env.JWT_SECRET`, payload `{ id, role }`, `expiresIn: '1h'`.
- **Roles in `Customer` schema:** `['customer', 'agent', 'admin']` (default `'customer'`).
- **Role enforcement:**
  - Public `/api/v1/auth/register` always sets `role: 'customer'`.
  - Agent accounts are created/promoted directly in MongoDB (`customers` collection). An agent account (`agent@swiftparcel.com`) already exists in the local `swiftparcel` DB for testing.
  - Frontend `ProtectedRoute` restricts `/agent` to `role === 'agent'` and redirects other authenticated users to `/my-parcels`.

---

## 6. MongoDB Connection & Collection Details

- **Connection URI:** `mongodb://127.0.0.1:27017/swiftparcel` (via `MONGO_URI` in `backend/.env`).
- **Collections:**
  - `customers`: `{ name, email (unique, lowercase), password (select: false), phone, role, createdAt, updatedAt }`
  - `hubs`: `{ name, city, pincode (6 digits), isOperational, createdAt, updatedAt }` — seeded with 3 hubs (`Ahmedabad Central Hub`, `Surat Ring Road Hub`, and non-operational `Vadodara Maintenance Hub`).
  - `parcels`: `{ trackingId (unique), customerId (ref Customer), originHubId (ref Hub), destinationCity, weightKg (0.1–30), serviceType (standard|express), charge, status, createdAt, updatedAt }` with compound index `{ customerId: 1, createdAt: -1 }`.

---

## 7. How to Run Frontend & Backend

1. **Ensure MongoDB Community Server is running** on `127.0.0.1:27017`.
2. **Backend** (`http://localhost:5000`):
   ```powershell
   cd backend
   npm install        # if node_modules missing
   npm run seed       # seeds 3 hubs if collection is empty
   npm start          # runs node server.js
   ```
3. **Frontend** (`http://localhost:5173`):
   ```powershell
   cd frontend
   npm install        # if node_modules missing
   npm run dev        # runs vite dev server
   ```
   (Note: Both `node server.js` and `npm run dev` were started as background daemons during this session.)

---

## 8. Features Already Implemented

- All 5 practical exam tasks (React architecture & routing, API integration & `React.lazy`, Express REST API & JWT/middleware, Mongoose schemas & business rules, `node-cache` + `EventEmitter` async notification).
- Minimal SaaS UI redesign (`#F8FAFC` / `#FFFFFF` / `#172033` / `#2563EB` / `Inter` font).
- Documentation (`README.md`, `SETUP.md`, `API_DOCUMENTATION.md`, `VIVA_NOTES.md`, `24DCS027_SetA_Report.pdf`).

---

## 9. Features Tested & Actual Test Results

- **Frontend Production Build (`cd frontend; npm run build`):**
  - **Passed** (`43 modules transformed`, `1.26s`).
  - `dist/assets/index-DIqBcGba.js`: `177.40 kB` (`gzip: 57.20 kB`)
  - `dist/assets/AgentPanel-CtPqnBkA.js`: `3.78 kB` (`gzip: 1.38 kB`)
- **Backend API & Task 4–5 Verification (Node `fetch` scripts against `http://localhost:5000`):**
  - **Passed:** All 8 endpoints tested; verified `200`, `201`, `400` (invalid weight, non-operational hub, invalid ObjectId, skipped/backward status, cancelling non-booked parcel), `401` (missing token), `403` (customer calling agent route), `404` (unknown route), `409` (duplicate email).
  - **Cache timings:** 3 invalidated `MISS`es (`3.96`, `4.58`, `3.97 ms`, avg `4.17 ms`) and 3 `HIT`s (`4.59`, `2.54`, `2.63 ms`, avg `3.25 ms`); initial cold startup `MISS` was `104.64 ms`.
  - **EventEmitter:** Verified `[POST] /api/v1/parcels 201 11 ms` logged before `[NOTIFY] done` (2 seconds later).
- **Frontend Browser Regression Tests (Playwright/Webview at `http://localhost:5173`):**
  - **Passed:** Logged-out redirects (`/book`, `/my-parcels` → `/`), agent login (`/agent`), customer login + `/agent` redirect to `/my-parcels`, live charge calculation (`₹70`, `₹110`, `₹165`), parcel booking (`SP1796719320315554`), status filtering, and in-place cancellation.

---

## 10. Known Bugs & Incomplete Features

1. **Tracking ID text wrapping on `ParcelCard`:** On `express` parcel cards, 18-character tracking IDs (e.g., `SP1796719320315554`) wrap their last 2 digits onto a second line next to the `EXPRESS` + status badges.
2. **AgentPanel parcel status UX:** `AgentPanel` requires pasting a parcel's MongoDB `_id` manually because no `GET /api/v1/parcels` list endpoint exists in the 8-endpoint exam specification.
3. **Desktop GUI screenshots not captured automatically:** `screenshots/my-parcels-page.png` and `screenshots/agent-panel.png` are captured, but Postman, MongoDB Compass GUI, and Chrome DevTools Slow 3G Network tab screenshots have not been captured manually yet.
4. **GitHub remote not configured/pushed:** `git remote -v` is currently empty; `gh auth login` has not been run on this machine.

---

## 11. Important Files Codex Should Inspect Before Editing

1. [frontend/src/App.jsx](file:///c:/Users/Aryan%20Ghadiya/Downloads/awdff_prac/frontend/src/App.jsx) — Routing, `ProtectedRoute` usage, and `React.lazy` + `Suspense` for `AgentPanel`.
2. [frontend/src/context/AuthContext.jsx](file:///c:/Users/Aryan%20Ghadiya/Downloads/awdff_prac/frontend/src/context/AuthContext.jsx) — Auth context shape `{ customer, token, role, login, logout }`.
3. [frontend/src/components/ParcelCard.jsx](file:///c:/Users/Aryan%20Ghadiya/Downloads/awdff_prac/frontend/src/components/ParcelCard.jsx) — Required props (`trackingId`, `destinationCity`, `weightKg`, `serviceType`, `status`, `charge`, `onCancel`) and `STATUS_COLORS` map.
4. [frontend/src/pages/BookParcelPage.jsx](file:///c:/Users/Aryan%20Ghadiya/Downloads/awdff_prac/frontend/src/pages/BookParcelPage.jsx) — Live render-time charge formula (must not be moved into separate `useState`).
5. [frontend/src/pages/MyParcelsPage.jsx](file:///c:/Users/Aryan%20Ghadiya/Downloads/awdff_prac/frontend/src/pages/MyParcelsPage.jsx) — Exact `parcels`, `loading`, `error` states, exact error string, `401` handling, `.filter()` during render, and in-place cancel update.
6. [frontend/src/pages/AgentPanel.jsx](file:///c:/Users/Aryan%20Ghadiya/Downloads/awdff_prac/frontend/src/pages/AgentPanel.jsx) & [frontend/src/components/NavBar.jsx](file:///c:/Users/Aryan%20Ghadiya/Downloads/awdff_prac/frontend/src/components/NavBar.jsx).
7. [frontend/src/index.css](file:///c:/Users/Aryan%20Ghadiya/Downloads/awdff_prac/frontend/src/index.css) & [frontend/index.html](file:///c:/Users/Aryan%20Ghadiya/Downloads/awdff_prac/frontend/index.html).
8. [backend/routes/parcelRoutes.js](file:///c:/Users/Aryan%20Ghadiya/Downloads/awdff_prac/backend/routes/parcelRoutes.js), [backend/routes/hubRoutes.js](file:///c:/Users/Aryan%20Ghadiya/Downloads/awdff_prac/backend/routes/hubRoutes.js), and [backend/routes/authRoutes.js](file:///c:/Users/Aryan%20Ghadiya/Downloads/awdff_prac/backend/routes/authRoutes.js) — API contracts Codex must preserve.
