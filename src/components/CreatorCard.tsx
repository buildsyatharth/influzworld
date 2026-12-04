"use client"

import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { formatINR } from "@/lib/format"
import { type CreatorProfile } from "@/lib/schemas"

export function CreatorCard({ creator }: { creator: CreatorProfile }) {
  return (
    <Card className="p-4 hover:border-sapphire/50 transition-border group cursor-pointer">
      <Link href={`/creators/${creator.id}`} className="block">
        <div className="flex items-center gap-3 mb-3">
          <div className="h-10 w-10 rounded-full bg-charcoal/50" />
          <div>
            <div className="font-semibold text-alabaster group-hover:text-cyan transition-colors">
              {creator.displayName}
            </div>
            <div className="text-xs text-cyan/70 font-mono">@{creator.handle}</div>
          </div>
        </div>
        {creator.bio && (
          <p className="text-sm text-alabaster/70 mb-3 line-clamp-2">
            {creator.bio}
          </p>
        )}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {creator.categories.map((cat) => (
            <Badge key={cat} variant="ghost">
              {cat}
            </Badge>
          ))}
        </div>
        <div className="pt-3 border-t border-charcoal/30 flex items-center justify-between">
          <span className="text-sm text-alabaster">
            {creator.rateUsd !== null ? formatINR(creator.rateUsd) : "Rate on request"}
          </span>
          <Button variant="cyan" size="sm">
            View
          </Button>
        </div>
      </Link>
    </Card>
  )
}