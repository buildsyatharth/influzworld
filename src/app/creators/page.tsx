"use client"

import { CreatorGrid } from "@/components/CreatorGrid"
import { CreatorForm } from "@/components/CreatorForm"
import type { CreatorListQuery } from "@/lib/schemas"

const DEFAULT_QUERY: CreatorListQuery = Object.freeze({ page: 1, pageSize: 20 })

export default function CreatorsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <div className="lg:w-72 flex-shrink-0">
          <CreatorForm />
        </div>
        <div className="flex-1">
          <CreatorGrid initialQuery={DEFAULT_QUERY} />
        </div>
      </div>
    </div>
  )
}