# Circuit Leagues

**Repository:** [github.com/mattian7741/circuitleagues](https://github.com/mattian7741/circuitleagues)

Foundation for a cross-form-factor web application: desktop browser, desktop Electron, mobile browser, and mobile WebView. Includes `client-mvp2` (matchmaking MVP), `server` (FastAPI + Postgres), and product docs under `docs/`.

## Quick Start

```bash
npm install
npm run dev
```

- **Client**: http://localhost:5173
- **API**: http://localhost:3000
- API proxy: `/api` from client → `localhost:3000`

## Database

**POC (default)**: SQLite at `server/data/app.db`

```bash
cd server && npm run db:generate   # Generate migration from schema
cd server && npm run db:migrate    # Apply migrations
```

**Production**: Postgres via `DB_PROVIDER=postgres` and `DATABASE_URL`.

## Structure

| Package | Purpose |
|---------|---------|
| `client` | React + Vite frontend, form factor layer, layout primitives |
| `server` | Express API, middleware, Drizzle ORM, SQLite/Postgres |
| `shared` | Types used by client and server |

## Documentation

- [Product Context](./docs/PRODUCT_CONTEXT.md) — Operating modes, ledger model, matchmaking, active session, data submission
- [Rendering Philosophy](./docs/RENDERING_PHILOSOPHY.md) — Form factor handling, breakpoints, safe areas
- [Architecture](./docs/ARCHITECTURE.md) — Layers, workspace structure
- [Patterns](./docs/PATTERNS.md) — Conventions for extending the app

## Environment

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 3000 | API server port |
| `DB_PROVIDER` | sqlite | `sqlite` or `postgres` |
| `DATABASE_URL` | — | Postgres connection string (when `DB_PROVIDER=postgres`) |
| `SQLITE_PATH` | server/data/app.db | SQLite file path |
