# Installation Guide — AgriQueue

Complete instructions to install, configure, run locally, build, and deploy **AgriQueue**.

- **Live app:** https://agriqueue-india.vercel.app
- **Repository:** https://github.com/DRafi2006/agri-queue-v2

---

## 1. Prerequisites

Ensure the following tools are installed on your machine:

| Tool | Minimum Version | Check Command |
|---|---|---|
| **Node.js** | `22.12`+ or `20.19`+ (tested on `22.16.0`) | `node -v` |
| **npm** | `9.x`+ (tested on `10.9.2`) | `npm -v` |
| **Git** | Any modern version | `git --version` |
| **MySQL** *(optional)* | `8.x` | `mysql --version` |

> **No MySQL required for local development!** AgriQueue includes an automatic SQLite (`sql.js`) fallback that creates and auto-seeds a local database on first startup.

---

## 2. Clone the Repository

```bash
git clone https://github.com/DRafi2006/agri-queue-v2.git
cd agri-queue-v2
```

---

## 3. Install Dependencies

Install packages for the root workspace, backend (`server/`), and frontend (`client/`):

```bash
npm run install:all
```

Or install each directory manually:

```bash
npm install
cd server && npm install
cd ../client && npm install
cd ..
```

---

## 4. Configure Environment Variables

Copy the provided example templates into active `.env` files. Both `.env` files are gitignored so secrets are never committed.

### Linux / macOS (Bash)
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

### Windows (PowerShell)
```powershell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```

