/**
 * src/data/types.ts — Re-exported domain types derived from Zod schemas.
 *
 * Rule: all domain types originate in src/lib/schemas.ts via z.infer.
 * This module provides a single barrel import for the data layer.
 */

export type {
  // Infrastructure
  Pagination,
  ApiMeta,
  OkEnvelope,
  ApiErrorBody,
  ApiResponse,
  // Enums
  UserRole,
  Platform,
  CreatorAvailability,
  CampaignStatus,
  AssignmentStatus,
  ReviewCommentState,
  MediaAssetKind,
  PayoutStatus,
  LoginMethod,
  // User
  User,
  UserCreateInput,
  UserUpdateInput,
  // CreatorProfile
  CreatorProfile,
  CreatorProfileCreateInput,
  CreatorProfileUpdateInput,
  CreatorPlatform,
  CreatorPriceBand,
  CreatorPortfolioItem,
  // EditorProfile
  EditorProfile,
  EditorProfileCreateInput,
  EditorProfileUpdateInput,
  EditorPortfolioItem,
  // BrandProfile
  BrandProfile,
  BrandProfileCreateInput,
  BrandProfileUpdateInput,
  // Campaign
  Campaign,
  CampaignCreateInput,
  CampaignUpdateInput,
  CampaignDeliverable,
  CampaignBrief,
  CampaignFollowerRange,
  // Assignment
  Assignment,
  AssignmentCreateInput,
  AssignmentUpdateInput,
  AssignmentStatusHistory,
  // ReviewComment
  ReviewComment,
  ReviewCommentCreateInput,
  ReviewCommentUpdateInput,
  // MediaAsset
  MediaAsset,
  MediaAssetCreateInput,
  MediaAssetUpdateInput,
  // PayoutRecord
  PayoutRecord,
  PayoutRecordCreateInput,
  PayoutRecordUpdateInput,
  // Notification
  Notification,
  NotificationCreateInput,
  NotificationUpdateInput,
  // LoginEvent
  LoginEvent,
  LoginEventCreateInput,
  // Showcase
  PartnerBrand,
  FeaturedProject,
  SpotlightCreator,
  GenZPrompt,
} from "@/lib/schemas"