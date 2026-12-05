/**
 * src/lib/http.ts — HTTP response helpers + route handler error wrapper.
 *
 * Every route handler returns the standard envelope:
 *   { ok: true, data, meta? }   |   { ok: false, error: { code, message, fields? } }
 *
 * `handle()` wraps a route handler so that:
 *   - z.ZodError        -> 400 VALIDATION with field-level errors
 *   - HttpError         -> its own status / code / message / fields
 *   - anything else     -> 500 INTERNAL
 */

import { NextResponse } from "next/server"
import { z } from "zod"

export interface ApiEnvelope<T> {
  ok: true
  data: T
  meta?: { page?: number; pageSize?: number; total?: number }
}

export interface ApiErrorBody {
  ok: false
  error: {
    code: string
    message: string
    fields?: Record<string, string[]>
  }
}

export type ApiResponse<T> = ApiEnvelope<T> | ApiErrorBody

/** Thrown by route handlers/repo to signal a controlled HTTP error. */
export class HttpError extends Error {
  readonly status: number
  readonly code: string
  readonly fields?: Record<string, string[]>

  constructor(
    status: number,
    code: string,
    message: string,
    fields?: Record<string, string[]>
  ) {
    super(message)
    this.name = "HttpError"
    this.status = status
    this.code = code
    this.fields = fields
  }
}

/** Success envelope (default 200). */
export function ok<T>(
  data: T,
  meta?: ApiEnvelope<T>["meta"],
  status = 200
): NextResponse {
  return NextResponse.json({ ok: true, data, meta } as ApiEnvelope<T>, { status })
}

/** Error envelope. */
export function fail(
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string[]>
): NextResponse {
  return NextResponse.json(
    { ok: false, error: { code, message, fields } },
    { status }
  )
}

/**
 * Wrap a route handler. The inner handler receives `(request, context)`
 * where `context.params` may be a Promise (Next.js 15) or plain object.
 * The handler returns a NextResponse directly (using ok() / fail()) or
 * throws (ZodError / HttpError / unexpected).
 */
export interface RouteContext {
  params?: unknown
}

export function handle(
  handler: (request: Request, context?: RouteContext) => Promise<NextResponse>
): (request: Request, context?: RouteContext) => Promise<NextResponse> {
  return async (
    request: Request,
    context?: RouteContext
  ): Promise<NextResponse> => {
    try {
      return await handler(request, context)
    } catch (err) {
      if (err instanceof z.ZodError) {
        const fields: Record<string, string[]> = {}
        for (const issue of err.issues) {
          const path = issue.path.join(".")
          fields[path] = [...(fields[path] ?? []), issue.message]
        }
        return fail(400, "VALIDATION", "Invalid input", fields)
      }
      if (err instanceof HttpError) {
        return fail(err.status, err.code, err.message, err.fields)
      }
      return fail(500, "INTERNAL", "Unexpected server error")
    }
  }
}

/** Parse + validate a JSON request body against a Zod schema. Throws ZodError on failure. */
export async function parseBody<T>(
  request: Request,
  schema: z.ZodSchema<T>
): Promise<T> {
  const body = await request.json()
  return schema.parse(body)
}

