import { neon } from "@neondatabase/serverless"
import { sql } from "drizzle-orm"
import { drizzle } from "drizzle-orm/neon-http"
import * as schema from "./schema.ts"

if (!process.env.DATABASE_URL) {
    throw new Error(
        "DATABASE_URL is not set — add it to apps/api/.env",
    )
}

const client = neon(process.env.DATABASE_URL)

export const db = drizzle({ client, schema })

/** Runs a trivial query to confirm the database is reachable. */
export async function checkDatabaseConnection() {
    try {
        await db.execute(sql`select 1`)
        return { connected: true as const }
    } catch (error) {
        const reason =
            error instanceof Error
                ? error.cause instanceof Error
                    ? error.cause.message
                    : error.message
                : String(error)
        return { connected: false as const, error: reason }
    }
}
