/**
 * src/data/creators.ts — Temporary in-memory data layer (MVP).
 *
 * No mock data yet — schemas are defined in src/lib/schemas.ts.
 * Data population happens in Phase 2 (Supabase) via scripts/seed.ts.
 * This file owns the in-memory store; everything above reads through
 * src/repo/creators.ts so the Supabase swap is a single-file change.
 */

import type {
  CreatorProfile,
  CreatorProfileCreateInput,
  Campaign,
} from "@/lib/schemas"

const uid = (): string => `crt_${crypto.randomUUID()}`

let creators: CreatorProfile[] = []
let campaigns: Campaign[] = []

export const data = {
  listCreators(): CreatorProfile[] {
    return [...creators]
  },
  getCreator(id: string): CreatorProfile | undefined {
    return creators.find((c) => c.id === id)
  },
  createCreator(input: CreatorProfileCreateInput, userId: string): CreatorProfile {
    const now = new Date().toISOString()
    const creator: CreatorProfile = {
      id: uid(),
      userId,
      handle: input.handle,
      niches: input.niches,
      skills: input.skills,
      city: input.city,
      state: input.state,
      languages: input.languages,
      platforms: input.platforms,
      priceBandInr: input.priceBandInr,
      ratingAvg: 0,
      ratingCount: 0,
      completedProjects: 0,
      availability: "available",
      bio: input.bio ?? null,
      portfolio: input.portfolio ?? [],
      verified: false,
      joinedAt: now,
    }
    creators.push(creator)
    return creator
  },
  listCampaigns(): Campaign[] {
    return [...campaigns]
  },
}