import type { ProductsResult } from "../lib/products"
import { ProductCard } from "./product-card"

/** Renders the product list as a responsive card grid, with graceful states. */
export function ProductGrid({ products, error }: ProductsResult) {
    if (products.length === 0) {
        return (
            <EmptyState
                title={error ? "Waiting for the API" : "No products yet"}
                detail={
                    error
                        ? "Couldn't reach the products endpoint."
                        : "The catalog is empty."
                }
            />
        )
    }

    return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
            ))}
        </div>
    )
}

function EmptyState({ title, detail }: { title: string; detail: string }) {
    return (
        <div className="animate-rise flex flex-col items-center gap-1.5 rounded-tile border border-dashed border-border bg-surface px-6 py-20 text-center">
            <p className="text-sm font-medium text-foreground">{title}</p>
            <p className="text-sm text-muted">{detail}</p>
        </div>
    )
}
