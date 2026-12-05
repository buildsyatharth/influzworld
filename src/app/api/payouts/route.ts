/**
 * src/app/api/payouts/route.ts — Payout records collection route.
 *
 * GET    /api/payouts   list (filters: assignmentId, status)
 * POST   /api/payouts   create (computes 60/20/20 split from campaign budget)
 * Envelope: { ok, data, meta } | { ok:false, error }
 */

import { z } from "zod"
import { handle, ok, parseBody, HttpError } from "@/lib/http"
import { repos } from "@/lib/repo"
import { splitPayout } from "@/lib/payout"
import { PayoutRecordSchema, type PayoutRecord } from "@/lib/schemas"

const PayoutCreateSchema = z.object({
  assignmentId: z.string().min(1),
})

function paginate<T>(items: T[], page: number, limit: number) {
  const total = items.length
  const data = items.slice((page - 1) * limit, page * limit)
  return { data, meta: { page, pageSize: limit, total } }
}

async function getPayoutAssignment(id: string) {
  const assignment = await repos.assignments.get(id)
  if (!assignment) throw new HttpError(404, "NOT_FOUND", "Assignment not found")
  const campaign = await repos.campaigns.get(assignment.campaignId)
  if (!campaign) throw new HttpError(404, "NOT_FOUND", "Campaign not found")
  return { assignment, campaign }
}

export const GET = handle(async (request) => {
  const { searchParams } = new URL(request.url)
  const filter: Record<string, unknown> = {}
  const assignmentId = searchParams.get("assignmentId")
  const status = searchParams.get("status")
  if (assignmentId) filter.assignmentId = assignmentId
  if (status) filter.status = status

  const page = Math.max(Number(searchParams.get("page") ?? "1"), 1)
  const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? "50"), 1), 100)
  const result = await repos.payouts.list({ page, limit, filter })
  return ok(result.items, { page, pageSize: limit, total: result.total })
})

export const POST = handle(async (request) => {
  const { assignmentId } = await parseBody(request, PayoutCreateSchema)
  const { assignment, campaign } = await getPayoutAssignment(assignmentId)

  // One payout per assignment.
  const existing = (await repos.payouts.list({ page: 1, limit: 10000, filter: { assignmentId } })).items
  if (existing.length > 0) {
    throw new HttpError(409, "DUPLICATE", "Payout already exists for this assignment")
  }

  const split = splitPayout(campaign.budgetInr)
  const payout = await repos.payouts.create({
    assignmentId,
    creatorInr: split.creatorInr,
    editorInr: split.editorInr,
    platformInr: split.platformInr,
    status: assignment.status === "paid" ? "released" : "pending",
  } as unknown as Record<string, unknown>)
  return ok(payout, undefined, 201)
})


