# Installation Guide — AgriQueue

Complete instructions to install, configure, run locally, build, and deploy **AgriQueue**.

- **Live Demo:** https://agri-queue-ruby.vercel.app
- **Repository:** https://github.com/DRafi2006/agri-queue

---

## 1. Prerequisites

Ensure the following tools are installed on your machine:

| Tool | Minimum Version | Check Command |
|---|---|---|
| **Node.js** | `18.x`+ (tested on `22.16.0`) | `node -v` |
| **npm** | `9.x`+ (tested on `10.9.2`) | `npm -v` |
| **Git** | Any modern version | `git --version` |
| **MySQL** *(optional)* | `8.x` | `mysql --version` |

> **No MySQL required for local development!** AgriQueue includes an automatic SQLite (`sql.js`) fallback that creates and auto-seeds a local database on first startup.

---

## 2. Clone the Repository

```bash
git clone https://github.com/DRafi2006/agri-queue.git
cd agri-queue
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
| `JWT_SECRET` | **Recommended** | demo fallback | Secret key used to sign/verify JWTs. Generate with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `USE_SQLITE` | No | `false` | Set `true` to use local SQLite (`sql.js`) instead of MySQL. Automatically falls back to SQLite if MySQL is unreachable |
| `SQLITE_PATH` | No | `server/agriqueue.db` (`/tmp/agriqueue.db` on Vercel) | Custom path for the SQLite database file |
| `DB_HOST` | MySQL only | `localhost` | MySQL host |
| `DB_USER` | MySQL only | `root` | MySQL username |
| `DB_PASSWORD` | MySQL only | `password` | MySQL password |
| `DB_NAME` | MySQL only | `agriqueue` | MySQL database name |
| `GROQ_API_KEY` | Optional | — | Enables Groq AI models for AI Crop Doctor & AI Agent |
| `GEMINI_API_KEY` | Optional | — | Enables Google Gemini fallback for AI features |
| `TWILIO_ACCOUNT_SID` | Optional | — | Twilio Account SID for live SMS OTP delivery |
| `TWILIO_AUTH_TOKEN` | Optional | — | Twilio Auth Token |
| `TWILIO_PHONE_NUMBER` | Optional | — | Twilio sender phone number |

### Client Environment Variables (`client/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_URL` | No | `/api` | Backend API base URL. Leave blank when using Vite's local dev proxy or Vercel rewrites. Set to e.g. `https://your-api.onrender.com/api` for split hosting |
| `VITE_VAPI_PUBLIC_KEY` | Optional | — | Public key for the Vapi AI voice agent widget |

---

## 5. Database Setup

### Option A: Zero-Setup SQLite (Recommended for Local & Quick Demos)

1. Set `USE_SQLITE=true` in `server/.env`.
2. Start the server — AgriQueue automatically creates all 13 tables and seeds demo data on first boot:
   - **10** demo farmers
   - **180** procurement centers across India
   - **13** sample bookings with QR tokens
   - **15** mandi market prices & MSP records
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
- **Demo Login:** Enter mobile `9876543210` (or any 10-digit number). When Twilio credentials are blank, the server returns `demo_otp` in the response and displays it for quick testing.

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
   - `JWT_SECRET` (strong random secret)
   - `NODE_ENV=production`
   - `USE_SQLITE=true` *(or set `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` for a cloud MySQL database like TiDB Cloud / Aiven)*
   - Optional: `GROQ_API_KEY`, `GEMINI_API_KEY`, `TWILIO_*`, `VITE_VAPI_PUBLIC_KEY`
4. Deploy! Note that on Vercel serverless, `/tmp/agriqueue.db` resets on cold starts (demo data auto-seeds automatically). For permanent cross-restart storage, configure an external MySQL database.

### Option 2: Render Backend + Vercel Frontend

This repository includes a `render.yaml` Blueprint for deploying `server/` as a persistent Node.js web service:
1. Deploy `render.yaml` on [render.com](https://render.com) (health check: `/api/health`).
2. Set `VITE_API_URL=https://<your-render-service>.onrender.com/api` in Vercel's Environment Variables and redeploy the frontend.

---

## 9. Troubleshooting

| Issue | Solution |
|---|---|
| `MySQL unavailable (ECONNREFUSED)` | Expected if MySQL is not installed locally — the server automatically falls back to SQLite. Set `USE_SQLITE=true` in `server/.env` to skip the connection attempt. |
| `EADDRINUSE: address already in use :::5000` | Stop the existing Node process on port 5000 or change `PORT` in `server/.env`. |
| AI Doctor / AI Agent returns unavailable | Add a valid `GROQ_API_KEY` or `GEMINI_API_KEY` to `server/.env` (or Vercel Env Vars) and restart/redeploy. |
| SMS OTP not arriving | Expected in demo mode without Twilio keys. Use the displayed `demo_otp` code to sign in. |
| YouTube Telugu Reels need a click for sound | Browsers block unmuted autoplay before user interaction. Tap/click inside the active reel player once to enable audio. |
| Vercel build fails with `Cannot find package '@vitejs/plugin-react'` | Ensure `client` install uses `--include=dev` (already configured in `vercel.json`). |
| No data after fresh cloud deploy | Confirm `USE_SQLITE=true` (triggers auto-seed) or run `npm run seed` against your cloud MySQL database. |
