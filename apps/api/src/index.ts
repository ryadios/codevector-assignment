import { zValidator } from "@hono/zod-validator"
import { and, desc, eq, sql } from "drizzle-orm"
import { Hono } from "hono"
import { logger } from "hono/logger"
import { z } from "zod"
import { checkDatabaseConnection, db } from "./db/index.ts"
import { products } from "./db/schema.ts"

const querySchema = z.object({
    limit: z.coerce.number().int().min(1).max(100).default(20),
    category: z.string().min(1).optional(),
    cursor: z.string().optional(),
})

const cursorSchema = z.object({
    created_at: z.string(),
    id: z.number().int(),
})
type Cursor = z.infer<typeof cursorSchema>

function encodeCursor(c: Cursor) {
    return Buffer.from(JSON.stringify(c)).toString("base64url")
}

function decodeCursor(raw?: string): Cursor | undefined {
    if (!raw) return undefined
    try {
        return cursorSchema.parse(
            JSON.parse(Buffer.from(raw, "base64url").toString()),
        )
    } catch {
        return undefined
    }
}

const app = new Hono()

// app.use(logger())

const health = await checkDatabaseConnection()
if (health.connected) {
    console.log("✓ Database connected")
} else {
    console.error(`✗ Database not connected: ${health.error}`)
}

app.get("/", (c) => {
    return c.text("Hello")
})

app.get("/products", zValidator("query", querySchema), async (c) => {
    const { limit, category, cursor: rawCursor } = c.req.valid("query")
    const cursor = decodeCursor(rawCursor)

    const rows = await db
        .select()
        .from(products)
        .where(
            and(
                category ? eq(products.category, category) : undefined,
                cursor
                    ? sql`(${products.createdAt}, ${products.id}) < (${cursor.created_at}, ${cursor.id})`
                    : undefined,
            ),
        )
        .orderBy(desc(products.createdAt), desc(products.id))
        .limit(limit + 1)

    const hasMore = rows.length > limit
    const data = hasMore ? rows.slice(0, limit) : rows
    const last = data.at(-1)

    return c.json({
        data,
        nextCursor:
            hasMore && last
                ? encodeCursor({
                      created_at: last.createdAt.toISOString(),
                      id: last.id,
                  })
                : null,
    })
})

export default app
