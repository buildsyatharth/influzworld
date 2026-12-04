"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

export function Nav() {
  const pathname = usePathname()
  return (
    <nav className="sticky top-0 z-40 border-b border-charcoal/40 bg-obsidian/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="font-display font-bold text-xl text-alabaster tracking-tighter">
            InfluzWorld
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm text-alabaster/70">
            {["/", "/creators"].map((href) => (
              <Link
                key={href}
                href={href}
                className={`${
                  pathname === href
                    ? "text-cyan"
                    : "hover:text-alabaster transition-colors"
                }`}
              >
                {href === "/" ? "Home" : "Marketplace"}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  )
}