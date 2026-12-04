/**
 * src/lib/apiClient.ts — Typed fetch wrapper used by the services layer.
 *
 * Every route handler returns { ok, data, meta } or { ok:false, error:{code,message,fields} }.
 * This client throws ApiError on the error envelope so services/hooks stay synchronous in shape.
 */

import type { ApiResponse, ApiErrorBody, OkEnvelope } from "./schemas"

export class ApiError extends Error {
  readonly ok = false
  readonly status: number
  readonly code: string
    readonly fields?: Record<string, string[]>

  constructor(status: number, error: ApiErrorBody["error"]) {
    super(error.message)
    this.name = "ApiError"
    this.status = status
    this.code = error.code
    this.fields = error.fields
  }
}

function baseUrl(): string {
  // In production route handlers are on the same origin; allow override via env.
  return typeof process !== "undefined" && process.env.NEXT_PUBLIC_API_BASE
    ? process.env.NEXT_PUBLIC_API_BASE
    : ""
}

async function jsonBody(res: Response): Promise<unknown> {
  const text = await res.text()
  if (!text) return {}
  try {
    return JSON.parse(text)
  } catch {
    return { raw: text }
  }
}

export async function apiClient<T>(
  input: string,
  init: RequestInit = {}
): Promise<OkEnvelope<T>> {
  const res = await fetch(`${baseUrl()}${input}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init.headers,
    },
  })

  const body = (await jsonBody(res)) as ApiResponse<T> | null

  if (!res.ok || body?.ok === false) {
    const error = (body as ApiErrorBody | null)?.error ?? {
      code: "request_failed",
      message: `HTTP ${res.status}`,
    }
    throw new ApiError(res.status, error)
  }

  return body as OkEnvelope<T>
}

export const http = {
  get: <T>(input: string, init?: RequestInit) =>
    apiClient<T>(input, { ...init, method: "GET" }),
  post: <T>(input: string, body?: unknown, init?: RequestInit) =>
    apiClient<T>(input, { ...init, method: "POST", body: body ? JSON.stringify(body) : undefined }),
  put: <T>(input: string, body?: unknown, init?: RequestInit) =>
    apiClient<T>(input, { ...init, method: "PUT", body: body ? JSON.stringify(body) : undefined }),
  delete: <T>(input: string, init?: RequestInit) =>
    apiClient<T>(input, { ...init, method: "DELETE" }),
}