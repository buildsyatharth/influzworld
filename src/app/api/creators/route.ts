/**
 * src/app/api/creators/route.ts — Creators collection route.
 *
 * GET    /api/creators   list (filters: niche, city, minFollowers, maxPrice, q)
 * POST   /api/creators   create
 * Envelope: { ok, data, meta } | { ok:false, error }
 *
 * minFollowers / maxPrice / q are nested or multi-field filters, so the
 * full set is loaded and filtered in-memory (dataset is small) before
 * pagination so the `total` stays correct.
 */

import { handle, ok, parseBody } from "@/lib/http"
import { repos } from "@/lib/repo"
import {
  CreatorProfileCreateSchema,
  type CreatorProfile,
} from "@/lib/schemas"

function matchesCreator(c: CreatorProfile, q?: string): boolean {
  if (!q) return true
  const haystack = [
    c.handle,
    c.city,
    c.state,
    ...c.niches,
    ...c.skills,
    ...c.languages,
  ]
    .join(" ")
    .toLowerCase()
  const needle = q.toLowerCase()
  return haystack.includes(needle)
}

function paginate<T>(items: T[], page: number, limit: number) {
  const total = items.length
  const data = items.slice((page - 1) * limit, page * limit)
  return { data, meta: { page, pageSize: limit, total } }
}

export const GET = handle(async (request) => {
  const { searchParams } = new URL(request.url)
  const niche = searchParams.get("niche")
  const city = searchParams.get("city")
  const minFollowersRaw = searchParams.get("minFollowers")
  const maxPriceRaw = searchParams.get("maxPrice")
  const q = searchParams.get("q")

  const page = Math.max(Number(searchParams.get("page") ?? "1"), 1)
  const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? "50"), 1), 100)

  const filter: Record<string, unknown> = {}
  if (niche) filter.niche = niche
  if (city) filter.city = city

  const minFollowers = minFollowersRaw ? Number(minFollowersRaw) : NaN
  const maxPrice = maxPriceRaw ? Number(maxPriceRaw) : NaN

  const all = (await repos.creators.list({ page: 1, limit: 10000, filter })).items
  let filtered = all.filter((c) => {
    if (!Number.isNaN(minFollowers)) {
      const maxFollowers = Math.max(...c.platforms.map((p) => p.followers))
      if (maxFollowers < minFollowers) return false
    }
    if (!Number.isNaN(maxPrice)) {
      if (c.priceBandInr.min > maxPrice) return false
    }
    return matchesCreator(c, q ?? undefined)
  })

  const { data, meta } = paginate(filtered, page, limit)
  return ok(data, meta)
})

export const POST = handle(async (request) => {
  const input = await parseBody(request, CreatorProfileCreateSchema)
  const creator = await repos.creators.create(input)
  return ok(creator, undefined, 201)
})