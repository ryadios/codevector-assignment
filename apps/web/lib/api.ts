/**
 * Base URL of the backend (Hono) API.
 *
 * Server-side fetches hit this directly, so no CORS config is required on the
 * API. Override with `NEXT_PUBLIC_API_URL` in deployment; defaults to the local
 * dev server on port 3000.
 */
export const API_BASE_URL = (
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000"
).replace(/\/+$/, "")
