/**
 * src/data/seeds/index.ts — Barrel export for all seed pools (Rule #7).
 *
 * Single entry point for curated Indian synthetic data used by generators,
 * validators, formatters, and the UI. All data is SYNTHETIC:
 * - No real people's contact details
 * - No real brand names (see BRAND_BLOCKLIST)
 * - Emails only on example.com / example.org
 * - No Aadhaar / PAN / GSTIN / phone numbers stored
 * - INR currency, Indian cities/states/languages, Hinglish where natural
 */

// Cities
export {
  INDIAN_CITIES,
  CITY_COUNT,
  pickCity,
  citiesByTier,
  citiesByRegion,
  type CityTier,
  type CityPoolEntry,
  type NameRegion,
} from "./cities"

// Names
export {
  NAME_POOL,
  validateRegionData,
  type NamePool,
  type NameGender,
  type RegionNameData,
} from "./names"

// Niches
export {
  INDIAN_NICHES,
  NICHE_COUNT,
  nicheByName,
  NICHE_NAMES,
  AVG_PRICE_MULTIPLIER,
  type NicheEntry,
} from "./niches"

// Handles
export {
  generateHandle,
  EXAMPLE_HANDLES,
  type HandleFragment,
} from "./handles"

// Brands
export {
  FICTIONAL_BRANDS,
  BRAND_COUNT,
  brandsByTier,
  brandsByIndustry,
  BRAND_BLOCKLIST,
  assertBrandNotBlocked,
  type BrandEntry,
} from "./brands"

// Calendar
export {
  INDIAN_CALENDAR_2026,
  CALENDAR_COUNT,
  upcomingEvents,
  eventsBySeason,
  eventsForRegion,
  type CalendarEvent,
  type Season,
} from "./calendar"

// Copy
export {
  COPY_POOL,
  BIOS,
  CAMPAIGN_OBJECTIVES,
  REVIEW_COMMENTS,
  NOTIFICATIONS,
  PAYOUT_MESSAGES,
  type CopyTemplate,
  type CopyPool,
  type CopySlotValues,
} from "./copy"

// Pricing
export {
  FOLLOWER_TIERS,
  EDITOR_PRICING,
  tierForFollowers,
  estimateAvgViews,
  estimateEngagementRate,
  estimateBasePrice,
  estimateEditorPrice,
  type FollowerTier,
  type EditorPricing,
} from "./pricing"