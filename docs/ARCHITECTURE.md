# Architecture

> Product context (operating modes, ledger model, offline sync) is documented in [PRODUCT_CONTEXT.md](./PRODUCT_CONTEXT.md).

## Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         Deployment Contexts                           │
├─────────────┬─────────────┬─────────────┬─────────────────────────────┤
│ Desktop     │ Desktop     │ Mobile      │ Mobile WebView               │
│ Browser     │ Electron    │ Browser     │ (e.g. React Native, Cap.)    │
└──────┬──────┴──────┬──────┴──────┬──────┴──────────────┬──────────────┘
       │             │             │                     │
       └─────────────┴─────────────┴─────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    Client (Single Web App)                            │
│  Form Factor Layer │ Layout Primitives │ API Client │ App Logic       │
└─────────────────────────────┬───────────────────────────────────────┘
                              │ HTTP /api/*
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         API Server                                    │
│  Routes │ Validation │ Error Handling                                 │
└─────────────────────────────┬───────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                       Middleware Layer                                │
│  Business Logic │ Orchestration │ Use Case Handlers                   │
└─────────────────────────────┬───────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    Database Abstraction                               │
│  Drizzle ORM │ SQLite (POC) / Postgres (production)                   │
└─────────────────────────────────────────────────────────────────────┘
```

## Workspace Structure

```
code/
├── client/           # Frontend web application
│   ├── src/
│   │   ├── core/     # Form factor, layout, API client
│   │   ├── styles/   # Tokens, base CSS
│   │   └── ...
│   └── ...
├── server/           # Backend
│   ├── src/
│   │   ├── api/      # Express routes, request handling
│   │   ├── middleware/  # Business logic
│   │   ├── database/ # Schema, client, migrations
│   │   └── ...
│   └── ...
├── shared/           # Types, constants (used by both)
│   └── src/
├── docs/             # Philosophy, architecture, patterns
└── package.json      # Monorepo root
```

## Layers

### Client
- **Form factor**: Breakpoints, runtime detection (browser/Electron/WebView), safe areas
- **Layout**: AppShell, Container, responsive primitives
- **API client**: Typed fetch wrapper, centralized error handling

### API
- Thin layer: validate request, call middleware, format response
- No business logic in route handlers
- Uses `ApiResponse<T>` envelope from shared

### Middleware
- All server-side business logic
- Coordinates repositories / db access
- Returns typed results for the API layer

### Database
- Drizzle ORM with schema in `server/src/database/`
- `DB_PROVIDER=sqlite` for POC (default)
- `DB_PROVIDER=postgres` + `DATABASE_URL` for production
- Migrations: `npm run db:generate` and `npm run db:migrate`

## Extension Patterns

When adding features:
1. **Types**: Add to `shared/src/types.ts` if used by both client and server
2. **Schema**: Add tables to `server/src/database/schema.ts`
3. **Middleware**: Add handlers in `server/src/middleware/`
4. **API**: Add routes in `server/src/api/` that call middleware
5. **Client**: Add components, use `api` client, respect form factor via `useFormFactorContext()`
