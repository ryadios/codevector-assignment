# PRD — Product Browse Backend

**Goal:** A small backend that lets someone browse ~200,000 products (newest first), filter by category, and paginate — fast, and correct while data is changing.

**Scope for now:** No auth. A single `GET /products` listing route.

## Functional requirements

| #  | Requirement              | Functional check (done = true when…)                                                              | Status |
|----|--------------------------|---------------------------------------------------------------------------------------------------|--------|
| F1 | Browse newest first      | `GET /products` returns products ordered newest → oldest (by `created_at`, `id` as tiebreaker).   | ☐      |
| F2 | Filter by category       | `GET /products?category=X` returns only category `X`, still newest first.                         | ☐      |
| F3 | Paginate                 | Response returns one page plus a `nextCursor` that fetches the following page.                     | ☐      |
| F4 | Fast pagination          | Page latency stays ~flat at any depth across 200k rows (cursor/keyset, not `OFFSET`).             | ☐      |
| F5 | Consistent under writes  | While products are inserted/updated mid-browse, no item is shown twice and none is skipped.       | ☐      |
| F6 | Seed data                | A committed script bulk-inserts 200k products (name, category, price, id, created_at, updated_at) — batched, not a row-by-row loop. | ☐ |

## Deliverables (from the task)

| #  | Deliverable        | Functional check                                                          | Status |
|----|--------------------|---------------------------------------------------------------------------|--------|
| D1 | Hosted URL         | Public URL on a free platform (backend) + free DB (Neon/Supabase).        | ☐      |
| D2 | GitHub repo        | Public repo (or invite).                                                  | ☐      |
| D3 | Short note         | What was chosen & why, what to improve, how AI was used.                  | ☐      |
| D4 | UI (bonus)         | Simple page to browse the data.                                           | ☐      |

## Out of scope (for now)
- Authentication / users.
- Create / update / delete product routes (only the listing read path).
- Search, sorting other than newest-first.
