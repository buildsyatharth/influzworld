/**
 * src/app/api/analytics/metrics/route.ts — Daily metrics analytics (read-only).
 *
 * GET /api/analytics/metrics   list metrics-daily rows
 * Envelope: { ok, data, meta } | { ok:false, error }
 */

import { handle, ok } from "@/lib/http"
import { repos } from "@/lib/repo"

function paginate<T>(items: T[], page: number, limit: number) {
  const total = items.length
  const data = items.slice((page - 1) * limit, page * limit)
  return { data, meta: { page, pageSize: limit, total } }
}

export const GET = handle(async (request) => {
  const { searchParams } = new URL(request.url)
  const page = Math.max(Number(searchParams.get("page") ?? "1"), 1)
  const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? "50"), 1), 100)
  const result = await repos.metrics.list({ page, limit })
  return ok(result.items, { page, pageSize: limit, total: result.total })
})


