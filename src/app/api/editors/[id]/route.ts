/**
 * src/app/api/editors/[id]/route.ts — Editor item route.
 *
 * GET    /api/editors/:id
 * PATCH  /api/editors/:id
 * DELETE /api/editors/:id
 */

import { handle, ok, parseBody, HttpError } from "@/lib/http"
import { repos } from "@/lib/repo"
import {
  EditorProfileUpdateSchema,
  type EditorProfile,
} from "@/lib/schemas"

async function getEditor(id: string): Promise<EditorProfile> {
  const editor = await repos.editors.get(id)
  if (!editor) throw new HttpError(404, "NOT_FOUND", "Editor not found")
  return editor
}

export const GET = handle(async (_request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  return ok(await getEditor(params.id))
})

export const PATCH = handle(async (request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  const input = await parseBody(request, EditorProfileUpdateSchema)
  const editor = await repos.editors.update(params.id, input)
  if (!editor) throw new HttpError(404, "NOT_FOUND", "Editor not found")
  return ok(editor)
})

export const DELETE = handle(async (_request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  const removed = await repos.editors.remove(params.id)
  if (!removed) throw new HttpError(404, "NOT_FOUND", "Editor not found")
  return ok({ removed: true })
})

