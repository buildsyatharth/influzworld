/**
 * src/lib/repo/index.ts — Repository factory chosen by DATA_MODE.
 *
 *   DATA_MODE=json (default) -> JsonRepo backed by src/data/demo/*.json
 *   DATA_MODE=supabase       -> throws "not implemented yet" (Phase 2)
 */

import { z } from "zod"
import { JsonRepo } from "./jsonRepo"
import type { Repo } from "./types"
import * as schemas from "@/lib/schemas"

const DATA_MODE = (process.env.DATA_MODE ?? "json") as "json" | "supabase"

function jsonRepo<T>(
  fileName: string,
  schema: z.ZodSchema<T>,
  idField: string = "id"
): Repo<T> {
  return new JsonRepo(fileName, schema, idField)
}

/** All repositories. In supabase mode every accessor throws until Phase 2. */
export const repos = {
  users: jsonRepo("users.json", schemas.UserSchema),
  creators: jsonRepo("creators.json", schemas.CreatorProfileSchema),
  editors: jsonRepo("editors.json", schemas.EditorProfileSchema),
  brands: jsonRepo("brands.json", schemas.BrandProfileSchema),
  campaigns: jsonRepo("campaigns.json", schemas.CampaignSchema),
  assignments: jsonRepo("assignments.json", schemas.AssignmentSchema),
  reviews: jsonRepo("reviews.json", schemas.ReviewCommentSchema),
  media: jsonRepo("media_assets.json", schemas.MediaAssetSchema),
  payouts: jsonRepo("payouts.json", schemas.PayoutRecordSchema),
  notifications: jsonRepo("notifications.json", schemas.NotificationSchema),
  loginEvents: jsonRepo("login_events.json", schemas.LoginEventSchema),
  metrics: jsonRepo("metrics-daily.json", schemas.MetricsDailySchema),
  showcase: jsonRepo("showcase.json", schemas.ShowcaseSchema),
} as const

export type RepoName = keyof typeof repos

/** Resolve a repo by name. Throws in supabase mode (not implemented yet). */
export function getRepo(name: RepoName): Repo<unknown> {
  if (DATA_MODE === "supabase") {
    throw new Error("supabase repo not implemented yet (Phase 2)")
  }
  return repos[name]
}

export { DATA_MODE }

