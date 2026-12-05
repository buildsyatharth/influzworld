/**
 * src/app/api/brands/[id]/route.ts — Brand item route.
 *
 * GET    /api/brands/:id
 * PATCH  /api/brands/:id
 * DELETE /api/brands/:id
 */

import { handle, ok, parseBody, HttpError } from "@/lib/http"
import { repos } from "@/lib/repo"
import {
  BrandProfileUpdateSchema,
  type BrandProfile,
} from "@/lib/schemas"

async function getBrand(id: string): Promise<BrandProfile> {
  const brand = await repos.brands.get(id)
  if (!brand) throw new HttpError(404, "NOT_FOUND", "Brand not found")
  return brand
}

export const GET = handle(async (_request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  return ok(await getBrand(params.id))
})

export const PATCH = handle(async (request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  const input = await parseBody(request, BrandProfileUpdateSchema)
  const brand = await repos.brands.update(params.id, input)
  if (!brand) throw new HttpError(404, "NOT_FOUND", "Brand not found")
  return ok(brand)
})

export const DELETE = handle(async (_request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  const removed = await repos.brands.remove(params.id)
  if (!removed) throw new HttpError(404, "NOT_FOUND", "Brand not found")
  return ok({ removed: true })
})

