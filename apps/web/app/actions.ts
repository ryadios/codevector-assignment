"use server"

import {
    type GetProductsParams,
    getProducts,
    type ProductsPage,
} from "../lib/products"

/**
 * Server action used by the client browser to page/filter without exposing the
 * API to the browser (the call stays server-side, so no CORS is required).
 */
export async function fetchProductsPage(
    params: GetProductsParams,
): Promise<ProductsPage> {
    return getProducts(params)
}
