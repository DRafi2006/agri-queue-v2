# AgriQueue — Project & Technical Documentation

- **Earlier version, live:** https://agri-queue-ruby.vercel.app
- **GitHub Repository:** https://github.com/DRafi2006/agri-queue-v2
- **Installation Guide:** [INSTALLATION.md](INSTALLATION.md)

---

## 1. The Problem and the Solution

### Problem
During peak harvest seasons, Indian farmers face:
- Long, unpredictable waiting times (hours to days) at crop procurement and weighing centers.
- Zero visibility into live queue order or estimated turnaround time.
- Manual queue sheets susceptible to unfair prioritization and lack of transparency.
- Fragmented access to mandi rates, government schemes, trusted agricultural inputs, transport, and crop-health advice.

### Solution
**AgriQueue** is a unified, multilingual Progressive Web App (PWA) combining:
1. **Transparent Digital Queue Management:** Pre-book time slots, issue QR-coded digital tokens, track live queue positions, and receive estimated wait times.
2. **Farmer Services Ecosystem:** Mandi rates & MSP comparison, interactive procurement center map, government scheme discovery & eligibility checker, seeds marketplace with checkout & receipts, transport booking, weather, AI Crop Doctor, and 157 educational **Krishi Reels** (including 49 Telugu agriculture reels with full audio).

---

## 2. System Architecture

```mermaid
flowchart LR
    User["Farmer Browser (PWA)"] --> Frontend["React 19 + Vite 8 Client"]
    Frontend -->|"REST API (/api/*)"| API["Express 4 API Server (server/index.js)"]
    API -->|"Primary if DB_HOST reachable"| MySQL["MySQL 8 Database"]
    API -->|"Automatic Fallback / Vercel /tmp"| SQLite["SQLite via sql.js WASM"]
    API --> AI["Groq SDK (Primary) / Gemini (Fallback)"]
    API --> SMS["Twilio Verify (login codes) and WhatsApp"]
    Frontend --> Maps["Leaflet Map Tiles"]
    Frontend --> Reels["Local MP4 + YouTube Embeds + Mixkit CDN"]
    Frontend --> Voice["Vapi Web SDK (Optional)"]
```

### Deployment Topology (Vercel Production)
- **Single-Origin Routing (`vercel.json`):**
  - `/api/*` → rewrites to serverless function `api/index.js` (wrapping `server/index.js`)
  - `/*` → serves built SPA from `client/dist/index.html`
- **Database Strategy (`server/db.js`):**
  - Uses MySQL (`mysql2/promise`) when configured and reachable.
  - Automatically falls back to SQLite (`sql.js`) — writing to `server/agriqueue.db` locally or `/tmp/agriqueue.db` on Vercel serverless.
  - Deduplicates concurrent cold-start initialization via a shared `initPromise` and auto-seeds demo records when `farmers` is empty.
- **Alternative Split Deployment (`render.yaml`):**
  - Express API runs as a persistent Node.js web service on Render while React frontend runs on Vercel with `VITE_API_URL` pointing to Render.

---

## 3. Project Structure

```text
agri-queue-v2/
├── api/
│   └── index.js                 # Vercel serverless entry wrapping server/index.js
├── client/                      # React 19 + Vite 8 frontend (PWA)
│   ├── public/
│   │   ├── images/              # Marketplace & transport imagery
│   │   ├── locales/             # i18next translations (en, hi, kn, mr, or, ta, te)
│   │   └── reels/               # 8 bundled local MP4 farming reels
│   ├── src/
│   │   ├── components/          # Shared parts of the screens
│   │   ├── context/             # AuthContext (JWT & farmer profile state)
│   │   ├── data/                # Static schemes fallback data
│   │   ├── pages/               # 20 route pages (Dashboard, SlotBooking, KrishiReels, etc.)
│   │   ├── utils/api.js         # Axios instance (relative /api or VITE_API_URL)
│   │   ├── App.jsx              # Routing & protected routes
│   │   └── i18n.js              # i18next configuration
│   ├── .env.example             # Frontend env template
│   └── vite.config.js           # Vite proxy (/api -> localhost:5000) & Workbox PWA config
├── server/                      # Express 4 REST API
│   ├── controllers/             # 14 feature controllers
│   ├── middleware/auth.js       # JWT authMiddleware & optionalAuth
│   ├── routes/                  # 14 Express route modules
│   ├── services/aiService.js    # Unified Groq + Gemini text/vision service
│   ├── utils/                   # smsService, tokenGenerator, waitTimePredictor
│   ├── .env.example             # Backend env template
│   ├── db.js                    # Dual-engine MySQL + SQLite (sql.js) layer + auto-seed
│   ├── index.js                 # Express app & Vercel/local startup switch
│   └── seed.js                  # Reusable seed script (10 farmers, 180 centers, etc.)
├── .gitignore                   # Excludes .env, .env.*, *.db, .vercel, node_modules
├── .vercelignore                # Excludes secrets, DBs, and node_modules from CLI uploads
├── vercel.json                  # Build command, sql-wasm bundling, and SPA/API rewrites
├── render.yaml                  # Optional Render web-service Blueprint
├── INSTALLATION.md              # Step-by-step installation guide
├── DOCUMENTATION.md             # This document
└── README.md                    # Repo overview & live links
```

