/**
 * src/lib/api.test.ts — Smoke tests for the API route handlers.
 *
 * Verifies the envelope shape, field-level validation errors, and the
 * assignment status state machine.
 */

import { describe, it, expect } from "vitest"

import { GET as campaignsList } from "@/app/api/campaigns/route"
import { POST as campaignsCreate } from "@/app/api/campaigns/route"
import { GET as campaignGet } from "@/app/api/campaigns/[id]/route"
import { GET as assignmentsList } from "@/app/api/assignments/route"
import { PATCH as assignmentPatch } from "@/app/api/assignments/[id]/route"
import { GET as creatorsList } from "@/app/api/creators/route"
import { GET as showcaseGet } from "@/app/api/showcase/route"

function req(url: string, init: RequestInit = {}): Request {
  return new Request(`http://localhost${url}`, init)
}

async function json(res: Response): Promise<unknown> {
  return res.json()
}

describe("API routes", () => {
  it("campaigns list returns envelope with data + meta", async () => {
    const res = await campaignsList(req("/api/campaigns?page=1&limit=5"))
    const body = (await json(res)) as { ok: boolean; data: unknown[]; meta: { total: number } }
    expect(res.status).toBe(200)
    expect(body.ok).toBe(true)
    expect(Array.isArray(body.data)).toBe(true)
    expect(body.meta.total).toBeGreaterThan(0)
  })

  it("campaigns GET by id returns the campaign", async () => {
    const list = await campaignsList(req("/api/campaigns?limit=1"))
    const listBody = (await json(list)) as { data: { id: string }[] }
    const id = listBody.data[0].id
    const res = await campaignGet(req(`/api/campaigns/${id}`), { params: Promise.resolve({ id }) })
    const body = (await json(res)) as { ok: boolean; data: { id: string } }
    expect(res.status).toBe(200)
    expect(body.ok).toBe(true)
    expect(body.data.id).toBe(id)
  })

  it("campaigns POST invalid body returns 400 field errors", async () => {
    const res = await campaignsCreate(req("/api/campaigns", { method: "POST", body: JSON.stringify({ title: "x" }) }))
    const body = (await json(res)) as { ok: boolean; error: { code: string; fields: Record<string, string[]> } }
    expect(res.status).toBe(400)
    expect(body.ok).toBe(false)
    expect(body.error.code).toBe("VALIDATION")
    expect(Object.keys(body.error.fields ?? {}).length).toBeGreaterThan(0)
  })

  it("creators list supports filters", async () => {
    const res = await creatorsList(req("/api/creators?niche=reels&page=1&limit=10"))
    const body = (await json(res)) as { ok: boolean; data: unknown[] }
    expect(res.status).toBe(200)
    expect(body.ok).toBe(true)
  })

  it("assignments status machine rejects invalid jumps with 409", async () => {
    const list = await assignmentsList(req("/api/assignments?status=invited&limit=1"))
    const listBody = (await json(list)) as { data: { id: string; status: string }[] }
    expect(listBody.data.length).toBeGreaterThan(0)
    const { id } = listBody.data[0]
    // invited -> approved is an invalid jump
    const res = await assignmentPatch(
      req("/api/assignments/x", {
        method: "PATCH",
        body: JSON.stringify({ status: "approved" }),
      }),
      { params: Promise.resolve({ id }) }
    )
    const body = (await json(res)) as { ok: boolean; error: { code: string } }
    expect(res.status).toBe(409)
    expect(body.ok).toBe(false)
    expect(body.error.code).toBe("INVALID_TRANSITION")
  })

  it("showcase returns three arrays", async () => {
    const res = await showcaseGet(req("/api/showcase"))
    const body = (await json(res)) as { ok: boolean; data: { partnerBrands: unknown[]; featuredProjects: unknown[]; spotlightCreators: unknown[] } }
    expect(res.status).toBe(200)
    expect(body.ok).toBe(true)
    expect(Array.isArray(body.data.partnerBrands)).toBe(true)
    expect(Array.isArray(body.data.featuredProjects)).toBe(true)
    expect(Array.isArray(body.data.spotlightCreators)).toBe(true)
  })
})
