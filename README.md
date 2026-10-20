# CyberGuard: Security Operations Center

A full-stack cybersecurity monitoring app. Analysts sign in, track threats by severity, log and follow up on incidents, and run simulated vulnerability scans from one dark-themed dashboard.

![CyberGuard demo](cyberguard/demo.webp)

## Features

- **JWT authentication:** registration and login with bcrypt-hashed passwords and protected API routes (Passport JWT guard)
- **Threat management:** create, update and filter threats by severity
- **Incident reporting:** log security incidents and track their status
- **Vulnerability scanner (simulated):** run scans and review detailed findings
- **Dashboard:** live statistics across threats, incidents and scans

## Tech stack

| Layer | Technology |
|---|---|
| Backend | NestJS, TypeORM, SQLite, Passport + JWT, bcrypt |
| Frontend | React, Vite, React Router, Axios |

## Project structure

```
cyberguard/
├── backend/            NestJS REST API
│   └── src/
│       ├── auth/       JWT strategy, guard, login and register
│       ├── users/      user entity and service
│       ├── threats/    threat CRUD
│       ├── incidents/  incident CRUD
│       └── scans/      simulated scans
└── frontend/           React + Vite client
    └── src/pages/      Dashboard, Threats, Incidents, Scans, Login, Register
```

## Running locally

Requires Node.js 18+.

```bash
# backend (http://localhost:3000)
cd cyberguard/backend
npm install
npm run start:dev

# frontend (http://localhost:5173), in a second terminal
cd cyberguard/frontend
npm install
npm run dev
```

More detail is in [cyberguard/README.md](cyberguard/README.md).