---

## 4. Core Modules & Implementation Details

### 4.1 Authentication & OTP (`authController.js`, `middleware/auth.js`)
- Supports login via **mobile number**, **farmer ID** (`FRM...`), or **Aadhaar** (stored as a bcrypt hash, never plaintext).
- New mobile numbers are auto-registered with a generated `FRM...` ID.
- With `TWILIO_VERIFY_SERVICE_SID`, Twilio makes, texts and checks the code. Otherwise codes live for 5 minutes in the `login_codes` table, as a keyed hash.
- **SMS delivery:** Uses Twilio Verify, or plain Twilio texts when only `TWILIO_PHONE_NUMBER` is set; codes are never returned or logged for real numbers. `demo_otp` is returned only for numbers in `DEMO_MOBILES`, or for any number with `DEMO_LOGIN=true` outside production. With neither, login answers 503.
- **Limits:** 5 wrong attempts per code, one code per 30 seconds and 5 per hour for each number, 30 requests per 15 minutes per address. The farmer account is created only after the code is verified.
- Verified logins issue a 7-day **JWT**, validated by `authMiddleware` / `optionalAuth` on the backend and attached automatically by Axios request interceptors in `client/src/utils/api.js`.

### 4.2 Smart Queue, Slot Booking & QR Tokens
- **Procurement Centers (`centerController.js`):** 180 pre-seeded centers across multiple Indian states with coordinates, slot capacities, operating hours, accepted crops, active counters, and average processing time.
- **Bookings & Queue Tracking (`bookingController.js`, `queueController.js`):** Creates bookings after checking the day, time, crop and free places by the clock in India (`utils/slots.js`). The line runs by slot, then by booking order (`services/queueService.js`). Waits are estimates from `utils/waitTimePredictor.js`.
- **QR Tokens (`tokenController.js`, `utils/tokenGenerator.js`):** Generates unique `AQ-xxxx` codes and QR payloads for entry scanning. Scanning works on the day of the visit, updates token status and writes an entry to `audit_logs`.
- **Messages (`services/notify.js`, `services/whatsappService.js`):** Each event is told once, in the app and on WhatsApp, in the farmer's language. WhatsApp goes only to farmers who switched it on and to mandis with a registered number. `message_log` keeps the delivery status.

### 4.3 Marketplace, Payments & Transport
- **Seeds Catalog (`seedController.js`):** 18 pre-seeded crop seed varieties with organic/bestseller badges, ratings, stock, MRP, and discounted price. Supports multi-item orders and direct `buy-now` checkout.
- **Payments (`paymentController.js`):** Tracks `pending`, `completed`, and `cancelled` payments with generated transaction IDs (`TXN...`). Transaction item summaries are built in JavaScript for full MySQL and SQLite dialect compatibility.
- **Transport (`transportController.js`):** Allows farmers to book farm-to-mandi vehicles and inspect their bookings.

### 4.4 AI Crop Doctor & Conversational Agents
- **Unified AI Service (`server/services/aiService.js`):**
  - Uses **Groq SDK** as primary provider for fast text and vision inference.
  - Automatically falls back to **Google Gemini** (`@google/generative-ai`) if Groq fails or is unconfigured.
- **Crop Doctor (`doctorController.js`):** Analyzes submitted crop symptoms/images and returns structured recommendations.
- **Voice Agent (`AISpeakingAgent.jsx`):** Integrates `@vapi-ai/web` for hands-free voice interaction when `VITE_VAPI_PUBLIC_KEY` is configured.

