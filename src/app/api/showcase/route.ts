/**
 * src/app/api/showcase/route.ts — Showcase data (read-only).
 *
 * GET /api/showcase   returns partnerBrands, featuredProjects, spotlightCreators
 * Envelope: { ok, data, meta } | { ok:false, error }
 */

import { handle, ok } from "@/lib/http"
import { repos } from "@/lib/repo"

export const GET = handle(async () => {
  const showcase = await repos.showcase.list({ page: 1, limit: 1 })
  // showcase.json holds a single document with the three arrays.
  return ok(showcase.items[0] ?? { partnerBrands: [], featuredProjects: [], spotlightCreators: [] })
})

