import { API_BASE_URL } from "./api"

/**
 * A product row as served by `GET /products`, mirroring the Drizzle `products`
 * table (apps/api/src/db/schema.ts). `price` arrives as a string because it is
 * a Postgres `numeric`; timestamps arrive as ISO strings over JSON.
 */
export type Product = {
    id: number
    name: string
    category: string
    price: string
    createdAt: string
    updatedAt: string
}

/** Categories produced by the API seed (apps/api/src/db/seed.ts). */
export const CATEGORIES = [
    "Computer",
    "Book",
    "GPU",
    "RAM",
    "Processor",
    "Keyboard",
    "Mouse",
] as const

export type GetProductsParams = {
    /** Opaque keyset cursor from a prior page's `nextCursor`. */
    cursor?: string | null
    /** Exact-match category filter. */
    category?: string | null
    /** Page size (API clamps to 1–100). */
    limit?: number
}

export type ProductsPage = {
    products: Product[]
    /** Cursor for the following page, or `null` when there are no more rows. */
    nextCursor: string | null
    /** Present only when the fetch failed; lets the UI degrade quietly. */
    error?: string
}

/** Props the presentational grid needs — a structural subset of a page. */
export type ProductsResult = Pick<ProductsPage, "products"> &
    Partial<Pick<ProductsPage, "error">>

/**
 * Fetches one keyset page from `GET /products?limit&category&cursor`.
 *
 * Runs on the server (RSC or a server action) for a zero-client-JS initial
 * render and to sidestep CORS. Tolerant of the response shape — accepts a
 * `{ data }` envelope (or a bare array) — and never throws: on any failure it
 * returns an empty page plus an `error` string.
 */
export async function getProducts(
    params: GetProductsParams = {},
): Promise<ProductsPage> {
    const search = new URLSearchParams()
    if (params.limit) search.set("limit", String(params.limit))
    if (params.category) search.set("category", params.category)
    if (params.cursor) search.set("cursor", params.cursor)
    const qs = search.toString()
    const url = `${API_BASE_URL}/products${qs ? `?${qs}` : ""}`

    try {
        const res = await fetch(url, {
            // The catalog changes under the user; always read the current state.
            cache: "no-store",
            headers: { accept: "application/json" },
        })

        if (!res.ok) {
            return {
                products: [],
                nextCursor: null,
                error: `API responded ${res.status}`,
            }
        }

        const body = await res.json().catch(() => null)
        return {
            products: extractProducts(body),
            nextCursor: extractNextCursor(body),
        }
    } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error"
        return { products: [], nextCursor: null, error: message }
    }
}

/** Normalises the response envelope into a flat list. */
function extractProducts(body: unknown): Product[] {
    if (Array.isArray(body)) return body as Product[]

    if (body && typeof body === "object") {
        for (const key of ["data", "products", "items", "rows"]) {
            const value = (body as Record<string, unknown>)[key]
            if (Array.isArray(value)) return value as Product[]
        }
    }

    return []
}

/** Pulls the forward cursor from the envelope, if present. */
function extractNextCursor(body: unknown): string | null {
    if (body && typeof body === "object") {
        const value = (body as Record<string, unknown>).nextCursor
        if (typeof value === "string" && value.length > 0) return value
    }
    return null
}
