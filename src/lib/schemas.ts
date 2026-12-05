/**
 * src/lib/schemas.ts — Single source of truth for runtime validation + types.
 *
 * Rule: domain types are ONLY derived here via `z.infer<typeof Schema>`.
 * Never hand-write a duplicate domain type elsewhere in the codebase.
 *
 * ID prefix convention (enforced by Zod regex at runtime):
 *  usr_  User
 *  crt_  CreatorProfile
 *  edt_  EditorProfile
 *  brd_  BrandProfile
 *  cmp_  Campaign
 *  asg_  Assignment
 *  rev_  ReviewComment
 *  med_  MediaAsset
 *  pay_  PayoutRecord
 *  ntf_  Notification
 *  log_  LoginEvent
 */

import { z } from "zod"

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

/** Build a Zod string schema that enforces an entity ID prefix. */
export function prefixedId(prefix: string) {
  return z.string().regex(
    new RegExp(`^${prefix}[a-zA-Z0-9_-]+$`),
    `ID must start with "${prefix}" followed by alphanumeric characters`
  )
}

// ---------------------------------------------------------------------------
// Shared enums
// ---------------------------------------------------------------------------

export const UserRoleSchema = z.enum([
  "freelancer",
  "creator",
  "brand",
  "editor",
  "admin",
])
export type UserRole = z.infer<typeof UserRoleSchema>

export const PlatformSchema = z.enum(["instagram", "youtube", "shorts", "x"])
export type Platform = z.infer<typeof PlatformSchema>

export const CreatorAvailabilitySchema = z.enum(["available", "busy"])
export type CreatorAvailability = z.infer<typeof CreatorAvailabilitySchema>

export const CampaignStatusSchema = z.enum([
  "draft",
  "open",
  "in_progress",
  "completed",
  "cancelled",
])
export type CampaignStatus = z.infer<typeof CampaignStatusSchema>

export const AssignmentStatusSchema = z.enum([
  "invited",
  "accepted",
  "in_edit",
  "in_review",
  "approved",
  "paid",
])
export type AssignmentStatus = z.infer<typeof AssignmentStatusSchema>

export const ReviewCommentStateSchema = z.enum(["open", "resolved"])
export type ReviewCommentState = z.infer<typeof ReviewCommentStateSchema>

export const MediaAssetKindSchema = z.enum(["raw", "edit", "final", "thumbnail"])
export type MediaAssetKind = z.infer<typeof MediaAssetKindSchema>

export const PayoutStatusSchema = z.enum(["pending", "released"])
export type PayoutStatus = z.infer<typeof PayoutStatusSchema>

export const LoginMethodSchema = z.enum(["password", "google", "facebook"])
export type LoginMethod = z.infer<typeof LoginMethodSchema>

// ---------------------------------------------------------------------------
// Infrastructure / API envelope
// ---------------------------------------------------------------------------

export const PaginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
})
export type Pagination = z.infer<typeof PaginationSchema>

export const ApiMetaSchema = z.object({
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  total: z.number().int().nonnegative(),
})
export type ApiMeta = z.infer<typeof ApiMetaSchema>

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


// ---------------------------------------------------------------------------
// User
// ---------------------------------------------------------------------------

export const UserSchema = z.object({
  id: prefixedId("usr_"),
  email: z.string().email(),
  passwordHash: z.string().min(1),
  role: UserRoleSchema,
  displayName: z.string().min(1).max(64),
  avatarUrl: z.string().url().optional().nullable(),
  createdAt: z.string().datetime(),
  lastLoginAt: z.string().datetime().optional().nullable(),
})
export type User = z.infer<typeof UserSchema>

export const UserCreateSchema = z.object({
  email: z.string().email(),
  passwordHash: z.string().min(1),
  role: UserRoleSchema,
  displayName: z.string().min(1).max(64),
  avatarUrl: z.string().url().optional().nullable(),
})
export type UserCreateInput = z.infer<typeof UserCreateSchema>

export const UserUpdateSchema = z.object({
  email: z.string().email().optional(),
  displayName: z.string().min(1).max(64).optional(),
  avatarUrl: z.string().url().optional().nullable(),
  role: UserRoleSchema.optional(),
})
export type UserUpdateInput = z.infer<typeof UserUpdateSchema>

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
// CreatorProfile
// ---------------------------------------------------------------------------

