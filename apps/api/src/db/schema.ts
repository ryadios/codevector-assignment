import {
    bigint,
    index,
    numeric,
    pgTable,
    text,
    timestamp,
} from "drizzle-orm/pg-core"

export const products = pgTable(
    "products",
    {
        id: bigint("id", { mode: "number" })
            .primaryKey()
            .generatedAlwaysAsIdentity(),
        name: text("name").notNull(),
        category: text("category").notNull(),
        price: numeric("price", { precision: 10, scale: 2 }).notNull(),
        createdAt: timestamp("created_at").notNull().defaultNow(),
        updatedAt: timestamp("updated_at").notNull().defaultNow(),
    },
    (t) => [
        index("products_created_id_idx").on(t.createdAt.desc(), t.id.desc()),
        index("products_category_created_id_idx").on(
            t.category,
            t.createdAt.desc(),
            t.id.desc(),
        ),
    ],
)
