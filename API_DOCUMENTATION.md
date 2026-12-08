# SwiftParcel API Documentation

Base URL: `http://localhost:5000/api/v1`

---

## 1. Register Customer
- **Method:** `POST`
- **URL:** `/api/v1/auth/register`
- **Authentication:** Public
- **Request Body:**
```json
{
  "name": "Aryan Ghadiya",
  "email": "aryan@example.com",
  "password": "password123",
  "phone": "9876543210"
}
```
- **Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Customer registered successfully.",
  "customer": {
    "id": "66b17...",
    "name": "Aryan Ghadiya",
    "email": "aryan@example.com",
    "phone": "9876543210",
    "role": "customer"
  }
}
```
- **Error Response (`409 Conflict` – Duplicate Email):**
```json
{
  "success": false,
  "message": "Duplicate value for email. This record already exists."
}
```

---

## 2. Login
- **Method:** `POST`
- **URL:** `/api/v1/auth/login`
- **Authentication:** Public
- **Request Body:**
```json
{
  "email": "aryan@example.com",
  "password": "password123"
}
```
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "customer": {
    "id": "66b17...",
    "name": "Aryan Ghadiya",
    "email": "aryan@example.com",
    "role": "customer"
  }
}
```
- **Error Response (`401 Unauthorized`):**
```json
{
  "success": false,
  "message": "Invalid email or password."
}
```

---

## 3. List All Hubs
- **Method:** `GET`
- **URL:** `/api/v1/hubs`
- **Authentication:** Public
- **Response Header:** `X-Cache: MISS` (from MongoDB) or `X-Cache: HIT` (from `node-cache`, TTL 60s)
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "hubs": [
    {
      "_id": "6b17bec6b5734589bcc42c35",
      "name": "Ahmedabad Central Hub",
      "city": "Ahmedabad",
      "pincode": "380001",
      "isOperational": true
    }
  ]
}
```
- **Error Response (`500 Internal Server Error`):**
```json
{
  "success": false,
  "message": "Internal server error."
}
```

---

## 4. Toggle Hub Operational Status
- **Method:** `PATCH`
- **URL:** `/api/v1/hubs/:id`
- **Authentication:** Bearer JWT (`role: agent`)
- **Request Body:** None
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Hub status updated to non-operational.",
  "hub": {
    "_id": "6b17bec6b5734589bcc42c35",
    "name": "Ahmedabad Central Hub",
    "city": "Ahmedabad",
    "pincode": "380001",
    "isOperational": false
  }
}
```
- **Error Response (`403 Forbidden` – Non-Agent):**
```json
{
  "success": false,
  "message": "Access denied. You do not have permission for this action."
}
```

---

## 5. Book a Parcel
- **Method:** `POST`
- **URL:** `/api/v1/parcels`
- **Authentication:** Bearer JWT (`role: customer`)
- **Request Body:**
```json
{
  "originHubId": "6b17bec6b5734589bcc42c35",
  "destinationCity": "Mumbai",
  "weightKg": 2.5,
  "serviceType": "express"
}
```
- **Success Response (`201 Created`):**
```json
{
  "success": true,
  "parcel": {
    "_id": "6b17bfc4048a8391673ac8d9",
    "trackingId": "SP1796718532661340",
    "customerId": "6b17...",
    "originHubId": "6b17bec6b5734589bcc42c35",
    "destinationCity": "Mumbai",
    "weightKg": 2.5,
    "serviceType": "express",
    "charge": 150,
    "status": "booked"
  }
}
```
- **Error Response (`400 Bad Request` – Non-Operational Hub or Invalid Input):**
```json
{
  "success": false,
  "message": "Selected origin hub is invalid or not operational."
}
```

---

## 6. Get Logged-in Customer's Parcels
- **Method:** `GET`
- **URL:** `/api/v1/parcels/my`
- **Authentication:** Bearer JWT (`role: customer`)
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "parcels": [
    {
      "_id": "6b17bfc4048a8391673ac8d9",
      "trackingId": "SP1796718532661340",
      "originHubId": {
        "_id": "6b17bec6b5734589bcc42c35",
        "name": "Ahmedabad Central Hub",
        "city": "Ahmedabad"
      },
      "destinationCity": "Mumbai",
      "weightKg": 2.5,
      "serviceType": "express",
      "charge": 150,
      "status": "booked"
    }
  ]
}
```
- **Error Response (`401 Unauthorized`):**
```json
{
  "success": false,
  "message": "Authentication required. Please provide a Bearer token."
}
```

---

## 7. Cancel Own Parcel
- **Method:** `PATCH`
- **URL:** `/api/v1/parcels/:id/cancel`
- **Authentication:** Bearer JWT (`role: customer`, must be parcel owner)
- **Request Body:** None
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "parcel": {
    "_id": "6b17bfc4048a8391673ac8d9",
    "trackingId": "SP1796718532661340",
    "status": "cancelled"
  }
}
```
- **Error Response (`400 Bad Request` – Not in `booked` status):**
```json
{
  "success": false,
  "message": "Only parcels with status \"booked\" can be cancelled."
}
```

---

## 8. Advance Parcel Status
- **Method:** `PATCH`
- **URL:** `/api/v1/parcels/:id/status`
- **Authentication:** Bearer JWT (`role: agent`)
- **Request Body:**
```json
{
  "status": "in-transit"
}
```
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "parcel": {
    "_id": "6b17bfc4048a8391673ac8d9",
    "trackingId": "SP1796718532661340",
    "status": "in-transit"
  }
}
```
- **Error Response (`400 Bad Request` – Skipped or Backward Transition):**
```json
{
  "success": false,
  "message": "Invalid status transition. Expected \"in-transit\" after \"booked\"."
}
```
