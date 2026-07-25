# AGENTS.md

In all interactions and commit messages, be extremely concise and sacrifice grammar for the sake of concision.

## Project Overview

LTI is an ATS Applicant-Tracking System — a full-stack application with a React frontend (CRA) and an Express backend using Prisma ORM with PostgreSQL.

## Architecture

- **Frontend** (`frontend/`): React 18 + TypeScript, bootstrapped with Create React App. Runs on port 3000.
- **Backend** (`backend/`): Express + TypeScript, compiled to `dist/`. Runs on port 3010. Entry point: `src/index.ts`.
- **Database**: PostgreSQL via Docker. Prisma schema at `backend/prisma/schema.prisma`.
- Backend exports `app` (Express) and `prisma` (PrismaClient) from `src/index.ts`.

## Common Commands

### Backend (run from `backend/`)
```sh
npm run dev          # Start dev server with ts-node-dev (auto-reload)
npm run build        # Compile TypeScript to dist/
npm test             # Run Jest tests
npm test -- --testPathPattern=<pattern>  # Run a single test file
npm run prisma:generate  # Regenerate Prisma client after schema changes
npx prisma migrate dev   # Create and apply a migration
```

### Frontend (run from `frontend/`)
```sh
npm start            # Start CRA dev server
npm run build        # Production build
npm test             # Run Jest tests
```

### Database
```sh
docker-compose up -d   # Start PostgreSQL container
docker-compose down    # Stop PostgreSQL container
```

## Testing

Both frontend and backend use Jest with ts-jest. Tests live in `src/tests/` directories. Backend tests can use supertest for HTTP assertions.

## Linting

Backend uses ESLint with Prettier (`backend/.eslintrc.js`). Run `npx eslint .` from `backend/`.
