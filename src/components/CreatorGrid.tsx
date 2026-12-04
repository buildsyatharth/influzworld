"use client"

import { useMemo } from "react"
import { motion } from "framer-motion"

import { useCreators } from "@/hooks/useCreators"
import { CreatorCard } from "@/components/CreatorCard"
import type { CreatorListQuery } from "@/lib/schemas"

export function CreatorGrid({ initialQuery }: { initialQuery: CreatorListQuery }) {
  const { items, meta, loading, error, setQuery } = useCreators(initialQuery)

  const categories = useMemo(
    () => [...new Set(items.flatMap((c) => c.categories))],
    [items]
  )

  if (loading) return <div className="py-10 text-center text-alabaster/50">Loading creators…</div>
  if (error) return <div className="py-10 text-center text-red-400">{error}</div>

  return (
    <section className="py-12">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h2 className="text-3xl font-display font-bold text-alabaster">Creators &amp; Editors</h2>
        <div className="flex gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setQuery({ ...initialQuery, category: cat })}
              className="px-3 py-1.5 rounded-md border border-charcoal/40 bg-charcoal/30 text-xs text-alabaster/80 hover:bg-charcoal/50 transition-colors"
            >
              {cat}
            </button>
          ))}
          <button
            onClick={() => setQuery({ ...initialQuery, category: undefined })}
            className="px-3 py-1.5 rounded-md border border-charcoal/40 bg-transparent text-xs text-alabaster/50 hover:bg-charcoal/30 transition-colors"
          >
            All
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((creator) => (
          <motion.div
            key={creator.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="group"
          >
            <CreatorCard creator={creator} />
          </motion.div>
        ))}
      </div>
      {meta && (
        <p className="mt-6 text-xs text-alabaster/50">
          Showing {items.length} of {meta.total} creators (page {meta.page})
        </p>
      )}
    </section>
  )
}