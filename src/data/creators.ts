/**
 * src/data/creators.ts — Temporary in-memory data layer (MVP).
 *
 * Rule #7 (INDIAN REALISM): all seed values are authentically Indian and
 * synthetic. See src/data/seeds.ts for curated pools and BRAND_BLOCKLIST.
 *
 * TODO(Aaradhy): replace with Supabase repo queries once Phase 2 lands.
 * This is the only file that owns the mock dataset; everything above reads
 * through src/repo/creators.ts so the swap is a single-file change.
 */

import type { CreatorProfile, CreatorProfileCreateInput, Project } from "@/lib/schemas"
import {
  assertNotBlocked,
  INDIAN_BIO_FRAGMENTS,
  INDIAN_CATEGORIES,
  INDIAN_CITIES,
  SYNTHETIC_CREATOR_DISPLAY_NAMES,
  SYNTHETIC_CREATOR_HANDLES,
} from "@/data/seeds"

const uid = (): string => crypto.randomUUID()

// Sanity check all seed names/handles against the blocklist at load time.
for (const h of SYNTHETIC_CREATOR_HANDLES) assertNotBlocked(h)
for (const n of SYNTHETIC_CREATOR_DISPLAY_NAMES) assertNotBlocked(n)

let creators: CreatorProfile[] = [
  {
    id: "11111111-1111-1111-1111-111111111101",
    userId: "00000000-0000-0000-0000-000000000001",
    handle: SYNTHETIC_CREATOR_HANDLES[0],
    displayName: SYNTHETIC_CREATOR_DISPLAY_NAMES[0],
    bio: INDIAN_BIO_FRAGMENTS[0],
    avatarUrl: null,
    rateUsd: 1200,
    currency: "INR",
    categories: ["editing", "reels", "wedding"],
    location: "Mumbai, Maharashtra",
    isAvailable: true,
    createdAt: new Date("2025-01-10T09:00:00Z").toISOString(),
    updatedAt: new Date("2025-01-10T09:00:00Z").toISOString(),
  },
  {
    id: "11111111-1111-1111-1111-111111111102",
    userId: "00000000-0000-0000-0000-000000000002",
    handle: SYNTHETIC_CREATOR_HANDLES[1],
    displayName: SYNTHETIC_CREATOR_DISPLAY_NAMES[1],
    bio: INDIAN_BIO_FRAGMENTS[1],
    avatarUrl: null,
    rateUsd: 950,
    currency: "INR",
    categories: ["street-photography", "events", "commercial"],
    location: "Delhi, Delhi",
    isAvailable: true,
    createdAt: new Date("2025-02-15T10:30:00Z").toISOString(),
    updatedAt: new Date("2025-02-15T10:30:00Z").toISOString(),
  },
  {
    id: "11111111-1111-1111-1111-111111111103",
    userId: "00000000-0000-0000-0000-000000000003",
    handle: SYNTHETIC_CREATOR_HANDLES[2],
    displayName: SYNTHETIC_CREATOR_DISPLAY_NAMES[2],
    bio: INDIAN_BIO_FRAGMENTS[2],
    avatarUrl: null,
    rateUsd: null,
    currency: "INR",
    categories: ["regional-content", "fashion"],
    location: "Bengaluru, Karnataka",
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
    assertNotBlocked(input.handle)
    assertNotBlocked(input.displayName)
    const now = new Date().toISOString()
    const creator: CreatorProfile = {
      id: uid(),
      userId,
      handle: input.handle,
      displayName: input.displayName,
      bio: input.bio ?? null,
      avatarUrl: null,
      rateUsd: input.rateUsd ?? null,
      currency: input.currency ?? "INR",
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