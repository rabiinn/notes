# Notes
A secure web application for creating and sharing notes
and attachments.

## Technology Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Node.js, Express, TypeScript
- Database: PostgreSQL, Drizzle ORM
- Infrastructure: Docker Compose
- Email testing: Mailpit



## Prerequisites

- Node.js 26
- npm
- Docker and Docker Compose


## Development Setup

1. Clone the repository.
2. Copy `.env.example` to `.env`.
3. Generate and configure a database password.
4. Copy `backend/.env.example` to `backend/.env`.
5. Configure the database connection URL.
6. Start the development infrastructure:

   docker compose -f compose.dev.yaml up -d

7. Install backend and frontend dependencies using `npm ci`
   in their respective directories.
8. Run `npm run dev` in both directories.

## Development Services

| Service | Address |
|---------|---------|
| Frontend | http://127.0.0.1:5173 |
| Backend | http://127.0.0.1:3000 |
| Mailpit | http://127.0.0.1:8025 |

## Database Commands

Run these commands inside the backend directory:

- `npm run db:generate` — Generate migrations
- `npm run db:migrate` — Apply migrations
- `npm run db:studio` — Inspect database

Commit schema changes together with generated migrations.

## Security

Never commit credentials, secrets or actual `.env` files.
Mailpit is intended for local development only.