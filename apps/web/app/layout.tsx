import type { Metadata } from "next"
import { Space_Grotesk } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

const spaceGrotesk = Space_Grotesk({
    subsets: ["latin"],
    variable: "--font-space-grotesk",
    display: "swap",
})

export const metadata: Metadata = {
    title: "Product Catalog",
    description: "Browse the product catalog — fast.",
}

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    return (
        <html lang="en">
            <body className={`${spaceGrotesk.variable} font-sans antialiased`}>
                {children}
                <Analytics />
            </body>
        </html>
    )
}
