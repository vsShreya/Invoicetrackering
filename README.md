# Small Business Invoice & Billing Portal

A full stack invoicing platform for freelancers and small businesses built with React, PHP, and MySQL.

## Stack

- Frontend: React 18, Vite, React Router DOM, Axios, Tailwind CSS
- Backend: PHP 8.x (REST API), PDO, session authentication
- Database: MySQL 8.x

## Core Features

- Secure registration/login/logout using bcrypt password hashing + PHP sessions
- Protected SPA routes for authenticated users
- Client CRUD management per user account
- Invoice CRUD with dynamic line items and auto total/tax calculation
- Payment recording with automatic status updates (`PENDING`, `PARTIALLY_PAID`, `PAID`, `OVERDUE`)
- Business dashboard with real-time revenue/pending/overdue/client metrics
- One-click demo data seeding from dashboard (`POST /seed/demo`)
- Invoice PDF export via a print-friendly invoice view

## Database (5 Tables)

1. `users`
2. `clients`
3. `invoices`
4. `invoice_items`
5. `payments`

Schema file: `backend/database/schema.sql`

## Local Setup (XAMPP + Node)

1. Import database schema:
   - Open phpMyAdmin
   - Create/import from `backend/database/schema.sql`
2. Configure backend env:
   - Copy `backend/.env.example` values into Apache/PHP env or keep defaults for local root login.
3. Run backend API:
   - Option A (XAMPP): place `backend/api` in Apache web root and expose route as `/api`
   - Option B (PHP built-in server):
     ```bash
     cd backend/api
     php -S localhost:8000
     ```
4. Run frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
5. Open app at `http://localhost:5173`

## API Base URL

Frontend expects `VITE_API_URL` (see `frontend/.env.example`) default:

`http://localhost:8000/api`

## Key API Endpoints

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/me`
- `GET|POST|PUT|DELETE /clients`
- `GET|POST /invoices`
- `GET|PUT|DELETE /invoices/{id}`
- `POST /invoices/{id}/payments`
- `GET /dashboard`
- `POST /seed/demo`

## Optional Docker Setup

```bash
docker compose up --build
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:8000`
- MySQL: `localhost:3306`

## Notes

- Existing legacy Java e-commerce source is still present in this repo but not used by this portal runtime.
- API uses user-scoped SQL queries so each account sees only its own records.
