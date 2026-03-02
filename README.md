# 🖥️ Smart Desk

A real-time web-based dashboard for flexible office environments. Users can see and manage desk availability in real time — no hardware required.

---

## Features

| Feature | Details |
|---|---|
| **Color-coded desk status** | 🟢 Free · 🔴 Occupied · 🟠 Temporarily Absent · ⚫ Permanently Assigned |
| **Desk booking logic** | Only free desks are selectable; all others are click-blocked |
| **User authentication** | Email + password login, JWT-based sessions |
| **Real-time sync** | WebSocket broadcasts push status changes to all connected browsers within seconds |
| **Responsive UI** | Works on desktop and mobile |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Backend | Node.js + Express |
| Database | PostgreSQL 16 |
| Real-time | WebSockets (`ws`) |
| Auth | JWT (`jsonwebtoken`) + bcrypt |

---

## Project Structure

```
smart_desk/
├── client/          # React front-end (Vite)
│   ├── src/
│   │   ├── components/    # Dashboard, DeskCard, Legend, Login
│   │   ├── context/       # AuthContext, WsContext
│   │   ├── App.jsx
│   │   └── App.css
│   ├── Dockerfile
│   └── nginx.conf
├── server/          # Node.js back-end
│   ├── src/
│   │   ├── routes/        # auth.js, desks.js
│   │   ├── middleware/    # auth.js (JWT guard)
│   │   ├── db.js          # pg Pool
│   │   ├── websocket.js   # broadcast helper
│   │   └── index.js       # Express + WS server
│   ├── schema.sql         # DB schema + seed data
│   └── Dockerfile
└── docker-compose.yml
```

---

## Quick Start (Docker Compose — recommended)

```bash
# 1. Clone / open the workspace
cd smart_desk

# 2. Start everything (PostgreSQL, backend, frontend)
docker compose up --build

# 3. Open the app
start http://localhost:5173
```

The database is seeded automatically with 20 desks on first start.

---

## Local Development (no Docker)

### Prerequisites
- Node.js ≥ 20
- PostgreSQL ≥ 15 running locally

### 1. Database

```bash
psql -U postgres -c "CREATE DATABASE smart_desk;"
psql -U postgres -d smart_desk -f server/schema.sql
```

### 2. Backend

```bash
cd server
cp .env.example .env          # edit DATABASE_URL / JWT_SECRET as needed
npm install
npm run dev                   # starts on http://localhost:4000
```

### 3. Frontend

```bash
cd client
npm install
npm run dev                   # starts on http://localhost:5173
```

---

## API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| POST | `/api/auth/register` | — | Create account |
| POST | `/api/auth/login` | — | Login, receive JWT |
| POST | `/api/auth/logout` | ✔ | Release desk + invalidate session |
| GET | `/api/desks` | — | List all desks |
| POST | `/api/desks/:id/reserve` | ✔ | Claim a free desk |
| POST | `/api/desks/:id/absent` | ✔ | Mark your desk as temporarily absent |
| POST | `/api/desks/:id/return` | ✔ | Return from absence |
| POST | `/api/desks/:id/release` | ✔ | Release your desk |

WebSocket endpoint: `ws://localhost:4000/ws`  
Message format: `{ "type": "DESK_UPDATED", "desk": { ...deskObject } }`

---

## Acceptance Criteria

| Test ID | Name | Pass Condition |
|---------|------|----------------|
| S-001 | Color Display | All 4 status colors visible and correct |
| S-002 | Desk Lock Logic | All 3 non-free types are unselectable |
| S-003 | Real-Time Update | Status change visible on another device in ≤ 120 s |
| S-004 | Login / Logout | Desk status changes correctly on login/logout |
| S-005 | Usability | ≥ 4/5 test users complete tasks without help |

---
