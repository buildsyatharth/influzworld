/**
 * src/data/creators.ts — Temporary in-memory data layer (MVP).
 *
 * TODO(Aaradhy): replace with Supabase repo queries once Phase 2 lands.
 * This is the only file that owns the mock dataset; everything above reads
 * through src/repo/creators.ts so the swap is a single-file change.
 */

import type { CreatorProfile, CreatorProfileCreateInput, Project } from "@/lib/schemas"

const uid = (): string => crypto.randomUUID()

let creators: CreatorProfile[] = [
  {
    id: "11111111-1111-1111-1111-111111111101",
    userId: "00000000-0000-0000-0000-000000000001",
    handle: "maya_edits",
    displayName: "Maya Rivera",
    bio: "Editor | cinematic reels for fashion brands",
    avatarUrl: null,
    rateUsd: 120,
    categories: ["editing", "fashion", "reels"],
    location: "New York, NY",
    isAvailable: true,
    createdAt: new Date("2025-01-10T09:00:00Z").toISOString(),
    updatedAt: new Date("2025-01-10T09:00:00Z").toISOString(),
  },
  {
    id: "11111111-1111-1111-1111-111111111102",
    userId: "00000000-0000-0000-0000-000000000002",
    handle: "dev_cinema",
    displayName: "Diego Mendez",
    bio: "Creator | product photography & short-form video",
    avatarUrl: null,
    rateUsd: 95,
    categories: ["photography", "product", "short-form"],
    location: "Austin, TX",
    isAvailable: true,
    createdAt: new Date("2025-02-15T10:30:00Z").toISOString(),
    updatedAt: new Date("2025-02-15T10:30:00Z").toISOString(),
  },
  {
    id: "11111111-1111-1111-1111-111111111103",
    userId: "00000000-0000-0000-0000-000000000003",
    handle: "luxebrand",
    displayName: "Luxe Brand Studio",
    bio: "Brand | premium skincare campaigns",
    avatarUrl: null,
    rateUsd: null,
    categories: [],
    location: "Los Angeles, CA",
    isAvailable: false,
    createdAt: new Date("2025-03-01T08:00:00Z").toISOString(),
    updatedAt: new Date("2025-03-01T08:00:00Z").toISOString(),
  },
]

let projects: Project[] = []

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
      displayName: input.displayName,
      bio: input.bio ?? null,
      avatarUrl: null,
      rateUsd: input.rateUsd ?? null,
      categories: input.categories,
      location: input.location ?? null,
      isAvailable: true,
      createdAt: now,
      updatedAt: now,
    }
    creators.push(creator)
    return creator
  },
  listProjects(): Project[] {
    return [...projects]
  },
}