export const CreatorPlatformSchema = z.object({
  platform: PlatformSchema,
  handle: z.string().min(1).max(64),
  followers: z.number().int().nonnegative(),
  avgViews: z.number().int().nonnegative(),
  engagementRate: z.number().min(0).max(1),
})
export type CreatorPlatform = z.infer<typeof CreatorPlatformSchema>

export const CreatorPriceBandSchema = z
  .object({
    min: z.number().int().nonnegative(),
    max: z.number().int().nonnegative(),
  })
  .refine((data) => data.max >= data.min, {
    message: "priceBandInr.max must be >= priceBandInr.min",
    path: ["max"],
  })
export type CreatorPriceBand = z.infer<typeof CreatorPriceBandSchema>

export const CreatorPortfolioItemSchema = z.object({
  title: z.string().min(1).max(120),
  thumbnailUrl: z.string().url(),
  link: z.string().url(),
})
export type CreatorPortfolioItem = z.infer<typeof CreatorPortfolioItemSchema>

export const CreatorProfileSchema = z.object({
  id: prefixedId("crt_"),
  userId: z.string().min(1),
  handle: z.string().min(2).max(32),
  niches: z.array(z.string().min(1)).min(1),
  skills: z.array(z.string().min(1)).min(1),
  city: z.string().min(1),
  state: z.string().min(1),
  languages: z.array(z.string().min(1)).min(1),
  platforms: z.array(CreatorPlatformSchema).min(1),
  priceBandInr: CreatorPriceBandSchema,
  ratingAvg: z.number().min(0).max(5).default(0),
  ratingCount: z.number().int().nonnegative().default(0),
  completedProjects: z.number().int().nonnegative().default(0),
  availability: CreatorAvailabilitySchema.default("available"),
  bio: z.string().max(500).optional().nullable(),
  portfolio: z.array(CreatorPortfolioItemSchema).default([]),
  verified: z.boolean().default(false),
  joinedAt: z.string().datetime(),
})
export type CreatorProfile = z.infer<typeof CreatorProfileSchema>

export const CreatorProfileCreateSchema = z.object({
  userId: z.string().min(1),
  handle: z.string().min(2).max(32),
  niches: z.array(z.string().min(1)).min(1),
  skills: z.array(z.string().min(1)).min(1),
  city: z.string().min(1),
  state: z.string().min(1),
  languages: z.array(z.string().min(1)).min(1),
  platforms: z.array(CreatorPlatformSchema).min(1),
  priceBandInr: CreatorPriceBandSchema,
  bio: z.string().max(500).optional(),
  portfolio: z.array(CreatorPortfolioItemSchema).optional(),
})
export type CreatorProfileCreateInput = z.infer<
  typeof CreatorProfileCreateSchema
>

export const CreatorProfileUpdateSchema = z.object({
  handle: z.string().min(2).max(32).optional(),
  niches: z.array(z.string().min(1)).optional(),
  skills: z.array(z.string().min(1)).optional(),
  city: z.string().min(1).optional(),
  state: z.string().min(1).optional(),
  languages: z.array(z.string().min(1)).optional(),
  platforms: z.array(CreatorPlatformSchema).optional(),
  priceBandInr: CreatorPriceBandSchema.optional(),
  bio: z.string().max(500).optional().nullable(),
  portfolio: z.array(CreatorPortfolioItemSchema).optional(),
  availability: CreatorAvailabilitySchema.optional(),
  verified: z.boolean().optional(),
})
export type CreatorProfileUpdateInput = z.infer<
  typeof CreatorProfileUpdateSchema
>

// ---------------------------------------------------------------------------
// EditorProfile
// ---------------------------------------------------------------------------

export const EditorPortfolioItemSchema = z.object({
  title: z.string().min(1).max(120),
  thumbnailUrl: z.string().url(),
  link: z.string().url(),
})
export type EditorPortfolioItem = z.infer<typeof EditorPortfolioItemSchema>

export const EditorProfileSchema = z.object({
  id: prefixedId("edt_"),
  userId: z.string().min(1),
  tools: z.array(z.string().min(1)).min(1),
  specialties: z.array(z.string().min(1)).min(1),
  turnaroundHours: z.number().int().positive(),
  pricePerReelInr: z.number().int().nonnegative(),
  ratingAvg: z.number().min(0).max(5).default(0),
  completedJobs: z.number().int().nonnegative().default(0),
  city: z.string().min(1),
  portfolio: z.array(EditorPortfolioItemSchema).default([]),
})
export type EditorProfile = z.infer<typeof EditorProfileSchema>

