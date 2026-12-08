# SwiftParcel – Courier Booking & Tracking System

**Course:** ITUE301 – Advanced Web Development Frameworks (Practical Exam – Set A)  
**Student Roll Number:** 24DCS027  
**Batch:** A  

SwiftParcel is a full-stack courier booking and parcel tracking web application built with React (Vite), Express.js, and MongoDB (Mongoose). Customers can register, log in, calculate live shipping charges, book parcels from operational hubs, filter their parcels by status, and cancel booked parcels. Operations agents can toggle hub operational status and advance parcel delivery statuses.

---

## Features

- **Role-Based Authentication:** JWT authentication (`1h` expiry) with `bcrypt` password hashing and role-based access control (`customer`, `agent`).
- **Live Charge Estimation:** Real-time shipping charge calculation (`₹50 + ₹20 × weightKg`, `1.5×` for express) computed directly during React render.
- **Parcel Booking & Tracking:** Server-side charge validation, unique `trackingId` generation (`SP<timestamp><digits>`), status filtering, and one-click cancellation for `booked` parcels.
- **Agent Operations Panel:** Lazy-loaded with `React.lazy()` and `Suspense` to split the agent bundle into a separate chunk.
- **Caching & Invalidations:** `GET /api/v1/hubs` cached for 60 seconds using `node-cache` (`X-Cache: HIT/MISS`), automatically invalidated on `PATCH /api/v1/hubs/:id`.
- **Event-Driven Notifications:** Non-blocking `parcel-booked` event via Node.js `EventEmitter` simulating a 2-second SMS notification after the HTTP `201` response is sent.

---

## Tech Stack

- **Frontend:** React.js (Vite), React Router DOM v6, React Hooks (`useState`, `useEffect`, `useContext`, `React.lazy`, `Suspense`), Normal CSS
- **Backend:** Node.js, Express.js, Mongoose, `bcrypt`, `jsonwebtoken`, `node-cache`, Node.js `events` (`EventEmitter`), `cors`, `dotenv`
- **Database:** MongoDB Community Server & MongoDB Compass

---

## Project Structure

```text
awdff_prac/
├── frontend/
│   ├── src/
│   │   ├── components/ (NavBar.jsx, ParcelCard.jsx, ProtectedRoute.jsx)
│   │   ├── pages/      (LoginPage.jsx, BookParcelPage.jsx, MyParcelsPage.jsx, AgentPanel.jsx)
│   │   ├── context/    (AuthContext.jsx)
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── config/         (db.js, cache.js)
│   ├── models/         (Customer.js, Hub.js, Parcel.js)
│   ├── routes/         (authRoutes.js, hubRoutes.js, parcelRoutes.js)
│   ├── middleware/     (requestLogger.js, authGuard.js, authorize.js, validateParcel.js, errorHandler.js)
│   ├── events/         (parcelEvents.js)
│   ├── listeners/      (notificationListener.js)
│   ├── seedHubs.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── screenshots/
├── README.md
├── SETUP.md
├── API_DOCUMENTATION.md
├── VIVA_NOTES.md
├── 24DCS027_SetA_Report.pdf
└── .gitignore
```

---

## Commands to Run the Project

1. **Seed Hubs (run once):**
   ```bash
   cd backend
   npm run seed
   ```
2. **Start Backend:**
   ```bash
   cd backend
   npm start
   ```
3. **Start Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

See [SETUP.md](./SETUP.md) for detailed environment variable and MongoDB Compass instructions.

---

## API Overview & Richardson Maturity Model

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a new customer (`role` forced to `customer`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return 1-hour JWT |
| `GET` | `/api/v1/hubs` | Public | List hubs (cached 60s via `node-cache`) |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Toggle `isOperational` and invalidate `hubs:all` cache |
| `POST` | `/api/v1/parcels` | Customer | Book parcel, compute charge on server, emit `parcel-booked` |
| `GET` | `/api/v1/parcels/my` | Customer | Get logged-in customer's parcels (newest first, populated hub) |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner | Cancel parcel if status is `booked` |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Advance parcel to immediate next status |

**Richardson Maturity Model Level:** **Level 2 (HTTP Verbs & Status Codes)**  
The API exposes resource-oriented URIs (`/api/v1/hubs`, `/api/v1/parcels`) and uses proper HTTP verbs (`GET`, `POST`, `PATCH`) along with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`), without implementing HATEOAS hypermedia links (Level 3).

---

## Lazy Loading Bundle-Size Comparison

Measured using `npm run build` (`vite build`) before and after wrapping `AgentPanel` with `React.lazy()` and `Suspense`:

| Build State | Main JS Bundle | Separate `AgentPanel` Chunk |
| :--- | :--- | :--- |
| Before Lazy Loading | `176.98 kB` (gzip: `56.70 kB`) | None (bundled in main JS) |
| After Lazy Loading (Initial UI) | `175.22 kB` (gzip: `56.71 kB`) | `3.05 kB` (gzip: `1.15 kB`) |
| After Lazy Loading (Minimal SaaS Redesign) | `177.40 kB` (gzip: `57.20 kB`) | `3.78 kB` (gzip: `1.38 kB`) |

---

## Cache MISS / HIT Timing Table

Measured on `GET /api/v1/hubs` against `http://localhost:5000` (cache invalidated via `PATCH /api/v1/hubs/:id` before each MISS measurement):

| Request # | Cache MISS (ms) | Cache HIT (ms) |
| :--- | :--- | :--- |
| 1 | 3.96 | 4.59 |
| 2 | 4.58 | 2.54 |
| 3 | 3.97 | 2.63 |
| **Average** | **4.17 ms** | **3.25 ms** |

**Interpretation:** Cache HIT responses are faster because `node-cache` serves the hub list directly from Node.js memory without opening a MongoDB query round-trip (note: the very first cold MISS on server startup took `104.64 ms`).

---

## Scaling Analysis

If the SwiftParcel backend runs as three instances behind a load balancer, an in-memory `node-cache` causes cache inconsistency because invalidating `hubs:all` on one instance leaves stale data in the other two instances. Similarly, an in-process `EventEmitter` only delivers `parcel-booked` events within that single Node.js process, so background workers on other instances cannot process or retry them if that instance restarts. To keep the API instances stateless and horizontally scalable, `node-cache` should be replaced with a shared external cache such as **Redis**, and `EventEmitter` should be replaced with a distributed message broker such as **RabbitMQ**, **Apache Kafka**, or **Redis Pub/Sub / Streams**.

---

## Screenshots & Documentation

- [SETUP.md](./SETUP.md) – Installation, `.env`, and MongoDB Compass guide
- [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) – Full request/response examples for all 8 endpoints
- [VIVA_NOTES.md](./VIVA_NOTES.md) – Short viva revision notes
- `screenshots/` – Application and DevTools evidence
- `24DCS027_SetA_Report.pdf` – Final practical exam report
