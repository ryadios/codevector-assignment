import { Pool, neonConfig } from "@neondatabase/serverless"
import { drizzle } from "drizzle-orm/neon-serverless"
import { reset, seed } from "drizzle-seed"
import { products } from "./schema.ts"

neonConfig.webSocketConstructor = WebSocket

if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set — add it to apps/api/.env")
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const db = drizzle({ client: pool, schema: { products } })

const CATEGORIES = [
    "Computer",
    "Book",
    "GPU",
    "RAM",
    "Processor",
    "Keyboard",
    "Mouse",
]
const WORDS = [
    "Lorem",
    "Ipsum",
    "Dolor",
    "Sit",
    "Amet",
    "Consectetur",
    "Adipiscing",
    "Elit",
]
const TWO_WORD_NAMES = WORDS.flatMap((a) =>
    WORDS.filter((b) => b !== a).map((b) => `${a} ${b}`),
)

const TARGET = 200_000
const started = performance.now()

try {
    await reset(db, { products })
    await seed(db, { products }, { count: TARGET }).refine((fn) => ({
        products: {
            columns: {
                name: fn.valuesFromArray({ values: TWO_WORD_NAMES }),
                category: fn.valuesFromArray({ values: CATEGORIES }),
                price: fn.int({ minValue: 1, maxValue: 10_000 }),
                createdAt: fn.date({
                    minDate: "2025-01-01",
                    maxDate: "2026-06-22",
                }),
                updatedAt: fn.date({
                    minDate: "2025-01-01",
                    maxDate: "2026-06-22",
                }),
            },
        },
    }))
} catch (err) {
    console.error("Seeding error: ", err)
} finally {
    const inserted = await db.$count(products)
    const sec = ((performance.now() - started) / 1000).toFixed(2)
    console.log(`Seeded ${inserted}/${TARGET} in ${sec}s`)
    await pool.end()
}
