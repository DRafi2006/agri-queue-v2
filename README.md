# AgriQueue 🌾

**Smart Digital Queue Management & Farmer Services Platform**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-agri--queue--ruby.vercel.app-10b981?style=for-the-badge)](https://agri-queue-ruby.vercel.app)
[![GitHub](https://img.shields.io/badge/Source-GitHub-181717?style=for-the-badge&logo=github)](https://github.com/DRafi2006/agri-queue)

## Live Deployment

- **Live App (Frontend + API):** https://agri-queue-ruby.vercel.app
- **API Health Check:** https://agri-queue-ruby.vercel.app/api/health
- **Demo Login:** Mobile `9876543210` (demo OTP is displayed automatically when Twilio is not configured)

> Jump straight to the [Live Demo](https://agri-queue-ruby.vercel.app), or explore the full [Installation Guide](INSTALLATION.md) and [Detailed Documentation](DOCUMENTATION.md).

---

## Overview

Every harvesting season, farmers lose hours or days waiting at crop procurement and weighing centers with little visibility into queue order or waiting time. **AgriQueue** digitizes the procurement queue and pairs it with essential rural services in a single multilingual PWA.

### Key Features

| Module | Description |
|---|---|
| **Slot Booking & Digital Tokens** | Pre-book mandi slots, generate QR-coded queue tokens (`AQ-xxxx`), view receipts, and scan tokens at entry counters. |
| **Live Queue Tracker & Wait-Time Prediction** | Track live queue position and estimated wait times across **180 procurement centers** across India. |
| **Procurement Center Map** | Interactive Leaflet map view to browse nearby mandis, open status, and accepted crops. |
| **Market Prices & MSP** | Live mandi rates compared with Minimum Support Prices (MSP), with multilingual crop names. |
| **Government Schemes & Eligibility** | Browse schemes (PM-KISAN, PMFBY, KCC, Soil Health Card, e-NAM, Rythu Bandhu), check eligibility, and chat with the schemes assistant. |
| **Seeds Marketplace & Payments** | Browse 18 seed varieties, place orders, pay, cancel pending payments, print bills, and view transaction history. |
| **Transport Booking** | Book agricultural transport vehicles from farm to mandi and track bookings. |
| **AI Crop Doctor & Voice/Chat Agent** | Crop issue analysis and conversational assistant powered by **Groq** (primary) and **Google Gemini** (fallback), plus Vapi voice agent integration. |
| **Krishi Reels (157 Reels)** | Vertical snap-scroll educational feed with **8 local MP4 reels**, **49 embed-verified Telugu agriculture reels with full audio**, and **100 agriculture B-roll clips**. |
| **Weather & Help** | Local weather outlook and farmer support resources. |
| **7 Indian Languages** | Full i18next localization: English, Hindi (`hi`), Telugu (`te`), Kannada (`kn`), Marathi (`mr`), Odia (`or`), and Tamil (`ta`). |
| **PWA Support** | Installable Progressive Web App via `vite-plugin-pwa` and Workbox. |

---

## Quick Start

```bash
git clone https://github.com/DRafi2006/agri-queue.git
cd agri-queue

# Copy environment templates
cp server/.env.example server/.env
cp client/.env.example client/.env

# Install root, server, and client dependencies
npm run install:all

# Start API (http://localhost:5000) and Web App (http://localhost:5173)
npm run dev
```

For full step-by-step setup (including MySQL configuration, optional AI/SMS keys, and cloud deployment), see **[INSTALLATION.md](INSTALLATION.md)**.

---

## Documentation Links

- **[Installation Guide (`INSTALLATION.md`)](INSTALLATION.md)** — Prerequisites, env setup, SQLite/MySQL setup, local dev, production build, deployment, and troubleshooting.
- **[Technical Documentation (`DOCUMENTATION.md`)](DOCUMENTATION.md)** — Architecture diagram, implementation details, database schema, complete REST API reference, Krishi Reels player design, and security practices.

---

## Tech Stack

- **Frontend:** React 19, Vite 8, React Router 7, Axios, Leaflet / React-Leaflet, Recharts, i18next, Vapi Web SDK, vite-plugin-pwa
- **Backend:** Node.js, Express 4, JWT (`jsonwebtoken`), `bcryptjs`, `qrcode`, `sql.js` (SQLite WASM), `mysql2`
- **AI & Messaging:** Groq SDK, Google Generative AI (`@google/generative-ai`), Twilio SMS
- **Deployment:** Vercel (Frontend + Serverless API via `vercel.json` & `api/index.js`), optional Render Blueprint (`render.yaml`)

---

