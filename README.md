# Products API: keyset-paginated catalogue (CodeVector take-home)

**Live demo:** https://codevector-assignment-web.vercel.app/

**Repo:** https://github.com/ryadios/codevector-assignment

---

## What it does

- Browse ~200,000 products, newest first
- Filter by category
- Fast pagination that stays correct while data changes, with no duplicates or skipped rows when products are added or updated mid-browse

## Tech stack

| Layer | Choice |
|---|---|
| Runtime / pkg manager | Bun |
| API | Hono |
| ORM | Drizzle |
| Database | PostgreSQL (Neon) |
| Tooling | Biome, Turborepo monorepo |
| UI (bonus) | Next.js (`apps/web`) |

---

## Getting started

```bash
# 1. install
bun install

# 2. configure env  (apps/api/.env)
#    DATABASE_URL="postgresql://..."   your Neon connection string

# 3. apply schema + indexes
cd apps/api
bun run db:migrate      # or db:push

# 4. seed 200k products
bun run db:seed

# 5. run the API
bun run dev             # http://localhost:3000
```

---

## API

### `GET /products`

| Query param | Type | Default | Notes |
|---|---|---|---|
| `limit` | number | 20 | clamped to 1-100 |
| `category` | string | none | optional exact-match filter |
| `cursor` | string | none | opaque token from the previous response; omit for page 1 |

**Response**

```jsonc
{
  "data": [ /* products, newest first */ ],
  "nextCursor": "eyJjcmVhdGVkX2F0Ijoi..."  // null when there are no more pages
}
```

Pass the `nextCursor` from one response as the `cursor` of the next request. `nextCursor: null` means you've reached the end.

---

## Data model

`products`: `id` (bigint, identity PK), `name`, `category`, `price`, `created_at`, `updated_at`.

Indexes:
- `(created_at DESC, id DESC)`: unfiltered newest-first browse
- `(category, created_at DESC, id DESC)`: filtered newest-first browse

---

## Short note

### What I chose and why

- Keyset (cursor) pagination instead of offset. The task needs results to stay correct while rows are added or updated, and offset shifts pages when that happens, producing duplicates or gaps. Keyset filters by the last row's value (`where (created_at, id) < cursor`), so writes elsewhere can't move the page. It's also faster at depth because it seeks through an index instead of scanning and discarding skipped rows.
- Ordered by `created_at` descending with `id` as a tiebreaker. Many products share a timestamp, so ordering on `created_at` alone would skip or repeat rows at the ties; `id` is unique, so the boundary is exact. I used `created_at`, which never changes, rather than `updated_at`, so an update can't reorder a row mid-scroll.
- Two composite indexes that match the sort order, `(created_at desc, id desc)` for the full list and `(category, created_at desc, id desc)` for the filtered list, so each page is an index seek rather than a sort over 200k rows.
- The cursor is an opaque base64 token, and I fetch one extra row (`limit + 1`) to tell whether a next page exists instead of running a `count`.

### What I'd improve with more time

- Carry the raw timestamp in the cursor instead of `toISOString()`. JS `Date` is millisecond precision while Postgres timestamps are microsecond, so a row sitting exactly on a page boundary could in theory repeat or be skipped; keeping the value the database returned closes that gap.
- Add backward pagination. The approach is forward-only right now; supporting a previous page means flipping the comparison and the order and reversing the rows, which keeps the same no-duplicate, no-skip guarantee in both directions.

### How I used AI

- I used it to think through keyset vs offset, draft the Drizzle query, and confirm how Postgres row-value comparison behaves.
- It got the cursor key names inconsistent: it wrote `created_at` but read `createdAt`, which passed `undefined` into the query and returned a 500 on page 2. I reproduced it, traced it to the mismatch, fixed the read, and added a return type so the compiler catches that case next time.
- I reviewed and finalised the code myself so I can explain and change it in the next round.