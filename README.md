# CyberGuard: Security Operations Center

A full-stack cybersecurity monitoring app. Analysts sign in, track threats by severity, log and follow up on incidents, and check websites from one dark-themed dashboard.

![CyberGuard demo](cyberguard/demo.webp)

## Features

- **JWT authentication:** registration and login with bcrypt-hashed passwords and protected API routes (Passport JWT guard)
- **Threat management:** create, update and filter threats by severity
- **Incident reporting:** log security incidents and track their status
- **Website check (real):** opens a page once and reviews its HTTPS, security headers and cookies. It refuses private network addresses, so the server can't be used to reach its own network (SSRF)
- **Demo scans:** vulnerability, port, malware and compliance scans return random sample results and are marked as demo data
- **Input rules and login limits:** the API checks every field and allows 10 login tries a minute from one address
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
│       └── scans/      website check and demo scans
└── frontend/           React + Vite client
    └── src/pages/      Dashboard, Threats, Incidents, Scans, Login, Register
```

## Running locally

Requires Node.js 20.19 or newer.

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

## Tests

```bash
cd cyberguard/backend
npm test            # website check rules
npm run test:e2e    # the API, with a temporary database
```

Only check websites you own or have permission to test.

More detail is in [cyberguard/README.md](cyberguard/README.md).
