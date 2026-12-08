# Setup & MongoDB Compass Guide

## 1. Required Software
- **Node.js** (v18+ or v22+) and **npm**
- **MongoDB Community Server** (running on `127.0.0.1:27017`)
- **MongoDB Compass** (GUI for inspecting collections and documents)
- **Git**
- **Postman** or **Thunder Client** (for API testing)

---

## 2. Environment Variables

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=swiftparcel_exam_secret_2026
```

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000
```

---

## 3. Installation Steps

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

---

## 4. MongoDB Community Server & MongoDB Compass Setup

1. Ensure **MongoDB Community Server** is running locally on port `27017`.
2. Open **MongoDB Compass**.
3. Connect to the URI:
   ```text
   mongodb://127.0.0.1:27017
   ```
4. Seed the initial 3 hubs using the seed script (or insert them directly in Compass):
   ```bash
   cd backend
   npm run seed
   ```
5. In MongoDB Compass, refresh the databases list and open the **`swiftparcel`** database.
6. Verify the three collections exist (once data is created):
   - `customers`
   - `hubs`
   - `parcels`

### Sample Hub Documents (for `hubs` collection)
At least three hubs are required, with at least one having `isOperational: false`:
```json
[
  {
    "name": "Ahmedabad Central Hub",
    "city": "Ahmedabad",
    "pincode": "380001",
    "isOperational": true
  },
  {
    "name": "Surat Ring Road Hub",
    "city": "Surat",
    "pincode": "395002",
    "isOperational": true
  },
  {
    "name": "Vadodara Maintenance Hub",
    "city": "Vadodara",
    "pincode": "390001",
    "isOperational": false
  }
]
```

### Creating / Promoting an Agent Account in Compass
Public registration (`POST /api/v1/auth/register`) always assigns `role: "customer"`. To create an agent:
1. Register a user normally via the UI or Postman.
2. Open `swiftparcel` → `customers` in **MongoDB Compass**.
3. Edit the user document and change `"role": "customer"` to `"role": "agent"`.
4. Click **Update**. Log in again to receive a JWT with `role: "agent"`.

---

## 5. Running the Application

```bash
# Terminal 1 – Backend
cd backend
npm start

# Terminal 2 – Frontend
cd frontend
npm run dev
```
- Backend runs at: `http://localhost:5000`
- Frontend runs at: `http://localhost:5173`

---

## 6. Common Troubleshooting
- **MongoDB connection refused (`ECONNREFUSED 127.0.0.1:27017`):** Start the MongoDB Windows service (`MongoDB Server`) from Services (`services.msc`).
- **401 Unauthorized on frontend:** JWT expires after 1 hour. Log out and log back in.
- **CORS error:** Ensure `backend/server.js` is running on port `5000` and `frontend/.env` has `VITE_API_URL=http://localhost:5000`.
