# AssetFlow

Enterprise Asset & Resource Management System — a full-stack ERP platform for tracking, allocating, and maintaining organizational assets and shared resources.

## Project Structure

```
assentflow/
├── frontend/                 # React UI (Vite + TypeScript + Tailwind)
│   └── src/modules/        # Feature modules with pages, API, layouts
├── backend/                  # Express REST API (TypeScript)
│   └── src/modules/          # API route modules
├── database/                 # PostgreSQL + Prisma
│   └── prisma/               # Schema, migrations, seed
├── package.json              # Root scripts (dev, build, db)
└── README.md
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4 |
| Backend | Node.js, Express, TypeScript, JWT |
| Database | PostgreSQL, Prisma ORM |

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+ (running locally)

### Setup

```bash
# 1. Install all dependencies
npm run install:all

# 2. Configure database — edit database/.env with your Postgres credentials
#    Also copy settings to backend/.env (needs DATABASE_URL + JWT_SECRET)

# 3. Create database in PostgreSQL
#    CREATE DATABASE assetflow;

# 4. Generate Prisma client, migrate, and seed
npm run db:generate
npm run db:migrate
npm run db:seed

# 5. Start frontend + backend
npm run dev
```

Open **http://localhost:5173**

### One-command setup (after configuring .env files)

```bash
npm run setup
```

## Scripts (from project root)

| Command | Description |
|---------|-------------|
| `npm run dev` | Start frontend (5173) + backend (3001) |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:seed` | Seed demo data |
| `npm run db:studio` | Open Prisma Studio (DB browser) |
| `npm run db:generate` | Generate Prisma client for backend |

## Demo Accounts

Password for all: `password123`

| Role | Email |
|------|-------|
| Admin | admin@assetflow.com |
| Asset Manager | manager@assetflow.com |
| Department Head | head@assetflow.com |
| Employee | priya@assetflow.com |

## Module Routes (Frontend)

| Module | Routes |
|--------|--------|
| Organization | `/organization/departments`, `/categories`, `/employees` |
| Assets | `/assets`, `/assets/register`, `/assets/:id` |
| Allocations | `/allocations`, `/allocations/transfers` |
| Maintenance | `/maintenance`, `/maintenance/new` |
| Reports | `/reports`, `/reports/utilization`, `/reports/maintenance` |
| Notifications | `/notifications`, `/notifications/activity-logs` |

## Environment Files

| File | Purpose |
|------|---------|
| `database/.env` | `DATABASE_URL` for Prisma (migrations, studio, seed) |
| `backend/.env` | `JWT_SECRET` for API authentication |

## Legacy Folders

If `client/` and `server/` still exist from the old structure, stop all running terminals (`npm run dev`, `prisma studio`) then run:

```bash
npm run cleanup:legacy
```
