/**
 * src/app/api/assignments/route.ts — Assignments collection route.
 *
 * GET    /api/assignments   list (filters: status, campaignId, creatorId)
 * POST   /api/assignments   create
 * Envelope: { ok, data, meta } | { ok:false, error }
 */

import { handle, ok, parseBody } from "@/lib/http"
import { repos } from "@/lib/repo"
import { AssignmentCreateSchema, type Assignment } from "@/lib/schemas"

function paginate<T>(items: T[], page: number, limit: number) {
  const total = items.length
  const data = items.slice((page - 1) * limit, page * limit)
  return { data, meta: { page, pageSize: limit, total } }
}

export const GET = handle(async (request) => {
  const { searchParams } = new URL(request.url)
  const filter: Record<string, unknown> = {}
  const status = searchParams.get("status")
  const campaignId = searchParams.get("campaignId")
  const creatorId = searchParams.get("creatorId")
  if (status) filter.status = status
  if (campaignId) filter.campaignId = campaignId
  if (creatorId) filter.creatorId = creatorId

  const page = Math.max(Number(searchParams.get("page") ?? "1"), 1)
  const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? "50"), 1), 100)
  const result = await repos.assignments.list({ page, limit, filter })
  return ok(result.items, { page, pageSize: limit, total: result.total })
})

export const POST = handle(async (request) => {
  const input = await parseBody(request, AssignmentCreateSchema)
  const assignment = await repos.assignments.create(input)
  return ok(assignment, undefined, 201)
})


