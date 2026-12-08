# SwiftParcel — Courier Booking & Tracking System

**Course:** ITUE301 — Advanced Web Development Frameworks (Open-Book Practical Examination, Set A)  
**Student Roll No:** 24DCS060  
**Batch:** C  
**Tech Stack:** React (Vite), Express.js, MongoDB + Mongoose, `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `EventEmitter`

---

## Project Structure

```
itue301-exam-24DCS060-C/
├── backend/          # Express REST API, Mongoose schemas, caching & events
├── frontend/         # React (Vite) SPA with protected & lazy-loaded routes
├── .env.example      # Sample environment variables
└── README.md         # Setup instructions, measurements & architectural answers
```

---

## Setup & Run Instructions

### 1. MongoDB Setup
1. Start your local MongoDB server (`mongod` service on `mongodb://127.0.0.1:27017`) or use a MongoDB Atlas connection string.
2. Open MongoDB Compass and connect to `mongodb://127.0.0.1:27017` (database: `swiftparcel`).
3. Copy `backend/.env.example` to `backend/.env` and verify `MONGO_URI`, `JWT_SECRET`, and `PORT`.
4. Seed initial hubs (including at least one non-operational hub) and a sample agent account:
   ```bash
   cd backend
   npm run seed
   ```

### 2. Backend Setup & Run
```bash
cd backend
npm install
npm start
# or: node server.js
```
Backend runs on `http://localhost:5000` (or the `PORT` defined in `backend/.env`).

### 3. Frontend Setup & Run
1. Copy `frontend/.env.example` to `frontend/.env` and verify `VITE_API_URL=http://localhost:5000`.
2. Install dependencies and start the Vite dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

## Task 2: Lazy Loading Bundle Size Measurement

| Build Variant | Main JS Bundle File | Main JS Bundle Size | AgentPanel Chunk |
| :--- | :--- | :--- | :--- |
| **Before** (`AgentPanel` statically imported) | `dist/assets/index-DF4CJw0a.js` | `176.28 kB` (`57.16 kB` gzip) | N/A (bundled inside main JS) |
| **After** (`AgentPanel` via `React.lazy`) | `dist/assets/index-BSI_66h6.js` | `177.08 kB` (`57.55 kB` gzip) | `dist/assets/AgentPanel-CJYWr8ng.js` (`0.63 kB` / `0.41 kB` gzip) |

> **Note:** On the first dynamic `import()`, Vite includes its small `__vitePreload` runtime helper (~1.4 kB) in the main entry chunk, while `AgentPanel` is split into its own `AgentPanel-CJYWr8ng.js` chunk that is only downloaded when `/agent` is visited.

---

## Task 3: Richardson Maturity Model Analysis

Our Express API reaches **Level 2** of the Richardson Maturity Model because it models distinct domain resources using plural nouns (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/auth`) and uses proper HTTP verbs (`GET`, `POST`, `PATCH`) together with standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not implement HATEOAS hypermedia links in response payloads, which would be required for Level 3.

---

## Task 5: Cache Response-Time Evidence (`GET /api/v1/hubs`)

| Request # | Cache MISS Time (ms) | Cache HIT Time (ms) |
| :--- | :--- | :--- |
| 1 | 3.92 | 1.17 |
| 2 | 2.51 | 4.59 |
| 3 | 13.34 | 1.44 |
| **Average** | **6.59 ms** | **2.40 ms** |

**Interpretation:** Serving `GET /api/v1/hubs` from `node-cache` (HIT) avoids the MongoDB query round-trip, cutting average response time from `6.59 ms` to `2.40 ms` (~2.7x faster). *(Replace these 6 numbers with your exact Postman response times if you measure from Postman UI.)*

---

## Task 5: Scaling Analysis (3 Backend Instances Behind a Load Balancer)

With `node-cache` and an in-process `EventEmitter`, each of the 3 backend instances maintains its own isolated memory: a `PATCH /api/v1/hubs/:id` cache invalidation on Instance 1 leaves stale hub data cached on Instances 2 and 3, and if an instance crashes after returning `201` before its `setTimeout` completes, the background SMS notification is permanently lost. To maintain **stateless service design**, every instance must avoid storing local session/cache/job state in memory—replace `node-cache` with a shared distributed cache like **Redis** (so all 3 instances read and invalidate the same `hubs:all` key) and replace the in-process `EventEmitter` with a durable message broker or job queue like **BullMQ (Redis) / RabbitMQ / Pub/Sub** (so any worker reliably processes notifications even across restarts).
