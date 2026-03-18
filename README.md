# ParkNow (MERN Stack Parking Reservation System)

ParkNow is a full-stack MERN application for managing parking areas and reservations.

## Overview

The project includes:

- A React + Vite frontend for users and admins
- An Express + MongoDB backend API with JWT authentication
- Role-based access (user/admin)
- Parking lot and slot management
- Reservation creation, cancellation, and booking history

## Project Structure

- client: React frontend (Vite)
- server: Node.js/Express backend API

## Core Features

- Authentication
  - Register and login with JWT
  - Protected routes
  - Admin-only dashboard access

- User
  - View parking areas and slot availability
  - Select booking duration and reserve a slot
  - View bookings with filters: active, cancelled, all
  - Cancel active reservations

- Admin
  - Create and delete parking areas
  - View system stats (areas, slots, occupied, available)
  - Monitor global reservations

## Tech Stack

- Frontend: React, Vite, React Router, Axios
- Backend: Node.js, Express, Mongoose, JWT, bcrypt
- Database: MongoDB Atlas (or local MongoDB)

## Prerequisites

- Node.js 18+
- npm 9+
- MongoDB Atlas connection string (or local MongoDB URI)

## Environment Variables

Create a .env file inside server with:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CORS_ORIGIN=http://localhost:5173
```

Optional fallback URI (if SRV DNS issues occur):

```env
MONGO_URI_DIRECT=your_direct_mongodb_uri
```

Notes:

- CORS_ORIGIN supports comma-separated values for multiple client origins.
- Use a strong JWT_SECRET in production.

## Installation

1. Install backend dependencies

```bash
cd server
npm install
```

1. Install frontend dependencies

```bash
cd ../client
npm install
```

## Run the Project

1. Start backend

```bash
cd server
npm start
```

1. Start frontend (new terminal)

```bash
cd client
npm run dev
```

Frontend default URL: <http://localhost:5173>
Backend default URL: <http://localhost:5000>

## Available Scripts

Backend (server):

- npm start: Start API server

Frontend (client):

- npm run dev: Start Vite development server
- npm run build: Build production bundle
- npm run preview: Preview production build
- npm run lint: Run ESLint

## API Routes (High Level)

Auth:

- POST /api/auth/register
- POST /api/auth/login

Parking:

- GET /api/parking
- POST /api/parking (admin)
- DELETE /api/parking/:id (admin)

Reservations:

- POST /api/reservations
- GET /api/reservations/my-bookings?status=active|cancelled|all
- DELETE /api/reservations/:id
- GET /api/reservations/admin-stats (admin)
- GET /api/reservations/all (admin)

## Security and Reliability Notes

- JWT middleware validates authorization format and token.
- Reservation booking uses race-safe slot update logic.
- Cancelled reservations are preserved for history.
- Global API error handling and 404 fallback are enabled.

## Production Tips

- Set CORS_ORIGIN to your deployed frontend URL(s).
- Set VITE_API_BASE_URL in client environment for production API endpoint.
- Use HTTPS and secure secrets management.

## License

This project is for educational/personal use. Add a license file if you plan to distribute it.
