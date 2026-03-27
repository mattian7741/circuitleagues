# Database Scripts

Run against Neon Postgres. Set `DATABASE_URL` in `server/.env`.

Uses Python + psycopg2 (no `psql` required).

## 1. Run schema (creates tables)

```bash
cd server
npm run db:run
```

## 2. Run fixtures (test data)

```bash
cd server
npm run db:fixtures
```

## 3. Start the server

```bash
cd server
npm run dev
```

The Python API serves `/api/teams`, `/api/players`, `/api/matches` from Neon.
