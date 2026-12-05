/**
 * src/app/api/creators/[id]/route.ts — Creator item route.
 *
 * GET    /api/creators/:id
 * PATCH  /api/creators/:id
 * DELETE /api/creators/:id
 */

import { handle, ok, parseBody, HttpError } from "@/lib/http"
import { repos } from "@/lib/repo"
import {
  CreatorProfileSchema,
  CreatorProfileUpdateSchema,
  type CreatorProfile,
} from "@/lib/schemas"

async function getCreator(id: string): Promise<CreatorProfile> {
  const creator = await repos.creators.get(id)
  if (!creator) throw new HttpError(404, "NOT_FOUND", "Creator not found")
  return creator
}

export const GET = handle(async (_request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  return ok(await getCreator(params.id))
})

export const PATCH = handle(async (request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  const input = await parseBody(request, CreatorProfileUpdateSchema)
  const creator = await repos.creators.update(params.id, input)
  if (!creator) throw new HttpError(404, "NOT_FOUND", "Creator not found")
  return ok(creator)
})

export const DELETE = handle(async (_request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  const removed = await repos.creators.remove(params.id)
  if (!removed) throw new HttpError(404, "NOT_FOUND", "Creator not found")
  return ok({ removed: true })
})

