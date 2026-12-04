/**
 * src/data/seeds/pricing.ts — Realistic INR pricing bands by follower tier.
 *
 * These are synthetic assumptions for the Indian creator market. They are
 * tunable constants used by the data generator and payout logic. All amounts
 * are in INR.
 *
 * Assumptions:
 * - Nano (<10k): ₹2,000-8,000 per reel/post
 * - Micro (10k-50k): ₹8,000-25,000 per reel/post
 * - Mid (50k-250k): ₹25,000-75,000 per reel/post
 * - Macro (250k-1M): ₹75,000-2,00,000 per reel/post
 * - Mega (1M+): ₹2,00,000-10,00,000+ per reel/post
 * - Editor rates: ₹500-6,000 per reel (independent of follower tier)
 * - Engagement rate falls as followers rise (nano 5-10%, mega 1-3%)
 * - avgViews is roughly 10-60% of follower count
 */

export interface FollowerTier {
  label: string
  minFollowers: number
  maxFollowers: number
  basePriceMin: number // per reel/post
  basePriceMax: number // per reel/post
  engagementRateMin: number // fraction (0-1)
  engagementRateMax: number // fraction (0-1)
  avgViewsFractionMin: number // fraction of followers (0-1)
  avgViewsFractionMax: number // fraction of followers (0-1)
}

export interface EditorPricing {
  minPerReel: number
  maxPerReel: number
}

export const FOLLOWER_TIERS: FollowerTier[] = [
  {
    label: "nano",
    minFollowers: 1,
    maxFollowers: 9999,
    basePriceMin: 2000,
    basePriceMax: 8000,
    engagementRateMin: 0.05,
    engagementRateMax: 0.10,
    avgViewsFractionMin: 0.40,
    avgViewsFractionMax: 0.60,
  },
  {
    label: "micro",
    minFollowers: 10000,
    maxFollowers: 49999,
    basePriceMin: 8000,
    basePriceMax: 25000,
    engagementRateMin: 0.04,
    engagementRateMax: 0.08,
    avgViewsFractionMin: 0.30,
    avgViewsFractionMax: 0.50,
  },
  {
    label: "mid",
    minFollowers: 50000,
    maxFollowers: 249999,
    basePriceMin: 25000,
    basePriceMax: 75000,
    engagementRateMin: 0.03,
    engagementRateMax: 0.06,
    avgViewsFractionMin: 0.20,
    avgViewsFractionMax: 0.40,
  },
  {
    label: "macro",
    minFollowers: 250000,
    maxFollowers: 999999,
    basePriceMin: 75000,
    basePriceMax: 200000,
    engagementRateMin: 0.02,
    engagementRateMax: 0.04,
    avgViewsFractionMin: 0.15,
    avgViewsFractionMax: 0.30,
  },
  {
    label: "mega",
    minFollowers: 1000000,
    maxFollowers: 5000000,
    basePriceMin: 200000,
    basePriceMax: 1000000,
    engagementRateMin: 0.01,
    engagementRateMax: 0.03,
    avgViewsFractionMin: 0.10,
    avgViewsFractionMax: 0.20,
  },
]

export const EDITOR_PRICING: EditorPricing = {
  minPerReel: 500,
  maxPerReel: 6000,
}

/** Get the follower tier for a given follower count. */
export function tierForFollowers(followers: number): FollowerTier {
  for (const tier of FOLLOWER_TIERS) {
    if (followers >= tier.minFollowers && followers <= tier.maxFollowers) {
      return tier
    }
  }
  return FOLLOWER_TIERS[FOLLOWER_TIERS.length - 1]
}

/** Estimate avg views from follower count and tier fraction range. */
export function estimateAvgViews(followers: number, rng: () => number): number {
  const tier = tierForFollowers(followers)
  const fraction =
    tier.avgViewsFractionMin +
    rng() * (tier.avgViewsFractionMax - tier.avgViewsFractionMin)
  return Math.floor(followers * fraction)
}

/** Estimate engagement rate from tier range. */
export function estimateEngagementRate(followers: number, rng: () => number): number {
  const tier = tierForFollowers(followers)
  return tier.engagementRateMin + rng() * (tier.engagementRateMax - tier.engagementRateMin)
}

/** Estimate base price per reel/post from tier and niche multiplier. */
export function estimateBasePrice(
  followers: number,
  nicheMultiplier: number,
  rng: () => number,
): number {
  const tier = tierForFollowers(followers)
  const base =
    tier.basePriceMin + rng() * (tier.basePriceMax - tier.basePriceMin)
  return Math.round(base * nicheMultiplier)
}

/** Estimate editor price per reel. */
export function estimateEditorPrice(rng: () => number): number {
  return Math.round(
    EDITOR_PRICING.minPerReel +
      rng() * (EDITOR_PRICING.maxPerReel - EDITOR_PRICING.minPerReel),
  )
}