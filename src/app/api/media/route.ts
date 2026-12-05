/**
 * src/app/api/media/route.ts — Media assets collection route.
 *
 * GET    /api/media   list (filters: assignmentId, kind)
 * POST   /api/media   create
 * Envelope: { ok, data, meta } | { ok:false, error }
 */

import { handle, ok, parseBody } from "@/lib/http"
import { repos } from "@/lib/repo"
import { MediaAssetCreateSchema, type MediaAsset } from "@/lib/schemas"

function paginate<T>(items: T[], page: number, limit: number) {
  const total = items.length
  const data = items.slice((page - 1) * limit, page * limit)
  return { data, meta: { page, pageSize: limit, total } }
}

export const GET = handle(async (request) => {
  const { searchParams } = new URL(request.url)
  const filter: Record<string, unknown> = {}
  const assignmentId = searchParams.get("assignmentId")
  const kind = searchParams.get("kind")
  if (assignmentId) filter.assignmentId = assignmentId
  if (kind) filter.kind = kind

  const page = Math.max(Number(searchParams.get("page") ?? "1"), 1)
  const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? "50"), 1), 100)
  const result = await repos.media.list({ page, limit, filter })
  return ok(result.items, { page, pageSize: limit, total: result.total })
})

export const POST = handle(async (request) => {
  const input = await parseBody(request, MediaAssetCreateSchema)
  const media = await repos.media.create(input)
  return ok(media, undefined, 201)
})


