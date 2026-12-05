/**
 * src/app/api/media/[id]/route.ts — Media item route.
 *
 * GET    /api/media/:id
 * PATCH  /api/media/:id
 * DELETE /api/media/:id
 */

import { handle, ok, parseBody, HttpError } from "@/lib/http"
import { repos } from "@/lib/repo"
import {
  MediaAssetUpdateSchema,
  type MediaAsset,
} from "@/lib/schemas"

async function getMedia(id: string): Promise<MediaAsset> {
  const media = await repos.media.get(id)
  if (!media) throw new HttpError(404, "NOT_FOUND", "Media asset not found")
  return media
}

export const GET = handle(async (_request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  return ok(await getMedia(params.id))
})

export const PATCH = handle(async (request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  const input = await parseBody(request, MediaAssetUpdateSchema)
  const media = await repos.media.update(params.id, input)
  if (!media) throw new HttpError(404, "NOT_FOUND", "Media asset not found")
  return ok(media)
})

export const DELETE = handle(async (_request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  const removed = await repos.media.remove(params.id)
  if (!removed) throw new HttpError(404, "NOT_FOUND", "Media asset not found")
  return ok({ removed: true })
})

