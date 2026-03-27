# Development Patterns

## Form Factor Usage

### Prefer CSS over JS
Use media queries and CSS variables for layout. Reserve `useFormFactorContext()` for behavior that cannot be expressed in CSS (e.g., showing "Add to Home Screen" only in browser, not in WebView).

### Breakpoint Media Queries
```css
@media (min-width: 600px) { /* md */ }
@media (min-width: 960px) { /* lg */ }
@media (min-width: 1280px) { /* xl */ }
```

### Runtime-Specific Behavior
```tsx
const { runtime } = useFormFactorContext();
if (runtime === 'browser') {
  // Show "Install app" CTA
}
```

## API Conventions

### Request
- GET for reads, POST for writes (REST-style)
- JSON body for POST
- Pagination via `?page=1&limit=20` or `?cursor=xyz`

### Response
All endpoints return `ApiResponse<T>`:
```json
{ "data": { ... } }
```
or
```json
{ "error": { "code": "X", "message": "..." } }
```

### Client Usage
```ts
const res = await api.get<HealthResult>('/health');
if (res.error) {
  // handle error
  return;
}
const data = res.data;
```

## Middleware Conventions

- Functions are async, return typed data
- Throw for unexpected errors; API layer catches and formats
- No Express req/res in middleware; receive plain params
- Delegate DB access to repositories or direct `db` when simple

## Database Conventions

- Schema first: define in `schema.ts`, generate migrations
- Keep SQLite and Postgres schemas aligned for easy switch
- Use transactions for multi-step operations

## Adding a New Feature

1. **Shared type** (if client + server): Add to `shared/src/types.ts`
2. **Schema**: Add table to `server/src/database/schema.ts`
3. **Migration**: `npm run db:generate` in server, then `npm run db:migrate`
4. **Middleware**: New handler in `middleware/index.ts` (or new file)
5. **Route**: Register in `api/index.ts`, wire to middleware
6. **Client**: Use `api.get`/`api.post`, render with form-factor-aware layout
