/**
 * src/app/api/campaigns/route.ts — Campaigns collection route.
 *
 * GET    /api/campaigns        list (filters: niche, status, platform)
 * POST   /api/campaigns        create
 * Envelope: { ok, data, meta } | { ok:false, error }
 */

import { handle, ok, fail, parseBody, HttpError } from "@/lib/http"
import { repos } from "@/lib/repo"
import {
  CampaignSchema,
  CampaignCreateSchema,
  CampaignUpdateSchema,
  type Campaign,
} from "@/lib/schemas"

function paginate<T>(items: T[], page: number, limit: number) {
  const total = items.length
  const data = items.slice((page - 1) * limit, page * limit)
  return { data, meta: { page, pageSize: limit, total } }
}

export const GET = handle(async (request) => {
  const { searchParams } = new URL(request.url)
  const filter: Record<string, unknown> = {}
  const niche = searchParams.get("niche")
  const status = searchParams.get("status")
  const platform = searchParams.get("platform")
  if (niche) filter.niche = niche
  if (status) filter.status = status
  if (platform) filter.platform = platform // exact match on platforms array

  const page = Math.max(Number(searchParams.get("page") ?? "1"), 1)
  const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? "50"), 1), 100)
  const result = await repos.campaigns.list({ page, limit, filter })
  return ok(result.items, { page, pageSize: limit, total: result.total })
})

export const POST = handle(async (request) => {
  const input = await parseBody(request, CampaignCreateSchema)
  const campaign = await repos.campaigns.create(input)
  return ok(campaign, undefined, 201)
})


