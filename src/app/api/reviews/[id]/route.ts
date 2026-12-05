/**
 * src/app/api/reviews/[id]/route.ts — Review item route.
 *
 * GET    /api/reviews/:id
 * PATCH  /api/reviews/:id
 * DELETE /api/reviews/:id
 */

import { handle, ok, parseBody, HttpError } from "@/lib/http"
import { repos } from "@/lib/repo"
import {
  ReviewCommentUpdateSchema,
  type ReviewComment,
} from "@/lib/schemas"

async function getReview(id: string): Promise<ReviewComment> {
  const review = await repos.reviews.get(id)
  if (!review) throw new HttpError(404, "NOT_FOUND", "Review not found")
  return review
}

export const GET = handle(async (_request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  return ok(await getReview(params.id))
})

export const PATCH = handle(async (request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  const input = await parseBody(request, ReviewCommentUpdateSchema)
  const review = await repos.reviews.update(params.id, input)
  if (!review) throw new HttpError(404, "NOT_FOUND", "Review not found")
  return ok(review)
})

export const DELETE = handle(async (_request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  const removed = await repos.reviews.remove(params.id)
  if (!removed) throw new HttpError(404, "NOT_FOUND", "Review not found")
  return ok({ removed: true })
})

