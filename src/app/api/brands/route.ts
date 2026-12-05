/**
 * src/app/api/brands/route.ts — Brands collection route.
 *
 * GET    /api/brands   list (filters: city, industry)
 * POST   /api/brands   create
 * Envelope: { ok, data, meta } | { ok:false, error }
 */

import { handle, ok, parseBody } from "@/lib/http"
import { repos } from "@/lib/repo"
import {
  BrandProfileCreateSchema,
  type BrandProfile,
} from "@/lib/schemas"

function paginate<T>(items: T[], page: number, limit: number) {
  const total = items.length
  const data = items.slice((page - 1) * limit, page * limit)
  return { data, meta: { page, pageSize: limit, total } }
}

export const GET = handle(async (request) => {
  const { searchParams } = new URL(request.url)
  const filter: Record<string, unknown> = {}
  const city = searchParams.get("city")
  const industry = searchParams.get("industry")
  if (city) filter.city = city
  if (industry) filter.industry = industry

  const page = Math.max(Number(searchParams.get("page") ?? "1"), 1)
  const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? "50"), 1), 100)
  const result = await repos.brands.list({ page, limit, filter })
  return ok(result.items, { page, pageSize: limit, total: result.total })
})

export const POST = handle(async (request) => {
  const input = await parseBody(request, BrandProfileCreateSchema)
  const brand = await repos.brands.create(input)
  return ok(brand, undefined, 201)
})


