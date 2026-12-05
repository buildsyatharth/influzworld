/**
 * src/app/api/assignments/[id]/route.ts — Assignment item route.
 *
 * GET    /api/assignments/:id
 * PATCH  /api/assignments/:id  (status state machine)
 * DELETE /api/assignments/:id
 *
 * Status machine (forward only):
 *   invited -> accepted -> in_edit -> in_review -> approved -> paid
 * Any other jump returns 409.
 */

import { handle, ok, parseBody, HttpError } from "@/lib/http"
import { repos } from "@/lib/repo"
import {
  AssignmentSchema,
  AssignmentUpdateSchema,
  type AssignmentStatus,
  type Assignment,
} from "@/lib/schemas"

const TRANSITIONS: Record<AssignmentStatus, AssignmentStatus[]> = {
  invited: ["accepted"],
  accepted: ["in_edit"],
  in_edit: ["in_review"],
  in_review: ["approved"],
  approved: ["paid"],
  paid: [],
}

async function getAssignment(id: string): Promise<Assignment> {
  const assignment = await repos.assignments.get(id)
  if (!assignment) throw new HttpError(404, "NOT_FOUND", "Assignment not found")
  return assignment
}

function validateTransition(current: AssignmentStatus, next: AssignmentStatus): void {
  if (current === next) return // no-op is fine
  const allowed = TRANSITIONS[current] ?? []
  if (!allowed.includes(next)) {
    throw new HttpError(
      409,
      "INVALID_TRANSITION",
      `Cannot transition assignment from "${current}" to "${next}"`
    )
  }
}

export const GET = handle(async (_request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  return ok(await getAssignment(params.id))
})

export const PATCH = handle(async (request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  const input = await parseBody(request, AssignmentUpdateSchema)

  const existing = await repos.assignments.get(params.id)
  if (!existing) throw new HttpError(404, "NOT_FOUND", "Assignment not found")

  if (input.status !== undefined && input.status !== existing.status) {
    validateTransition(existing.status, input.status)
  }

  const assignment = await repos.assignments.update(params.id, input)
  return ok(assignment)
})

export const DELETE = handle(async (_request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  const removed = await repos.assignments.remove(params.id)
  if (!removed) throw new HttpError(404, "NOT_FOUND", "Assignment not found")
  return ok({ removed: true })
})

