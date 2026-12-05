/**
 * src/app/api/payouts/[id]/route.ts — Payout item route.
 *
 * GET    /api/payouts/:id
 * PATCH  /api/payouts/:id
 * DELETE /api/payouts/:id
 */

import { handle, ok, parseBody, HttpError } from "@/lib/http"
import { repos } from "@/lib/repo"
import {
  PayoutRecordUpdateSchema,
  type PayoutRecord,
} from "@/lib/schemas"

async function getPayout(id: string): Promise<PayoutRecord> {
  const payout = await repos.payouts.get(id)
  if (!payout) throw new HttpError(404, "NOT_FOUND", "Payout not found")
  return payout
}

export const GET = handle(async (_request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  return ok(await getPayout(params.id))
})

export const PATCH = handle(async (request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  const input = await parseBody(request, PayoutRecordUpdateSchema)
  const payout = await repos.payouts.update(params.id, input)
  if (!payout) throw new HttpError(404, "NOT_FOUND", "Payout not found")
  return ok(payout)
})

export const DELETE = handle(async (_request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  const removed = await repos.payouts.remove(params.id)
  if (!removed) throw new HttpError(404, "NOT_FOUND", "Payout not found")
  return ok({ removed: true })
})