export const EditorProfileCreateSchema = z.object({
  userId: z.string().min(1),
  tools: z.array(z.string().min(1)).min(1),
  specialties: z.array(z.string().min(1)).min(1),
  turnaroundHours: z.number().int().positive(),
  pricePerReelInr: z.number().int().nonnegative(),
  city: z.string().min(1),
  portfolio: z.array(EditorPortfolioItemSchema).optional(),
})
export type EditorProfileCreateInput = z.infer<typeof EditorProfileCreateSchema>

export const EditorProfileUpdateSchema = z.object({
  tools: z.array(z.string().min(1)).optional(),
  specialties: z.array(z.string().min(1)).optional(),
  turnaroundHours: z.number().int().positive().optional(),
  pricePerReelInr: z.number().int().nonnegative().optional(),
  city: z.string().min(1).optional(),
  portfolio: z.array(EditorPortfolioItemSchema).optional(),
})
export type EditorProfileUpdateInput = z.infer<
  typeof EditorProfileUpdateSchema
>

// ---------------------------------------------------------------------------
// BrandProfile
// ---------------------------------------------------------------------------

export const BrandProfileSchema = z.object({
  id: prefixedId("brd_"),
  userId: z.string().min(1),
  companyName: z.string().min(1).max(120),
  industry: z.string().min(1).max(80),
  city: z.string().min(1),
  companySize: z.enum(["1-10", "11-50", "51-200", "201-500", "501+"]),
  monthlyBudgetBandInr: z.object({
    min: z.number().int().nonnegative(),
    max: z.number().int().nonnegative(),
  }),
  website: z.string().url().optional().nullable(),
  logoUrl: z.string().url().optional().nullable(),
  verified: z.boolean().default(false),
  description: z.string().max(500).optional().nullable(),
})
export type BrandProfile = z.infer<typeof BrandProfileSchema>

export const BrandProfileCreateSchema = z.object({
  userId: z.string().min(1),
  companyName: z.string().min(1).max(120),
  industry: z.string().min(1).max(80),
  city: z.string().min(1),
  companySize: z.enum(["1-10", "11-50", "51-200", "201-500", "501+"]),
  monthlyBudgetBandInr: z.object({
    min: z.number().int().nonnegative(),
    max: z.number().int().nonnegative(),
  }),
  website: z.string().url().optional().nullable(),
  logoUrl: z.string().url().optional().nullable(),
  description: z.string().max(500).optional(),
})
export type BrandProfileCreateInput = z.infer<typeof BrandProfileCreateSchema>

export const BrandProfileUpdateSchema = z.object({
  companyName: z.string().min(1).max(120).optional(),
  industry: z.string().min(1).max(80).optional(),
  city: z.string().min(1).optional(),
  companySize: z
    .enum(["1-10", "11-50", "51-200", "201-500", "501+"])
    .optional(),
  monthlyBudgetBandInr: z
    .object({
      min: z.number().int().nonnegative(),
      max: z.number().int().nonnegative(),
    })
    .optional(),
  website: z.string().url().optional().nullable(),
  logoUrl: z.string().url().optional().nullable(),
  verified: z.boolean().optional(),
  description: z.string().max(500).optional().nullable(),
})
export type BrandProfileUpdateInput = z.infer<
  typeof BrandProfileUpdateSchema
>


// ---------------------------------------------------------------------------
// Campaign
// ---------------------------------------------------------------------------

export const CampaignDeliverableSchema = z.object({
  type: z.string().min(1).max(64),
  count: z.number().int().positive(),
})
export type CampaignDeliverable = z.infer<typeof CampaignDeliverableSchema>

export const CampaignBriefSchema = z.object({
  objective: z.string().min(1).max(500),
  deliverables: z.array(z.string().min(1)).min(1),
  hooks: z.array(z.string().min(1)).min(1),
  tone: z.string().min(1).max(64),
})
export type CampaignBrief = z.infer<typeof CampaignBriefSchema>

export const CampaignFollowerRangeSchema = z
  .object({
    min: z.number().int().nonnegative(),
    max: z.number().int().nonnegative(),
  })
  .refine((data) => data.max >= data.min, {
    message: "followerRange.max must be >= followerRange.min",
    path: ["max"],
  })
export type CampaignFollowerRange = z.infer<typeof CampaignFollowerRangeSchema>

