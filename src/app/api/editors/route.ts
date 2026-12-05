/**
 * src/app/api/editors/route.ts — Editors collection route.
 *
 * GET    /api/editors   list (filters: city, maxPrice, q)
 * POST   /api/editors   create
 * Envelope: { ok, data, meta } | { ok:false, error }
 */

import { handle, ok, parseBody } from "@/lib/http"
import { repos } from "@/lib/repo"
import {
  EditorProfileCreateSchema,
  type EditorProfile,
} from "@/lib/schemas"

function matchesEditor(e: EditorProfile, q?: string): boolean {
  if (!q) return true
  const haystack = [e.city, ...e.tools, ...e.specialties].join(" ").toLowerCase()
  return haystack.includes(q.toLowerCase())
}

function paginate<T>(items: T[], page: number, limit: number) {
  const total = items.length
  const data = items.slice((page - 1) * limit, page * limit)
  return { data, meta: { page, pageSize: limit, total } }
}

export const GET = handle(async (request) => {
  const { searchParams } = new URL(request.url)
  const city = searchParams.get("city")
  const maxPriceRaw = searchParams.get("maxPrice")
  const q = searchParams.get("q")

  const page = Math.max(Number(searchParams.get("page") ?? "1"), 1)
  const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? "50"), 1), 100)

  const filter: Record<string, unknown> = {}
  if (city) filter.city = city

  const maxPrice = maxPriceRaw ? Number(maxPriceRaw) : NaN

  const all = (await repos.editors.list({ page: 1, limit: 10000, filter })).items
  let filtered = all.filter((e) => {
    if (!Number.isNaN(maxPrice) && e.pricePerReelInr > maxPrice) return false
    return matchesEditor(e, q ?? undefined)
  })

  const { data, meta } = paginate(filtered, page, limit)
  return ok(data, meta)
})

export const POST = handle(async (request) => {
  const input = await parseBody(request, EditorProfileCreateSchema)
  const editor = await repos.editors.create(input)
  return ok(editor, undefined, 201)
})