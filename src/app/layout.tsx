import type { Metadata } from "next"
import "./globals.css"
import { Nav } from "@/components/nav"
import { Cinzel, Plus_Jakarta_Sans } from "next/font/google"

/**
 * src/app/layout.tsx — Root layout.
 * Fonts: Cinzel (display headings) + Plus Jakarta Sans (UI), per brand tokens.
 */

const cinzel = Cinzel({ subsets: ["latin"], variable: "--font-cinzel", weight: ["400", "700", "900"] })
const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
  weight: ["300", "400", "500", "600", "700"],
})

export const metadata: Metadata = {
  title: "InfluzWorld — Creator / Editor / Brand Marketplace",
  description: "MVP marketplace connecting creators, editors and brands.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${cinzel.variable} ${plusJakartaSans.variable} min-h-svh`}>
        <Nav />
        <main>{children}</main>
      </body>
    </html>
  )
}