### 4.5 Krishi Reels (`client/src/pages/KrishiReels.jsx`)
A vertical snap-scrolling short-video feed containing **157 verified reels**:
- **`id: 1–8`:** Original bundled local MP4 reels (`/reels/reel1.mp4`–`reel8.mp4`) — work offline with audio.
- **`id: 9–57`:** **49 embed-verified Telugu agriculture YouTube Shorts & videos** with full Telugu narration/audio covering organic & natural farming, drip irrigation & fertigation, paddy cultivation, chilli pest control, and cotton farming.
  - *Performance optimization:* Only the currently visible (`isActive`) reel mounts a YouTube `<iframe>` (`autoplay=1&rel=0&playsinline=1&mute=0`); off-screen reels render lightweight lazy thumbnails (`i.ytimg.com`) to maintain smooth scrolling and prevent background audio bleeding.
- **`id: 58–157`:** 100 unique, HTTP-200 verified agriculture stock B-roll MP4 clips streamed from Mixkit CDN (note: Mixkit stock clips are silent B-roll with no audio track).

### 4.6 Multilingual Localization & PWA
- **i18next (`client/src/i18n.js`):** Supports 7 languages loaded from `client/public/locales/<lang>/translation.json`: `en`, `hi`, `te`, `kn`, `mr`, `or`, `ta`.
- **PWA (`client/vite.config.js`):** Uses `vite-plugin-pwa` with `generateSW` to emit the web app manifest and Workbox service worker (`dist/sw.js`).

---

## 5. REST API Reference

Base URL:
- **Local:** `http://localhost:5000/api`
- **Production:** `https://agri-queue-ruby.vercel.app/api`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Server health, version, and which services are set up |
| `POST` | `/api/auth/login` | Public | Request OTP |
| `POST` | `/api/auth/verify-otp` | Public | Verify OTP (creates the farmer for a new mobile) and receive 7-day JWT + profile |
| `GET` | `/api/farmers/:id/profile` | JWT (own) | Fetch farmer profile |
| `PUT` | `/api/farmers/:id/profile` | JWT | Update farmer profile |
| `GET` | `/api/centers` | Optional | List all procurement centers |
| `GET` | `/api/centers/:id/status` | Optional | Today's queue, and the slots of `?date=YYYY-MM-DD` (default today) |
| `PUT` | `/api/centers/:id/whatsapp` | `x-staff-key` | Set or remove a mandi's WhatsApp number |
| `POST` | `/api/bookings` | JWT | Create a procurement slot booking & token |
| `GET` | `/api/bookings` | JWT | List authenticated farmer's bookings |
| `GET` | `/api/bookings/:id` | JWT (own) | Get booking details by ID |
| `DELETE` | `/api/bookings/:id/cancel` | JWT | Cancel a booking |
| `GET` | `/api/queue/:centerId/status` | Optional | Current queue summary for a center |
| `GET` | `/api/queue/:centerId/position/:farmerId` | JWT (own) | Farmer's live queue position & ETA |
| `GET` | `/api/tokens/:id` | Optional | Token by code, without farmer details. Its owner gets everything, also by number |
| `GET` | `/api/queue/:centerId/staff` | `x-staff-key` | Today's line with names, crops and token codes, for the staff page |
| `POST` | `/api/tokens/:code/scan` | `x-staff-key` | Staff counter scan to verify/use token (needs `STAFF_SCAN_KEY`). Optional body `{"center_id": 1}` refuses tokens of another mandi |
| `POST` | `/api/tokens/:code/complete` | `x-staff-key` | Finish the visit, so the line moves up |
| `GET`, `PUT` | `/api/whatsapp/me` | JWT | The farmer's own choice about WhatsApp messages |
| `POST` | `/api/whatsapp/incoming`, `/api/whatsapp/status` | Twilio signature | Replies and delivery reports |
| `GET` | `/api/market-prices` | Public | Today's government mandi prices (Agmarknet) with MSP. Filters: `state`, `district` (listed first), `crop`, `mandi`, `limit`. Empty without `DATA_GOV_API_KEY` |
| `GET` | `/api/market-prices/info` | Public | Whether live prices are connected, their date, the states and crops in them, and the MSP list |
| `GET` | `/api/market-prices/:crop` | Public | Filter market prices by crop name |
| `GET` | `/api/schemes` | Public | List government agricultural schemes |
| `POST` | `/api/schemes/chat` | Optional | Ask AI assistant about government schemes |
| `POST` | `/api/schemes/check-eligibility` | Optional | Check farmer eligibility for schemes |
| `GET` | `/api/notifications` | JWT | List farmer notifications |
| `GET` | `/api/notifications/unread-count` | JWT | Count unread notifications |
| `PUT` | `/api/notifications/:id/read` | JWT | Mark one notification as read |
| `PUT` | `/api/notifications/read-all` | JWT | Mark all notifications as read |
| `GET` | `/api/seeds` | Public | List seed marketplace catalog |
| `POST` | `/api/seeds/order` | JWT | Create a multi-item seed order |
| `POST` | `/api/seeds/buy-now` | JWT | Create single-item order + pending payment |
| `POST` | `/api/payments/create` | JWT | Create payment record for an order |
| `GET` | `/api/payments/transactions` | JWT | List farmer's payment history with item summaries |
| `GET` | `/api/payments/:id` | JWT | Fetch payment details & line items |
| `POST` | `/api/payments/:id/pay` | JWT | Complete a pending payment |
| `POST` | `/api/payments/:id/cancel` | JWT | Cancel a pending payment |
| `POST` | `/api/transport/book` | JWT | Book farm-to-mandi transport |
| `GET` | `/api/transport/my-bookings` | JWT | List transport bookings |
| `POST` | `/api/doctor/analyze` | Public* | Photo check by a Groq or Gemini vision model, in the farmer's language. 503 when no model answered |
| `POST` | `/api/ai-agent/chat` | Public* | Conversational AgriQueue AI assistant |

