import type { Product } from "../lib/products"

const priceFormat = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
})
const dateFormat = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
})

/**
 * A product tile in the dina-inspired style: rounded 28px surface, soft shadow
 * + hairline ring, muted blue-grey metadata, restrained purple accent on hover.
 * Server component — no client JS. Hover deepens the ring + shadow (no
 * movement). `index` drives a capped entrance stagger for a calm cascade.
 */
export function ProductCard({
    product,
    index,
}: {
    product: Product
    index: number
}) {
    // Stagger 36ms/card, capped so later cards don't feel delayed. Decorative.
    const delay = Math.min(index, 12) * 36

    return (
        <article
            className="animate-rise flex flex-col gap-5 rounded-tile bg-surface p-6 shadow-card ring-1 ring-border transition-shadow duration-200 ease-out hover:shadow-card-hover hover:ring-accent/30"
            style={{ animationDelay: `${delay}ms` }}
        >
            <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center rounded-full bg-foreground/[0.04] px-3 py-1 text-xs font-medium tracking-wide text-subtle">
                    {product.category}
                </span>
                <span className="text-xs tabular-nums text-muted/70">
                    #{product.id}
                </span>
            </div>

            <h2 className="text-lg font-medium leading-snug tracking-tight text-foreground">
                {product.name}
            </h2>

            <div className="mt-auto flex items-end justify-between gap-3 border-t border-border pt-4">
                <span className="text-xl font-medium tracking-tight tabular-nums text-foreground">
                    {priceFormat.format(Number(product.price))}
                </span>
                <span className="text-xs text-muted">
                    Updated {dateFormat.format(new Date(product.updatedAt))}
                </span>
            </div>
        </article>
    )
}
