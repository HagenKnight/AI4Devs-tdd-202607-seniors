# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

LTI - Talent Tracking System: a full-stack app with an Express/TypeScript backend (Prisma ORM + PostgreSQL) and a Create React App frontend. This is a TDD exercise repo (`AI4Devs-tdd-...`) — the backend currently has **no test files**; tests are meant to be added under `backend/src`.

## Commands

All commands below assume you've `cd`ed into the relevant package (`backend/` or `frontend/`) — there is no root-level orchestration script.

### Backend (`backend/`)
- `npm install` — install deps
- `npm run dev` — run with ts-node-dev (watch mode), serves on http://localhost:3010
- `npm run build` — compile TypeScript to `dist/`
- `npm start` — run compiled `dist/index.js`
- `npm test` — run Jest (ts-jest, `testEnvironment: node`, config in `backend/jest.config.js`); use `npm test -- <pattern>` or `npm test -- path/to/file.test.ts` to run a single test file
- `npm run prisma:generate` — regenerate the Prisma client after schema changes
- `npx prisma migrate dev` — apply migrations (must be run with a working `DATABASE_URL`, see Environment below)

### Frontend (`frontend/`)
- `npm install` — install deps
- `npm start` — CRA dev server on http://localhost:3000
- `npm run build` — production build
- `npm test` — CRA/Jest test runner (interactive watch mode by default)

### Database (Docker Postgres)
- `docker-compose up -d` — start local Postgres, reading `DB_PASSWORD`/`DB_USER`/`DB_NAME`/`DB_PORT` from `.env`
- `docker-compose down` — stop it

## Environment variables (`.env`) — non-obvious gotcha

There is a `.env` at the **repo root** used by `docker-compose.yml`. Prisma CLI, however, resolves `.env` relative to `backend/` (where `schema.prisma`'s package lives), so a **separate `backend/.env`** with the same `DATABASE_URL` (and `DB_*` vars) is required for `prisma migrate`/`prisma generate`/`prisma validate` to work. If `DATABASE_URL` isn't found, check that `backend/.env` exists before debugging further.

The root `package.json` also pins the Prisma schema location (`"prisma": { "schema": "backend/prisma/schema.prisma" }`), which lets `npx prisma` commands be pointed at the schema from the repo root, but env-file resolution still follows the rule above.

## Backend architecture

Layered, but thin — one flow per resource action, not a generic framework:

```
routes/candidateRoutes.ts            (Express Router, HTTP wiring)
  -> presentation/controllers/candidateController.ts   (req/res translation)
    -> application/services/candidateService.ts        (orchestration + business rules)
      -> application/validator.ts                       (manual regex-based field validation)
      -> domain/models/{Candidate,Education,WorkExperience,Resume}.ts
```

Key points a change here needs to account for:

- **Domain models are active-record style**: each model class (`Candidate`, `Education`, etc. in `backend/src/domain/models/`) instantiates its **own** `new PrismaClient()` and exposes `save()`/`findOne()` directly. This is separate from the `PrismaClient` that `index.ts` creates and attaches to `req.prisma` via middleware — the domain layer does not use `req.prisma`. Don't assume there's a single shared Prisma client instance.
- **Validation happens only on create**: `validateCandidateData` in `validator.ts` short-circuits and skips all validation entirely when `data.id` is present (treated as an edit). Only new-candidate submissions get validated.
- **Error wrapping quirk**: `candidateService.addCandidate` catches validation errors and rethrows via `throw new Error(error)` (passing the caught `Error` object, not `error.message`). The resulting message gets stringified to `"Error: <original message>"` (e.g. `"Error: Invalid email"`), not the bare original message. Tests/assertions on thrown messages need to account for this double-wrapping.
- **`Candidate.save()`** builds its own Prisma nested-write payload and branches on `this.id` to decide `update` vs `create`; it maps `Prisma.PrismaClientInitializationError` and Prisma error code `P2025` to specific user-facing Spanish error messages, and `candidateService` separately maps `P2002` (unique constraint on `email`) to `'The email already exists in the database'`.
- CORS in `index.ts` is hardcoded to allow only `http://localhost:3000`.
- File uploads (`application/services/fileUploadService.ts`) use `multer` with disk storage, a 10MB limit, and only accept PDF/DOCX by mimetype; rejected files result in `req.file` being `undefined` rather than a thrown error, and the controller checks for that explicitly.

## Data model (Prisma, `backend/prisma/schema.prisma`)

`Candidate` 1—N `Education`, `WorkExperience`, `Resume`. `Candidate.email` is unique. All relations are required (no cascade deletes configured).

## Frontend

Create React App (mixed `.js`/`.tsx`), Bootstrap/react-bootstrap for UI, `react-router-dom` for routing. `frontend/src/services/candidateService.js` is the API client calling the backend at `http://localhost:3010`.
