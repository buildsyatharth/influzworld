/**
 * src/app/api/notifications/route.ts — Notifications collection route.
 *
 * GET    /api/notifications   list (filters: userId, read)
 * PATCH  /api/notifications/:id  (e.g. mark read: { read: true })
 * DELETE /api/notifications/:id
 * Envelope: { ok, data, meta } | { ok:false, error }
 */

import { handle, ok, parseBody, HttpError } from "@/lib/http"
import { repos } from "@/lib/repo"
import {
  NotificationUpdateSchema,
  type Notification,
} from "@/lib/schemas"

function paginate<T>(items: T[], page: number, limit: number) {
  const total = items.length
  const data = items.slice((page - 1) * limit, page * limit)
  return { data, meta: { page, pageSize: limit, total } }
}

export const GET = handle(async (request) => {
  const { searchParams } = new URL(request.url)
  const filter: Record<string, unknown> = {}
  const userId = searchParams.get("userId")
  const read = searchParams.get("read")
  if (userId) filter.userId = userId
  if (read !== undefined) filter.read = read === "true"

  const page = Math.max(Number(searchParams.get("page") ?? "1"), 1)
  const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? "50"), 1), 100)
  const result = await repos.notifications.list({ page, limit, filter })
  return ok(result.items, { page, pageSize: limit, total: result.total })
})

export const PATCH = handle(async (request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  const input = await parseBody(request, NotificationUpdateSchema)
  const notification = await repos.notifications.update(params.id, input)
  if (!notification) throw new HttpError(404, "NOT_FOUND", "Notification not found")
  return ok(notification)
})

export const DELETE = handle(async (_request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  const removed = await repos.notifications.remove(params.id)
  if (!removed) throw new HttpError(404, "NOT_FOUND", "Notification not found")
  return ok({ removed: true })
})


