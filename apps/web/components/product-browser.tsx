"use client"

import { useState, useTransition } from "react"
import { fetchProductsPage } from "../app/actions"
import { CATEGORIES, type ProductsPage } from "../lib/products"
import { ProductGrid } from "./product-grid"

const PAGE_SIZE = 20

/**
 * Client-side browser for the catalog: category filter + Next/Previous paging.
 *
 * The API is keyset/cursor-based (forward-only), so "Previous" is supported by
 * keeping the cursor that loaded each page in `cursors`, where `cursors[i]` is
 * the cursor for page `i` (page 0 uses `null`). Pages are fetched through a
 * server action, so the request stays server-side (no CORS needed).
 */
export function ProductBrowser({ initial }: { initial: ProductsPage }) {
    const [category, setCategory] = useState<string | null>(null)
    const [products, setProducts] = useState(initial.products)
    const [nextCursor, setNextCursor] = useState(initial.nextCursor)
    const [error, setError] = useState(initial.error)
    const [cursors, setCursors] = useState<(string | null)[]>([null])
    const [page, setPage] = useState(0)
    const [isPending, startTransition] = useTransition()

    function load(
        nextCategory: string | null,
        cursor: string | null,
        pageIndex: number,
        cursorList: (string | null)[],
    ) {
        startTransition(async () => {
            const res = await fetchProductsPage({
                category: nextCategory ?? undefined,
                cursor: cursor ?? undefined,
                limit: PAGE_SIZE,
            })
            setProducts(res.products)
            setNextCursor(res.nextCursor)
            setError(res.error)
            setCategory(nextCategory)
            setCursors(cursorList)
            setPage(pageIndex)
        })
    }

    function selectCategory(next: string | null) {
        if (next === category || isPending) return
        // New filter → restart from the first page.
        load(next, null, 0, [null])
    }

    function goNext() {
        if (!nextCursor || isPending) return
        const target = page + 1
        const atEnd = target > cursors.length - 1
        const cursor = atEnd ? nextCursor : (cursors[target] ?? null)
        const list = atEnd ? [...cursors, nextCursor] : cursors
        load(category, cursor, target, list)
    }

    function goPrev() {
        if (page === 0 || isPending) return
        const target = page - 1
        load(category, cursors[target] ?? null, target, cursors)
    }

    const hasPrev = page > 0
    const hasNext = Boolean(nextCursor)

    const pager = (
        <Pager
            page={page}
            disablePrev={!hasPrev || isPending}
            disableNext={!hasNext || isPending}
            onPrev={goPrev}
            onNext={goNext}
        />
    )

    return (
        <div className="flex flex-col gap-6">
            <div
                className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                role="toolbar"
                aria-label="Filter by category"
            >
                <Chip
                    active={category === null}
                    disabled={isPending}
                    onClick={() => selectCategory(null)}
                >
                    All
                </Chip>
                {CATEGORIES.map((name) => (
                    <Chip
                        key={name}
                        active={category === name}
                        disabled={isPending}
                        onClick={() => selectCategory(name)}
                    >
                        {name}
                    </Chip>
                ))}
            </div>

            {pager}

            <div
                className="transition-opacity duration-200 ease-out"
                style={{ opacity: isPending ? 0.55 : 1 }}
            >
                <ProductGrid products={products} error={error} />
            </div>

            {pager}
        </div>
    )
}

function Pager({
    page,
    disablePrev,
    disableNext,
    onPrev,
    onNext,
}: {
    page: number
    disablePrev: boolean
    disableNext: boolean
    onPrev: () => void
    onNext: () => void
}) {
    return (
        <div className="flex items-center justify-between gap-4">
            <span className="text-sm tabular-nums text-muted">
                Page {page + 1}
            </span>
            <div className="flex items-center gap-2">
                <PageButton onClick={onPrev} disabled={disablePrev}>
                    Previous
                </PageButton>
                <PageButton onClick={onNext} disabled={disableNext}>
                    Next
                </PageButton>
            </div>
        </div>
    )
}

function Chip({
    active,
    disabled,
    onClick,
    children,
}: {
    active: boolean
    disabled: boolean
    onClick: () => void
    children: React.ReactNode
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            aria-pressed={active}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors duration-150 ease-out active:scale-[0.98] disabled:pointer-events-none ${
                active
                    ? "bg-accent/10 text-accent"
                    : "bg-foreground/[0.04] text-muted hover:bg-foreground/[0.07] hover:text-foreground"
            }`}
        >
            {children}
        </button>
    )
}

function PageButton({
    onClick,
    disabled,
    children,
}: {
    onClick: () => void
    disabled: boolean
    children: React.ReactNode
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className="rounded-full bg-surface px-4 py-2 text-sm font-medium text-foreground shadow-card ring-1 ring-border transition-shadow duration-200 ease-out hover:shadow-card-hover active:scale-[0.98] disabled:opacity-45 disabled:shadow-none"
        >
            {children}
        </button>
    )
}
