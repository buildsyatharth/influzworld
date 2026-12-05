/**
 * src/app/api/analytics/logins/route.ts — Login analytics (read-only).
 *
 * GET /api/analytics/logins   list login events (filters: userId, method, role)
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
  const filter: Record<string, unknown> = {}
  const userId = searchParams.get("userId")
  const method = searchParams.get("method")
  const role = searchParams.get("role")
  if (userId) filter.userId = userId
  if (method) filter.method = method
  if (role) filter.role = role

  const page = Math.max(Number(searchParams.get("page") ?? "1"), 1)
  const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? "50"), 1), 100)
  const result = await repos.loginEvents.list({ page, limit, filter })
  return ok(result.items, { page, pageSize: limit, total: result.total })
})


