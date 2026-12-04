/**
 * src/app/api/creators/route.ts — Route handlers for creators.
 *
 * Layer rule: UI -> hooks -> services -> apiClient -> route handlers -> repo -> data.
 * This is the server boundary; it validates input with Zod schemas from
 * @/lib/schemas and returns the standard envelope { ok, data, meta }
 * or { ok:false, error:{code,message,fields} }.
 */

import { NextResponse } from "next/server"

import { creatorsRepo } from "@/repo/creators"
import {
  CreatorListQuerySchema,
  CreatorProfileCreateSchema,
  CreatorProfileSchema,
  type CreatorListQuery,
  type CreatorProfile,
} from "@/lib/schemas"

const maxPageSize = 100

function errorResponse(
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string[]>
) {
  return NextResponse.json(
    { ok: false, error: { code, message, fields } },
    { status }
  )
}

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url)
  const raw = Object.fromEntries(searchParams.entries())

  const parsed = CreatorListQuerySchema.safeParse(raw)
  if (!parsed.success) {
    const fields: Record<string, string[]> = {}
    for (const issue of parsed.error.issues) {
      const path = issue.path.join(".")
      fields[path] = [...(fields[path] ?? []), issue.message]
    }
    return errorResponse(400, "validation_failed", "Invalid query parameters", fields)
  }

  const query: CreatorListQuery = parsed.data
  let items = creatorsRepo.listCreators()

  if (query.category) {
    items = items.filter((c) => c.niches.includes(query.category!))
  }
  if (query.minRateUsd !== undefined) {
    items = items.filter((c) => c.priceBandInr.min >= query.minRateUsd!)
  }
  if (query.availableOnly) {
    items = items.filter((c) => c.availability === "available")
  }

  const total = items.length
  const page = query.page
  const pageSize = Math.min(query.pageSize, maxPageSize)
  const pageData = items.slice((page - 1) * pageSize, page * pageSize)

  const envelope: { ok: true; data: CreatorProfile[]; meta: { page: number; pageSize: number; total: number } } = {
    ok: true,
    data: pageData,
    meta: { page, pageSize, total },
  }
  return NextResponse.json(envelope)
}

export async function POST(request: Request): Promise<NextResponse> {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return errorResponse(400, "invalid_json", "Request body must be valid JSON")
  }

  const parsed = CreatorProfileCreateSchema.safeParse(body)
  if (!parsed.success) {
    const fields: Record<string, string[]> = {}
    for (const issue of parsed.error.issues) {
      const path = issue.path.join(".")
      fields[path] = [...(fields[path] ?? []), issue.message]
    }
    return errorResponse(400, "validation_failed", "Invalid creator profile", fields)
  }

  // TODO(Yatharth): resolve userId from session/auth instead of hardcoding
  const userId = "00000000-0000-0000-0000-000000000000"
  const creator = creatorsRepo.createCreator(parsed.data, userId)

  const envelope: { ok: true; data: CreatorProfile; meta: { page: number; pageSize: number; total: number } } = {
    ok: true,
    data: creator,
    meta: { page: 1, pageSize: 1, total: 1 },
  }
  return NextResponse.json(envelope, { status: 201 })
}

