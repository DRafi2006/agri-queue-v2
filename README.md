# AgriQueue 🌾

**Book a mandi visit from your phone, follow the queue live, and stop waiting for hours at the gate.**

AgriQueue is a web app for Indian farmers and mandi staff. A farmer picks a nearby mandi, books a time and gets a digital token with a QR code. Mandi staff scan the token and move the queue, and the farmer sees the real position and waiting time. Prices, schemes, weather, a crop doctor, seeds and transport are in the same app, in seven Indian languages.

- **Live app:** https://agriqueue-india.vercel.app
- **More detail:** [INSTALLATION.md](INSTALLATION.md) · [DOCUMENTATION.md](DOCUMENTATION.md)

## Contents

1. [What it does](#what-it-does)
2. [How a visit works](#how-a-visit-works)
3. [Built with](#built-with)
4. [Installation](#installation)
5. [Settings](#settings)
6. [Connect the real services](#connect-the-real-services)
7. [Mandi staff page](#mandi-staff-page)
8. [Put it online](#put-it-online)
9. [Project structure](#project-structure)
10. [API](#api)
11. [Security](#security)
12. [What is not live yet](#what-is-not-live-yet)
13. [Troubleshooting](#troubleshooting)

## What it does

| Feature | What the user gets | Needs a key? |
|---|---|---|
| **Slot booking and tokens** | Book a time at one of 180 mandis, up to 30 days ahead. A slot can't be overbooked | No |
| **Live queue** | Position, farmers ahead and expected waiting time, moved by the staff's scans | No |
| **Nearby mandis** | GPS position or a typed town, nearest mandis first, map and directions | No |
| **Login by mobile number** | A one-time code by SMS | Twilio |
| **AI Crop Doctor** | A photo of a leaf gives the likely problem, what was seen, how sure it is and what to do | Groq or Gemini |
| **AI chat** | Questions about farming and schemes | Groq or Gemini |
| **Mandi prices and MSP** | Daily government prices (Agmarknet) next to the support price. Without a key only the MSP list is shown | data.gov.in |
| **Mandi staff page** | Scan, call and finish tokens at `/staff` | Your own staff key |
| **WhatsApp messages** | Booking and turn messages to farmers and mandis, and replies that move the queue | Twilio (paid) |
| **Weather** | Local forecast from Open-Meteo | No |
| **Government schemes** | PM-KISAN, PMFBY, KCC and others, with an eligibility check | No |
| **Seeds and transport** | Seed shop with orders and bills, and vehicle booking. Payments are a demo | No |
| **Krishi Reels** | Short farming videos | No |

Languages: English, Hindi, Telugu, Kannada, Marathi, Odia and Tamil. The app can be installed on a phone like a normal app (PWA). All dates and times follow Indian time.

## How a visit works

1. The farmer logs in with a mobile number and a code.
2. The farmer picks a mandi, a day, a time and a crop, and gets a token such as `AQ-XXXXXXXX-XXXXXXXX` with a QR code.
3. On the day, the queue page shows the position and the waiting time.
4. At the gate, staff scan the QR code on the `/staff` page. The token is called, then finished.
5. Everyone behind moves up, and the farmer whose turn is near is told in the app (and on WhatsApp when it is set up).

## Built with

- **Web app:** React 19, Vite 8, React Router 7, i18next, Leaflet, Recharts, PWA
- **Server:** Node.js, Express 4, JWT logins
- **Database:** SQLite file for local use, MySQL 8 or TiDB Cloud online
- **Services:** Twilio (SMS codes, WhatsApp), Groq and Google Gemini (AI), data.gov.in (prices), Open-Meteo (weather and town search)

## Installation

You need no database and no keys to try the app on your own computer.

### 1. Install the tools

| Tool | Version | Check |
|---|---|---|
| [Node.js](https://nodejs.org) (npm comes with it) | 22.12 or newer, or 20.19+ | `node -v` |
| [Git](https://git-scm.com) | any | `git --version` |

### 2. Get the code

```bash
git clone https://github.com/DRafi2006/agri-queue-v2.git
cd agri-queue-v2
```

### 3. Install the packages

```bash
npm run install:all
```

### 4. Make the settings files

Windows (PowerShell):

```powershell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```

macOS or Linux:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

These files hold your keys. Git ignores them, so they are never uploaded.

### 5. Start it

```bash
npm run dev
```

Open **http://localhost:5173**. The server runs on http://localhost:5000.

On the first start the app makes its own database file, `server/agriqueue.db`, with 180 mandis, 6 schemes, 18 seed products and a few made-up farmers and visits for trying things out.

### 6. Log in

Type any 10-digit mobile number that starts with 6, 7, 8 or 9. With `DEMO_LOGIN=true` (already set in the example file) the code is shown on the screen, so no SMS is needed. This works only on your own computer.

To stop the app, press `Ctrl+C` in the terminal.

## Settings

All of these go in `server/.env`. Everything is optional on your own computer. The full list is in [INSTALLATION.md](INSTALLATION.md#4-configure-environment-variables).

| Setting | What it is for |
|---|---|
| `JWT_SECRET` | Signs logins. **Required online.** Make one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `USE_SQLITE` | `true` for the local file, `false` for MySQL |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL` | MySQL or TiDB Cloud. Hosted databases need `DB_SSL=true` |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_VERIFY_SERVICE_SID` | Login codes by SMS |
| `GROQ_API_KEY`, `GEMINI_API_KEY` | AI Crop Doctor and chat. One is enough; with both, Gemini takes over when Groq fails |
| `DATA_GOV_API_KEY` | Daily mandi prices |
| `STAFF_SCAN_KEY` | Opens the staff page. At least 16 characters |
| `DEMO_LOGIN` | `true` shows the login code on screen. Ignored online |
| `DEMO_MOBILES` | Turns on **Try the demo account** on the login page, e.g. `9876543210`. Everyone shares it and no SMS is sent. Its bookings are practice: they take no real place, stay out of the queue and staff page, and only the newest five are kept. Never list a real farmer |
| `TWILIO_WHATSAPP_NUMBER`, `TWILIO_WA_*` | WhatsApp messages |

Restart the server after a change. `/api/health` shows which services are ready, and never shows a key.

## Connect the real services

| Service | Where to get it | Good to know |
|---|---|---|
| **SMS login codes** | [Twilio console](https://console.twilio.com): create a Verify service with SMS | A trial account sends only to numbers you verified there |
| **AI** | [Groq](https://console.groq.com/keys) or [Google AI Studio](https://aistudio.google.com/apikey) | Test with a real photo: `cd server && node test_models.js photo.jpg` |
| **Mandi prices** | [data.gov.in](https://www.data.gov.in), then My Account | Read at most once an hour. The last good prices stay, with their date, when the feed is down |
| **WhatsApp** | An upgraded Twilio account with your own WhatsApp sender and approved templates | A free trial can't send AgriQueue's messages |

Step-by-step instructions, including the WhatsApp templates, are in [INSTALLATION.md](INSTALLATION.md#connect-the-real-services).

## Mandi staff page

1. Set `STAFF_SCAN_KEY` in `server/.env` and restart.
2. Open `/staff`, type the key and choose the mandi.
3. Scan a farmer's QR code or type the token, then call and finish it. The live camera needs an `https` address or `localhost`.

## Put it online

The project is ready for [Vercel](https://vercel.com), with the web app and the server in one project.

1. **Make a database.** Vercel wipes its local files, so farmers and bookings need a hosted one. [TiDB Cloud Starter](https://tidbcloud.com) has a free plan. Choose Singapore, because `vercel.json` runs the server there. If you choose another region, change `regions` too.
2. **Fill the database once from your computer.** Put the `DB_*` settings, `USE_SQLITE=false` and `SAMPLE_DATA=false` in `server/.env`, start the server, and wait about half a minute. The tables, mandis and schemes are then in place.
3. **Import the repository in Vercel.** The build settings come from `vercel.json`.
4. **Add the settings** under Project Settings, Environment Variables: `USE_SQLITE=false`, all `DB_*`, `JWT_SECRET`, and the keys of the services you use.
5. **Deploy**, then open `/api/health`. `database` must say `mysql`. If it says `temporary`, bookings will be lost.

If a hosted database is set but can't be reached, the live app shows an error and does not store bookings where they would be lost. For a separate server on Render, see [INSTALLATION.md](INSTALLATION.md#8-deployment-guide).

## Project structure

```text
├── api/index.js          Entry point of the server on Vercel
├── client/               Web app
│   ├── public/locales/   Texts in seven languages
│   ├── public/reels/     Videos
│   └── src/              components, pages, hooks, utils, context, data
├── server/               API
│   ├── controllers/      What each request does
│   ├── routes/           Addresses of the API
│   ├── services/         AI, prices, queue, notifications, WhatsApp
│   ├── utils/            Indian time, slots, tokens, security, SMS
│   ├── data/             Support prices (MSP)
│   ├── db.js             SQLite and MySQL
│   └── seed.js           Mandis, schemes and sample data
├── vercel.json           Vercel settings
└── render.yaml           Render settings
```

## API

Every address starts with `/api`. 🔒 needs a farmer login, 🔑 needs the staff key in the `x-staff-key` header.

| Area | Requests |
|---|---|
| Health | `GET /health` |
| Login | `POST /auth/login`, `POST /auth/verify-otp` |
| Profile 🔒 | `GET` and `PUT /farmers/:id/profile` |
| Mandis | `GET /centers`, `GET /centers/:id/status`, `PUT /centers/:id/whatsapp` 🔑 |
| Bookings 🔒 | `POST /bookings`, `GET /bookings`, `GET /bookings/:id`, `DELETE /bookings/:id/cancel` |
| Tokens | `GET /tokens/:id`, `POST /tokens/:id/scan` 🔑, `POST /tokens/:id/complete` 🔑 |
| Queue | `GET /queue/:centerId/status`, `GET /queue/:centerId/position/:farmerId` 🔒, `GET /queue/:centerId/staff` 🔑 |
| Prices | `GET /market-prices`, `GET /market-prices/info`, `GET /market-prices/:crop` |
| AI | `POST /doctor/analyze`, `POST /ai-agent/chat` |
| Schemes | `GET /schemes`, `POST /schemes/check-eligibility`, `POST /schemes/chat` |
| Seeds | `GET /seeds`, `POST /seeds/order` 🔒, `POST /seeds/buy-now` 🔒 |
| Payments 🔒 | `POST /payments/create`, `GET /payments/:id`, `POST /payments/:id/pay`, `POST /payments/:id/cancel`, `GET /payments/transactions` |
| Transport 🔒 | `POST /transport/book`, `GET /transport/my-bookings` |
| Notifications 🔒 | `GET /notifications`, `GET /notifications/unread-count`, `PUT /notifications/:id/read`, `PUT /notifications/read-all` |
| WhatsApp | `GET` and `PUT /whatsapp/me` 🔒, `POST /whatsapp/incoming` and `/whatsapp/status` (signed by Twilio) |

## Security

- Keys live only in `.env` files or in the host's settings, never in the code.
- Online, nobody can log in until a private `JWT_SECRET` is set.
- Login codes and requests for them are limited, and a farmer sees only their own bookings, payments and profile.
- Token codes are random and can't be guessed or counted up.
- The farmer's GPS position stays on the phone.
- WhatsApp requests are accepted only with Twilio's signature.

If you find a key in the code or in a screenshot, replace it at the provider at once.

## What is not live yet

- **Login on the live app** works only for phone numbers verified in the project's Twilio trial. Everyone else can press **Try the demo account** on the login page: its bookings are for practice only.
- **Payments are a demo.** No money moves, and the app says so.
- **WhatsApp** is built and tested with a stand-in for Twilio, not yet with real messages.
- **Daily mandi prices** have not yet been tested with a real data.gov.in key.
- **The AI Crop Doctor can be wrong.** It says how sure it is. Ask a local agriculture officer before spraying.
- **Mandi positions** are those of the town, not of the exact yard.

## Troubleshooting

| Problem | What to do |
|---|---|
| `npm run dev` complains about the Node version | Install Node.js 22.12 or newer |
| `address already in use :::5000` | Another copy is running. Close it, or change `PORT` in `server/.env` |
| The login code doesn't arrive | On your computer: `DEMO_LOGIN=true`. Online: check that `/api/health` says `sms: true` and that the number is verified in a Twilio trial |
| Everyone is logged out after a restart | Set `JWT_SECRET` |
| The AI Doctor is not available | Add `GROQ_API_KEY` or `GEMINI_API_KEY` and restart |
| The AI Doctor says it is busy | The free AI limit for this minute is used up. Try again in a minute |
| The phone doesn't share its position | GPS needs `https` or `localhost`. Typing a town always works |
| No prices, only MSP | Add `DATA_GOV_API_KEY` |