*\*Endpoints currently open for demo purposes; add `authMiddleware` before restricting to signed-in users in production.*

---

## 6. Database Schema

All 13 tables are maintained identically for both **MySQL** and **SQLite (`sql.js`)** inside `server/db.js`:

| Table | Purpose |
|---|---|
| `farmers` | Registered farmer accounts, hashed Aadhaar, land size, crops, language |
| `procurement_centers` | Mandi locations (lat/lng), capacities, hours, accepted crops, counters |
| `bookings` | Scheduled procurement slots, crop, quantity, queue position, status |
| `tokens` | Unique `AQ-xxxx` queue token codes, QR payloads, scan timestamps |
| `notifications` | In-app notifications and read state |
| `login_codes` | Login codes that are waiting, hashed |
| `message_log` | One row per booking, receiver and event, with the WhatsApp delivery status |
| `price_days` | Government mandi prices of the last 14 days, one row per day |
| `market_prices` | Old sample prices. Not used any more |
| `schemes` | Government schemes with English/Hindi/Telugu descriptions & documents |
| `audit_logs` | Audit trail for logins, bookings, and token scans |
| `seeds` | Marketplace catalog (18 default items) |
| `seed_orders` | Seed order headers per farmer |
| `seed_order_items` | Line items linked to `seed_orders` and `seeds` |
| `payments` | Payment status, method, bank, and transaction ID |
| `transport_bookings` | Scheduled vehicle pickups and drop-offs |

---

## 7. Security & Privacy Practices

- **No secrets in Git:** `.gitignore` blocks `.env`, `.env.*` (except `.env.example`), `*.db`, `*.sqlite*`, and `.vercel/`.
- **Clean local history:** `server/agriqueue.db` (which previously contained local test phone numbers) was removed from tracking and excluded from Git history before pushing to GitHub.
- **Upload protection:** `.vercelignore` excludes local `.env` files, `*.db`, `node_modules`, and `.git` during CLI deploys.
- **Production secrets:** `JWT_SECRET`, `USE_SQLITE`, and `NODE_ENV` are stored as encrypted Vercel Secrets.
- **Password / ID hashing:** Aadhaar numbers and credentials are hashed using `bcryptjs`.
- **Stateless auth:** Protected routes verify signed JWTs via `Authorization: Bearer <token>`.

---

## 8. Future Roadmap

- Persistent managed MySQL / PostgreSQL instance for permanent cloud storage across Vercel cold starts.
- Separate logins for each mandi's staff. The staff page at `/staff` uses one shared key for all mandis.
- Real-time WebSocket / SSE queue updates without polling.
- Option to toggle between local audio reels, Telugu audio reels, and visual B-roll in Krishi Reels.
- Automated unit/integration tests and CI workflow via GitHub Actions.
