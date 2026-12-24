# 🛡️ CyberGuard - Security Operations Center

A complete full-stack cybersecurity monitoring and management application built with **NestJS** (backend) and **React** (frontend).

![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white)

## ✨ Features

- 🔐 **JWT Authentication** - Secure login and registration system
- 📊 **Dashboard** - Real-time threat monitoring with statistics
- ⚠️ **Threat Management** - Track and manage security threats by severity
- 🚨 **Incident Reporting** - Log and track security incidents
- 🔍 **Website Check** - Review a real site's HTTPS, security headers and cookies
- 🧪 **Demo Scans** - Sample results for vulnerability, port, malware and compliance scans
- 🌑 **Dark Theme** - Premium cybersecurity-themed UI with glassmorphism

## 🏗️ Tech Stack

### Backend
- **NestJS** - Progressive Node.js framework
- **TypeORM** - Database ORM
- **SQLite** - Lightweight database
- **Passport + JWT** - Authentication
- **bcrypt** - Password hashing

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **React Router** - Client-side routing
- **Axios** - HTTP client

## 🚀 Getting Started

### Prerequisites
- Node.js 20.19+ 
- npm or yarn

### Installation

1. **Clone the repository**
```bash
cd cyberguard
```

2. **Install backend dependencies**
```bash
cd backend
npm install
```

3. **Install frontend dependencies**
```bash
cd ../frontend
npm install
```

### Set the login key (recommended)

Copy `backend/.env.example` to `backend/.env` and put a long random value in `JWT_SECRET`. `.env` is ignored by Git, so the key stays on your computer. Without it, the server makes a temporary key and everyone has to log in again after a restart.

```bash
cd backend
cp .env.example .env
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### Running the Application

1. **Start the backend server** (runs on http://localhost:3000)
```bash
cd backend
npm run start:dev
```

2. **Start the frontend dev server** (runs on http://localhost:5173)
```bash
cd frontend
npm run dev
```

3. **Open your browser** and navigate to `http://localhost:5173`

## 📁 Project Structure

```
cyberguard/
├── backend/                    # NestJS API
│   ├── src/
│   │   ├── auth/              # JWT authentication
│   │   ├── users/             # User management
│   │   ├── threats/           # Threat tracking
│   │   ├── incidents/         # Incident reporting
│   │   ├── scans/             # Security scanning
│   │   ├── app.module.ts      # Root module
│   │   └── main.ts            # Entry point
│   └── package.json
│
├── frontend/                   # React UI
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   ├── pages/             # Page components
│   │   ├── services/          # API services
│   │   ├── App.jsx            # Root component
│   │   └── index.css          # Global styles
│   └── package.json
│
└── README.md
```

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login and get JWT token |

### Threats
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/threats` | Get all threats |
| GET | `/threats/stats` | Get threat statistics |
| POST | `/threats` | Create new threat |
| PATCH | `/threats/:id` | Update threat |
| DELETE | `/threats/:id` | Delete threat |

### Incidents
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/incidents` | Get all incidents |
| GET | `/incidents/stats` | Get incident statistics |
| POST | `/incidents` | Report new incident |
| PATCH | `/incidents/:id` | Update incident |
| DELETE | `/incidents/:id` | Delete incident |

### Scans
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/scans` | Get scan history |
| POST | `/scans` | Run new scan |
| DELETE | `/scans/:id` | Delete scan |

## 🎨 UI Features

- **Dark Theme** - Eye-friendly dark color scheme
- **Glassmorphism** - Modern frosted glass effect cards
- **Neon Accents** - Green (#00ff88) and blue (#00d4ff) highlights
- **Animations** - Smooth transitions and hover effects
- **Responsive** - Works on all screen sizes

## 📝 Usage

1. **Register** a new account or login
2. **Dashboard** shows overview of all security metrics
3. **Threats** page lets you add and manage security threats
4. **Incidents** page for reporting and tracking security incidents
5. **Scans** page to check a website or run demo scans

## 🔐 Default Credentials

Create your own account via the registration page.

## 📜 License

MIT License - feel free to use this project for learning or development purposes.

---

Built with ❤️ for cybersecurity enthusiasts
