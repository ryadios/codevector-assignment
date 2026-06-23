import { ProductBrowser } from "../components/product-browser"
import { getProducts } from "../lib/products"

const PAGE_SIZE = 20

export default async function Home() {
    const initial = await getProducts({ limit: PAGE_SIZE })

    return (
        <main className="mx-auto w-full max-w-6xl px-6 pb-24 pt-12">
            <header className="animate-rise mb-12 flex max-w-2xl flex-col gap-4">
                <span className="inline-flex w-fit items-center rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
                    Products
                </span>
                <h1 className="text-4xl font-normal leading-[1.05] tracking-tight text-balance text-foreground sm:text-5xl">
                    Browse the catalog.
                </h1>
                <p className="text-base text-muted">
                    A fast, live view of every product the API returns.
                </p>
            </header>

            <ProductBrowser initial={initial} />
        </main>
    )
}