export const CampaignSchema = z.object({
  id: prefixedId("cmp_"),
  brandId: z.string().min(1),
  title: z.string().min(1).max(120),
  niche: z.string().min(1).max(80),
  platforms: z.array(PlatformSchema).min(1),
  objective: z.string().min(1).max(500),
  deliverables: z.array(CampaignDeliverableSchema).min(1),
  budgetInr: z.number().int().positive(),
  deadline: z.string().datetime(),
  status: CampaignStatusSchema.default("draft"),
  brief: CampaignBriefSchema,
  followerRange: CampaignFollowerRangeSchema,
  applicantsCount: z.number().int().nonnegative().default(0),
  createdAt: z.string().datetime(),
})
export type Campaign = z.infer<typeof CampaignSchema>

export const CampaignCreateSchema = z.object({
  brandId: z.string().min(1),
  title: z.string().min(1).max(120),
  niche: z.string().min(1).max(80),
  platforms: z.array(PlatformSchema).min(1),
  objective: z.string().min(1).max(500),
  deliverables: z.array(CampaignDeliverableSchema).min(1),
  budgetInr: z.number().int().positive(),
  deadline: z.string().datetime(),
  brief: CampaignBriefSchema,
  followerRange: CampaignFollowerRangeSchema,
})
export type CampaignCreateInput = z.infer<typeof CampaignCreateSchema>

export const CampaignUpdateSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  niche: z.string().min(1).max(80).optional(),
  platforms: z.array(PlatformSchema).optional(),
  objective: z.string().min(1).max(500).optional(),
  deliverables: z.array(CampaignDeliverableSchema).optional(),
  budgetInr: z.number().int().positive().optional(),
  deadline: z.string().datetime().optional(),
  status: CampaignStatusSchema.optional(),
  brief: CampaignBriefSchema.optional(),
  followerRange: CampaignFollowerRangeSchema.optional(),
})
export type CampaignUpdateInput = z.infer<typeof CampaignUpdateSchema>

// ---------------------------------------------------------------------------
// Assignment
// ---------------------------------------------------------------------------

export const AssignmentStatusHistorySchema = z.object({
  status: AssignmentStatusSchema,
  at: z.string().datetime(),
})
export type AssignmentStatusHistory = z.infer<
  typeof AssignmentStatusHistorySchema
>

export const AssignmentSchema = z.object({
  id: prefixedId("asg_"),
  campaignId: z.string().min(1),
  creatorId: z.string().min(1),
  editorId: z.string().min(1).optional().nullable(),
  status: AssignmentStatusSchema.default("invited"),
  agreedPriceInr: z.number().int().nonnegative(),
  statusHistory: z.array(AssignmentStatusHistorySchema).default([]),
  createdAt: z.string().datetime(),
})
export type Assignment = z.infer<typeof AssignmentSchema>

export const AssignmentCreateSchema = z.object({
  campaignId: z.string().min(1),
  creatorId: z.string().min(1),
  editorId: z.string().min(1).optional().nullable(),
  agreedPriceInr: z.number().int().nonnegative(),
})
export type AssignmentCreateInput = z.infer<typeof AssignmentCreateSchema>

export const AssignmentUpdateSchema = z.object({
  editorId: z.string().min(1).optional().nullable(),
  status: AssignmentStatusSchema.optional(),
  agreedPriceInr: z.number().int().nonnegative().optional(),
  statusHistory: z.array(AssignmentStatusHistorySchema).optional(),
})
export type AssignmentUpdateInput = z.infer<typeof AssignmentUpdateSchema>

// ---------------------------------------------------------------------------
// ReviewComment
// ---------------------------------------------------------------------------

export const ReviewCommentSchema = z.object({
  id: prefixedId("rev_"),
  assignmentId: z.string().min(1),
  authorId: z.string().min(1),
  mediaAssetId: z.string().min(1).optional().nullable(),
  videoSecond: z.number().int().nonnegative().optional().nullable(),
  comment: z.string().min(1).max(1000),
  state: ReviewCommentStateSchema.default("open"),
  createdAt: z.string().datetime(),
})
export type ReviewComment = z.infer<typeof ReviewCommentSchema>

export const ReviewCommentCreateSchema = z.object({
  assignmentId: z.string().min(1),
  authorId: z.string().min(1),
  mediaAssetId: z.string().min(1).optional().nullable(),
  videoSecond: z.number().int().nonnegative().optional().nullable(),
  comment: z.string().min(1).max(1000),
})
export type ReviewCommentCreateInput = z.infer<
  typeof ReviewCommentCreateSchema
>

