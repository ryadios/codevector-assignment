import { Hono } from "hono"
import { logger } from "hono/logger"
import { checkDatabaseConnection } from "./db/index.ts"

const app = new Hono()

app.use(logger())

const health = await checkDatabaseConnection()
if (health.connected) {
    console.log("✓ Database connected")
} else {
    console.error(`✗ Database not connected: ${health.error}`)
}

app.get("/", (c) => {
    return c.text("Hello")
})

app.get("/products", async (c) => {})

export default app