### Server Environment Variables (`server/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `5000` | Port for the Express API server |
| `NODE_ENV` | No | `development` | Runtime mode (`development` or `production`) |
| `CLIENT_URL` | No | `http://localhost:5173` | Frontend origin used in generated QR token links |
| `JWT_SECRET` | **Required in production** | random per start (local only) | Secret key used to sign/verify JWTs, 16+ characters. Production refuses logins without it. Generate with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `USE_SQLITE` | No | `false` | Set `true` to use local SQLite (`sql.js`) instead of MySQL. Automatically falls back to SQLite if MySQL is unreachable |
| `SQLITE_PATH` | No | `server/agriqueue.db` (`/tmp/agriqueue.db` on Vercel) | Custom path for the SQLite database file |
| `DB_HOST` | MySQL only | `localhost` | MySQL host |
| `DB_USER` | MySQL only | `root` | MySQL username |
| `DB_PASSWORD` | MySQL only | `password` | MySQL password |
| `DB_NAME` | MySQL only | `agriqueue` | MySQL database name |
| `DB_PORT` | MySQL only | `3306` | MySQL port |
| `DB_SSL` | MySQL only | off | `true` for an encrypted connection, as most hosted databases need |
| `SAMPLE_DATA` | No | on locally, off in production | Made-up farmers and visits for trying the app |
| `GROQ_API_KEY` | Optional | — | Enables Groq AI models for AI Crop Doctor & AI Agent |
| `GEMINI_API_KEY` | Optional | — | Enables Google Gemini fallback for AI features |
| `DATA_GOV_API_KEY` | Optional | — | Today's mandi prices from data.gov.in. Without it the price page shows only the MSP list |
| `DEMO_LOGIN` | No | off | `true` shows the login code for any number. Local development only; ignored in production |
| `DEMO_MOBILES` | No | — | Comma-separated shared demo numbers, e.g. `9876543210`. The login page then offers **Try the demo account**. Bookings made there are practice and stay out of the real queue. Never a real farmer's number |
| `STAFF_SCAN_KEY` | No | — | Key (16+ characters) that mandi staff type on the `/staff` page to scan, call and finish tokens. The page stays closed without it. The live camera needs https |
| `GROQ_VISION_MODELS`, `GROQ_TEXT_MODELS`, `GEMINI_VISION_MODELS`, `GEMINI_TEXT_MODELS` | No | built in | Comma-separated model names, for when a provider retires one |
| `TWILIO_ACCOUNT_SID` | For real farmers | — | Twilio account, for login codes and WhatsApp |
| `TWILIO_AUTH_TOKEN` | For real farmers | — | Twilio Auth Token |
| `TWILIO_VERIFY_SERVICE_SID` | For real farmers | — | Verify service that texts and checks login codes |
| `TWILIO_PHONE_NUMBER` | Optional | — | Sends login codes as plain texts when no Verify service is set |
| `TWILIO_WHATSAPP_NUMBER` | Optional | — | WhatsApp sender. WhatsApp is off without it |
| `TWILIO_WA_*` | For live WhatsApp | — | Approved template ids, see [Connect the real services](#connect-the-real-services) |
| `API_PUBLIC_URL` | No | from Vercel or Render | Public https address of the API |

### Client Environment Variables (`client/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_URL` | No | `/api` | Backend API base URL. Leave blank when using Vite's local dev proxy or Vercel rewrites. Set to e.g. `https://your-api.onrender.com/api` for split hosting |
| `VITE_VAPI_PUBLIC_KEY` | Optional | — | Public key for the Vapi AI voice agent widget |

---

## 5. Database Setup

### Option A: Zero-Setup SQLite (Recommended for Local & Quick Demos)

1. Set `USE_SQLITE=true` in `server/.env`.
2. Start the server — AgriQueue automatically creates all tables and seeds demo data on first boot:
   - **10** demo farmers
   - **180** procurement centers across India
   - **13** sample bookings with QR tokens
   - **6** government schemes
   - **5** sample notifications
   - **18** marketplace seed items

### Option B: MySQL 8+

1. Start MySQL and configure `DB_HOST`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` in `server/.env` (remove `USE_SQLITE=true`).
2. Seed the MySQL database:
   ```bash
   npm run seed
   ```

---

## 6. Run Locally

Start both the Express API server and Vite dev server together:

```bash
npm run dev
```

Or run them in separate terminals:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run server

# Terminal 2 — Frontend Web App (http://localhost:5173)
npm run client
```

### Verify Local Setup
- **Frontend:** http://localhost:5173
- **API Health Check:** http://localhost:5000/api/health
- **Demo Login:** Enter mobile `9876543210` (or any 10-digit number). With `DEMO_LOGIN=true` in `server/.env` (as in `.env.example`) and no Twilio credentials, the code is shown on screen.

---

## 7. Production Build

Build the frontend bundle (including PWA service worker `sw.js`):

```bash
cd client
npm run build
npm run preview
```

Output is generated in `client/dist/`.

---

## 8. Deployment Guide

### Option 1: Vercel (Frontend + Serverless API — Live Setup)

This repository includes a ready-to-use `vercel.json` and `api/index.js`:
1. Push your fork to GitHub and import it on [vercel.com](https://vercel.com).
2. Vercel automatically runs:
   ```bash
   npm --prefix server install --omit=dev && npm --prefix client install --include=dev && npm --prefix client run build
   ```
   and bundles `server/node_modules/sql.js/dist/sql-wasm.wasm` with `api/index.js`.
3. Add Environment Variables in **Project Settings → Environment Variables**:
   - `JWT_SECRET` (strong random secret; login is off without it)
   - `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` and `TWILIO_VERIFY_SERVICE_SID` to text codes to real farmers, and/or `DEMO_MOBILES=9876543210` for the public demo account
   - `NODE_ENV=production`
   - `USE_SQLITE=true` *(or set `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` for a cloud MySQL database like TiDB Cloud / Aiven)*
   - Optional: `GROQ_API_KEY`, `GEMINI_API_KEY`, `TWILIO_*`, `VITE_VAPI_PUBLIC_KEY`
4. Deploy! Note that on Vercel serverless, `/tmp/agriqueue.db` resets on cold starts, and farmers, bookings and WhatsApp choices are lost with it. For permanent cross-restart storage, configure an external MySQL database (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL=true`, and `USE_SQLITE=false`). Real farmers need this.

### Option 2: Render Backend + Vercel Frontend

This repository includes a `render.yaml` Blueprint for deploying `server/` as a persistent Node.js web service:
1. Deploy `render.yaml` on [render.com](https://render.com) (health check: `/api/health`).
2. Set `VITE_API_URL=https://<your-render-service>.onrender.com/api` in Vercel's Environment Variables and redeploy the frontend.

---

## Connect the real services

`https://<your site>/api/health` shows which services are ready. It never shows the keys.

### Login codes by SMS
1. In the [Twilio console](https://console.twilio.com), create a Verify service with the SMS channel.
2. Set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_VERIFY_SERVICE_SID` and `JWT_SECRET`.

### AI Doctor
1. Create a key at [Groq](https://console.groq.com/keys) or [Google AI Studio](https://aistudio.google.com/apikey), or both.
2. Set `GROQ_API_KEY` and/or `GEMINI_API_KEY`.
3. Check with a real leaf photo: `cd server && node test_models.js photo.jpg`

### Mandi prices

Prices come from the government's daily Agmarknet feed on data.gov.in. Sign in at <https://www.data.gov.in>, open **My Account**, copy the API key and set `DATA_GOV_API_KEY`. The server reads the feed at most once an hour and keeps the last good prices with their date when the feed is down. The support prices (MSP) are in `server/data/msp.js`; add the new season there when it is announced.

### Location and nearby mandis

No key needed. Phones share their position only with an https page (or `localhost`). Distances are worked out on the phone, and the server never gets the farmer's position. Mandi positions are the position of their town; set `location_lat` and `location_lng` in `procurement_centers` when you know the exact yard.

### WhatsApp
1. A free Twilio trial cannot send AgriQueue's messages: it refuses every text but its own samples (error 21654, "ContentSid Required"). Upgrade the account first. To try it then, use Twilio's WhatsApp sandbox. Each phone must first send the sandbox its join message. Set `TWILIO_WHATSAPP_NUMBER` to the sandbox number.
2. In the sandbox or sender settings, set the address for incoming messages to `https://<your site>/api/whatsapp/incoming` (POST).
3. Register the number of each mandi that agreed to take part. Leave the others empty:
   ```bash
   curl -X PUT https://<your site>/api/centers/1/whatsapp -H "x-staff-key: $STAFF_SCAN_KEY" -H "Content-Type: application/json" -d '{"number":"+91XXXXXXXXXX"}'
   ```
4. For live use, register your own WhatsApp sender in Twilio and have these templates approved. Put each id in its variable:

| Variable | Values, in this order |
|---|---|
| `TWILIO_WA_BOOKING_CONFIRMED`, `TWILIO_WA_BOOKING_CANCELLED` | 1 name, 2 mandi, 3 date, 4 time, 5 token |
| `TWILIO_WA_TURN_SOON` | 1 name, 2 mandi, 3 farmers ahead, 4 token |
| `TWILIO_WA_YOUR_TURN`, `TWILIO_WA_COMPLETED` | 1 name, 2 mandi, 3 token |
| `TWILIO_WA_MANDI_NEW_BOOKING` | 1 token, 2 date, 3 time, 4 crop, 5 quintals |
| `TWILIO_WA_MANDI_CANCELLED` | 1 token, 2 date, 3 time |

Farmers get messages only after switching them on in the app. They can reply `STOP`, `START`, or anything else to get their next visit.
Mandi staff can reply `QUEUE`, `CALL <token>` and `DONE <token>`. This moves the live queue.

---

## 9. Troubleshooting

| Issue | Solution |
|---|---|
| `MySQL unavailable (ECONNREFUSED)` | Expected if MySQL is not installed locally — the server automatically falls back to SQLite. Set `USE_SQLITE=true` in `server/.env` to skip the connection attempt. |
| `EADDRINUSE: address already in use :::5000` | Stop the existing Node process on port 5000 or change `PORT` in `server/.env`. |
| AI Doctor / AI Agent returns unavailable | Run `node test_models.js photo.jpg` in `server/` to see which model answers. If a model was retired, name a current one in `GROQ_VISION_MODELS` or `GEMINI_VISION_MODELS`. Without a key: add a valid `GROQ_API_KEY` or `GEMINI_API_KEY` to `server/.env` (or Vercel Env Vars) and restart/redeploy. |
| SMS OTP not arriving | Open `/api/health`: `sms` must be `true`. Then look in the Verify logs of the Twilio console. A Twilio trial account only texts numbers you verified there. Locally, set `DEMO_LOGIN=true` to see the code on screen. |
| YouTube Telugu Reels need a click for sound | Browsers block unmuted autoplay before user interaction. Tap/click inside the active reel player once to enable audio. |
| Vercel build fails with `Cannot find package '@vitejs/plugin-react'` | Ensure `client` install uses `--include=dev` (already configured in `vercel.json`). |
| No data after fresh cloud deploy | Confirm `USE_SQLITE=true` (triggers auto-seed) or run `npm run seed` against your cloud MySQL database. |
