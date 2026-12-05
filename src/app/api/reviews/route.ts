/**
 * src/app/api/reviews/route.ts — Review comments collection route.
 *
 * GET    /api/reviews   list (filter: assignmentId)
 * POST   /api/reviews   create
 * Envelope: { ok, data, meta } | { ok:false, error }
 */

import { handle, ok, parseBody } from "@/lib/http"
import { repos } from "@/lib/repo"
import { ReviewCommentCreateSchema, type ReviewComment } from "@/lib/schemas"

function paginate<T>(items: T[], page: number, limit: number) {
  const total = items.length
  const data = items.slice((page - 1) * limit, page * limit)
  return { data, meta: { page, pageSize: limit, total } }
}

export const GET = handle(async (request) => {
  const { searchParams } = new URL(request.url)
  const filter: Record<string, unknown> = {}
  const assignmentId = searchParams.get("assignmentId")
  if (assignmentId) filter.assignmentId = assignmentId

  const page = Math.max(Number(searchParams.get("page") ?? "1"), 1)
  const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? "50"), 1), 100)
  const result = await repos.reviews.list({ page, limit, filter })
  return ok(result.items, { page, pageSize: limit, total: result.total })
})

export const POST = handle(async (request) => {
  const input = await parseBody(request, ReviewCommentCreateSchema)
  const review = await repos.reviews.create(input)
  return ok(review, undefined, 201)
})