export const ReviewCommentUpdateSchema = z.object({
  comment: z.string().min(1).max(1000).optional(),
  state: ReviewCommentStateSchema.optional(),
  mediaAssetId: z.string().min(1).optional().nullable(),
  videoSecond: z.number().int().nonnegative().optional().nullable(),
})
export type ReviewCommentUpdateInput = z.infer<
  typeof ReviewCommentUpdateSchema
>

// ---------------------------------------------------------------------------
// MediaAsset
// ---------------------------------------------------------------------------

export const MediaAssetSchema = z.object({
  id: prefixedId("med_"),
  assignmentId: z.string().min(1),
  kind: MediaAssetKindSchema,
  filename: z.string().min(1).max(255),
  url: z.string().url(),
  durationSec: z.number().int().nonnegative().optional().nullable(),
  sizeMb: z.number().nonnegative().optional().nullable(),
  version: z.number().int().positive().default(1),
  uploadedBy: z.string().min(1),
  createdAt: z.string().datetime(),
})
export type MediaAsset = z.infer<typeof MediaAssetSchema>

export const MediaAssetCreateSchema = z.object({
  assignmentId: z.string().min(1),
  kind: MediaAssetKindSchema,
  filename: z.string().min(1).max(255),
  url: z.string().url(),
  durationSec: z.number().int().nonnegative().optional().nullable(),
  sizeMb: z.number().nonnegative().optional().nullable(),
  version: z.number().int().positive().optional(),
  uploadedBy: z.string().min(1),
})
export type MediaAssetCreateInput = z.infer<typeof MediaAssetCreateSchema>

export const MediaAssetUpdateSchema = z.object({
  kind: MediaAssetKindSchema.optional(),
  filename: z.string().min(1).max(255).optional(),
  url: z.string().url().optional(),
  durationSec: z.number().int().nonnegative().optional().nullable(),
  sizeMb: z.number().nonnegative().optional().nullable(),
  version: z.number().int().positive().optional(),
})
export type MediaAssetUpdateInput = z.infer<typeof MediaAssetUpdateSchema>

// ---------------------------------------------------------------------------
// PayoutRecord
// ---------------------------------------------------------------------------

export const PayoutRecordSchema = z.object({
  id: prefixedId("pay_"),
  assignmentId: z.string().min(1),
  creatorInr: z.number().int().nonnegative(),
  editorInr: z.number().int().nonnegative(),
  platformInr: z.number().int().nonnegative(),
  status: PayoutStatusSchema.default("pending"),
})
export type PayoutRecord = z.infer<typeof PayoutRecordSchema>

export const PayoutRecordCreateSchema = z.object({
  assignmentId: z.string().min(1),
  creatorInr: z.number().int().nonnegative(),
  editorInr: z.number().int().nonnegative(),
  platformInr: z.number().int().nonnegative(),
})
export type PayoutRecordCreateInput = z.infer<typeof PayoutRecordCreateSchema>

export const PayoutRecordUpdateSchema = z.object({
  creatorInr: z.number().int().nonnegative().optional(),
  editorInr: z.number().int().nonnegative().optional(),
  platformInr: z.number().int().nonnegative().optional(),
  status: PayoutStatusSchema.optional(),
})
export type PayoutRecordUpdateInput = z.infer<typeof PayoutRecordUpdateSchema>

// ---------------------------------------------------------------------------
// Notification
// ---------------------------------------------------------------------------

export const NotificationSchema = z.object({
  id: prefixedId("ntf_"),
  userId: z.string().min(1),
  type: z.string().min(1).max(64),
  title: z.string().min(1).max(120),
  body: z.string().min(1).max(500),
  read: z.boolean().default(false),
  createdAt: z.string().datetime(),
})
export type Notification = z.infer<typeof NotificationSchema>

export const NotificationCreateSchema = z.object({
  userId: z.string().min(1),
  type: z.string().min(1).max(64),
  title: z.string().min(1).max(120),
  body: z.string().min(1).max(500),
})
export type NotificationCreateInput = z.infer<typeof NotificationCreateSchema>

export const NotificationUpdateSchema = z.object({
  read: z.boolean().optional(),
  title: z.string().min(1).max(120).optional(),
  body: z.string().min(1).max(500).optional(),
})
export type NotificationUpdateInput = z.infer<typeof NotificationUpdateSchema>

// ---------------------------------------------------------------------------
// LoginEvent
// ---------------------------------------------------------------------------

