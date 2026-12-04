/**
 * src/lib/schemas.ts — Single source of truth for runtime validation + types.
 *
 * Rule: domain types are ONLY derived here via `z.infer<typeof Schema>`.
 * Never hand-write a duplicate domain type elsewhere in the codebase.
 */

import { z } from "zod"

// ---------------------------------------------------------------------------
// Base / shared
// ---------------------------------------------------------------------------

export const RoleSchema = z.enum(["creator", "brand", "editor"])
export type Role = z.infer<typeof RoleSchema>

export const PaginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
})
export type Pagination = z.infer<typeof PaginationSchema>

export const ProjectStatusSchema = z.enum([
  "open",
  "matched",
  "in_progress",
  "completed",
  "cancelled",
])
export type ProjectStatus = z.infer<typeof ProjectStatusSchema>

export const ApiMetaSchema = z.object({
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  total: z.number().int().nonnegative(),
})
export type ApiMeta = z.infer<typeof ApiMetaSchema>

// ---------------------------------------------------------------------------
// Profiles
// ---------------------------------------------------------------------------

export const CreatorProfileSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  handle: z.string().min(2).max(32),
  displayName: z.string().min(1).max(64),
  bio: z.string().max(500).optional().nullable(),
  avatarUrl: z.string().url().optional().nullable(),
  // Rule #7 (INDIAN REALISM): monetary values are INR. rateUsd stores the
  // numeric amount; currency defaults to "INR". Display via src/lib/format.ts.
  rateUsd: z.coerce.number().int().nonnegative().optional().nullable(),
  currency: z.enum(["INR", "USD"]).default("INR"),
  categories: z.array(z.string()).default([]),
  location: z.string().optional().nullable(),
  isAvailable: z.boolean().default(true),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})
export type CreatorProfile = z.infer<typeof CreatorProfileSchema>

export const CreatorProfileCreateSchema = z.object({
  handle: z.string().min(2).max(32),
  displayName: z.string().min(1).max(64),
  bio: z.string().max(500).optional(),
  categories: z.array(z.string()).default([]),
  location: z.string().optional(),
  rateUsd: z.coerce.number().int().nonnegative().optional(),
  currency: z.enum(["INR", "USD"]).optional(),
})
export type CreatorProfileCreateInput = z.infer<
  typeof CreatorProfileCreateSchema
>

export const BrandProfileSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  companyName: z.string().min(1).max(120),
  website: z.string().url().optional().nullable(),
  contactEmail: z.string().email().optional().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})
export type BrandProfile = z.infer<typeof BrandProfileSchema>

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

export const ProjectSchema = z.object({
  id: z.uuid(),
  clientId: z.uuid(),
  creatorId: z.uuid().optional().nullable(),
  title: z.string().min(1).max(120),
  brief: z.string().max(2000),
  budgetUsd: z.coerce.number().int().positive(),
  // Rule #7 (INDIAN REALISM): budgets are INR.
  currency: z.enum(["INR", "USD"]).default("INR"),
  status: ProjectStatusSchema.default("open"),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})
export type Project = z.infer<typeof ProjectSchema>

export const ProjectCreateSchema = z.object({
  title: z.string().min(1).max(120),
  brief: z.string().max(2000),
  budgetUsd: z.coerce.number().int().positive(),
  currency: z.enum(["INR", "USD"]).optional(),
  creatorId: z.uuid().optional().nullable(),
})
export type ProjectCreateInput = z.infer<typeof ProjectCreateSchema>

// ---------------------------------------------------------------------------
// API query params
// ---------------------------------------------------------------------------

export const CreatorListQuerySchema = PaginationSchema.extend({
  category: z.string().optional(),
  minRateUsd: z.coerce.number().int().nonnegative().optional(),
  availableOnly: z.coerce.boolean().optional(),
})
export type CreatorListQuery = z.infer<typeof CreatorListQuerySchema>

// ---------------------------------------------------------------------------
// API response envelopes (runtime contract, not domain types)
// ---------------------------------------------------------------------------

export const OkEnvelopeSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    ok: z.literal(true),
    data: dataSchema,
    meta: ApiMetaSchema,
  })

export type OkEnvelope<T> = {
  ok: true
  data: T
  meta: ApiMeta
}

export type ApiErrorBody = {
  ok: false
  error: {
    code: string
    message: string
    fields?: Record<string, string[]>
  }
}

export type ApiResponse<T> = OkEnvelope<T> | ApiErrorBody