export const LoginEventSchema = z.object({
  id: prefixedId("log_"),
  userId: z.string().min(1),
  role: UserRoleSchema,
  at: z.string().datetime(),
  method: LoginMethodSchema,
})
export type LoginEvent = z.infer<typeof LoginEventSchema>

export const LoginEventCreateSchema = z.object({
  userId: z.string().min(1),
  role: UserRoleSchema,
  method: LoginMethodSchema,
})
export type LoginEventCreateInput = z.infer<typeof LoginEventCreateSchema>

// ---------------------------------------------------------------------------
// Showcase types
// ---------------------------------------------------------------------------

export const PartnerBrandSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(120),
  logoUrl: z.string().url(),
  website: z.string().url().optional().nullable(),
  tier: z.enum(["platinum", "gold", "silver"]),
})
export type PartnerBrand = z.infer<typeof PartnerBrandSchema>

export const FeaturedProjectSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(120),
  brandName: z.string().min(1).max(120),
  creatorHandle: z.string().min(1).max(32),
  niche: z.string().min(1).max(80),
  budgetInr: z.number().int().positive(),
  status: CampaignStatusSchema,
})
export type FeaturedProject = z.infer<typeof FeaturedProjectSchema>

export const SpotlightCreatorSchema = z.object({
  id: z.string().min(1),
  handle: z.string().min(1).max(32),
  displayName: z.string().min(1).max(64),
  niches: z.array(z.string().min(1)),
  ratingAvg: z.number().min(0).max(5),
  completedProjects: z.number().int().nonnegative(),
  portfolio: z.array(CreatorPortfolioItemSchema),
})
export type SpotlightCreator = z.infer<typeof SpotlightCreatorSchema>

export const GenZPromptSchema = z.object({
  id: z.string().min(1),
  prompt: z.string().min(1).max(500),
  category: z.string().min(1).max(64),
  tone: z.string().min(1).max(64),
  exampleOutput: z.string().min(1).max(1000),
})
export type GenZPrompt = z.infer<typeof GenZPromptSchema>
// --- Assignment Lifecycle, 48-Hr SLA & Escrow Schemas ---
export const AssignmentStageSchema = z.enum([
'FUNDED_IN_ESCROW',
'RAW_UPLOADED',
'EDITING_IN_PROGRESS',
'IN_REVIEW',
'REVISION_REQUESTED',
'APPROVED_RELEASED',
])
export type AssignmentStage = z.infer<typeof AssignmentStageSchema>

export const VideoVersionSchema = z.enum(['V1', 'V2', 'final'])
export type VideoVersion = z.infer<typeof VideoVersionSchema>

export const ReviewNoteSchema = z.object({
id: z.string(),
timestampSec: z.number().nonnegative(),
authorRole: z.enum(['BRAND', 'CREATOR', 'EDITOR']),
comment: z.string().min(1).max(500),
createdAtIst: z.string(),
})
export type ReviewNote = z.infer<typeof ReviewNoteSchema>

export const EscrowSplitSchema = z.object({
status: z.enum(['LOCKED', 'RELEASED']),
totalBudgetInr: z.number().positive(),
creatorPayoutInr: z.number().nonnegative(),
editorPayoutInr: z.number().nonnegative(),
platformFeeInr: z.number().nonnegative(),
formattedTotal: z.string(),
formattedCreator: z.string(),
formattedEditor: z.string(),
formattedPlatform: z.string(),
})
export type EscrowSplit = z.infer<typeof EscrowSplitSchema>

export const AssignmentDetailSchema = z.object({
id: z.string(),
campaignTitle: z.string(),
brandName: z.string(),
creatorHandle: z.string(),
editorHandle: z.string(),
city: z.string(),
language: z.string(),
budgetInr: z.number().positive(),
stage: AssignmentStageSchema,
videoVersion: VideoVersionSchema,
slaDeadlineIst: z.string().nullable(),
reviews: z.array(ReviewNoteSchema),
updatedAtIst: z.string(),
escrow: EscrowSplitSchema,
})
export type AssignmentDetail = z.infer<typeof AssignmentDetailSchema>

export const TransitionAssignmentInputSchema = z.object({
nextStage: AssignmentStageSchema.optional(),
videoVersion: VideoVersionSchema.optional(),
timestampNote: z
.object({
  timestampSec: z.number().nonnegative(),
  authorRole: z.enum(['BRAND', 'CREATOR', 'EDITOR']),
  comment: z.string().min(1).max(500),
})
.optional(),
})
export type TransitionAssignmentInput = z.infer<typeof TransitionAssignmentInputSchema>
