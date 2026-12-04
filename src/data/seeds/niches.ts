/**
 * src/data/seeds/niches.ts — India-specific creator niches (Rule #7).
 *
 * Each niche defines typical platforms, a price multiplier (applied to base
 * INR pricing from pricing.ts), and the dominant regions where it thrives.
 * These are synthetic descriptors — no real influencers or brands referenced.
 */

export interface NicheEntry {
  niche: string
  platforms: ("instagram" | "youtube" | "shorts" | "x")[]
  priceMultiplier: number // applied to base price band
  dominantRegions: string[] // nameRegion values from cities.ts
  description: string
}

export const INDIAN_NICHES: NicheEntry[] = [
  {
    niche: "street food and regional cuisine",
    platforms: ["instagram", "shorts", "youtube"],
    priceMultiplier: 0.85,
    dominantRegions: ["hindi-belt", "tamil", "bengal", "gujarat"],
    description: "Street food tours, regional recipes, chai stall reviews",
  },
  {
    niche: "cricket and IPL",
    platforms: ["instagram", "youtube", "x", "shorts"],
    priceMultiplier: 1.35,
    dominantRegions: ["hindi-belt", "maharashtra", "punjab"],
    description: "Cricket commentary, IPL match analysis, fan reactions",
  },
  {
    niche: "bollywood and OTT commentary",
    platforms: ["instagram", "youtube", "shorts"],
    priceMultiplier: 1.25,
    dominantRegions: ["hindi-belt", "maharashtra", "bengal"],
    description: "Movie reviews, OTT series breakdowns, Bollywood gossip",
  },
  {
    niche: "desi fitness and yoga",
    platforms: ["instagram", "youtube", "shorts"],
    priceMultiplier: 1.1,
    dominantRegions: ["hindi-belt", "kerala", "tamil"],
    description: "Home workouts, yoga routines, desi diet plans",
  },
  {
    niche: "personal finance and stock market (Hinglish)",
    platforms: ["youtube", "instagram", "x", "shorts"],
    priceMultiplier: 1.45,
    dominantRegions: ["maharashtra", "hindi-belt", "gujarat"],
    description: "Stock market basics, mutual funds, tax saving in Hinglish",
  },
  {
    niche: "UPSC/JEE/NEET education",
    platforms: ["youtube", "instagram", "shorts"],
    priceMultiplier: 1.15,
    dominantRegions: ["hindi-belt", "bihar-hindi", "rajasthan"],
    description: "Exam prep tips, subject explanations, study routines",
  },
  {
    niche: "ethnic wear and wedding",
    platforms: ["instagram", "youtube", "shorts"],
    priceMultiplier: 1.3,
    dominantRegions: ["rajasthan", "gujarat", "punjab", "hindi-belt"],
    description: "Saree draping, wedding fashion, ethnic wear styling",
  },
  {
    niche: "D2C beauty and skincare",
    platforms: ["instagram", "youtube", "shorts"],
    priceMultiplier: 1.2,
    dominantRegions: ["maharashtra", "hindi-belt", "kerala", "tamil"],
    description: "Skincare routines, makeup tutorials, product reviews",
  },
  {
    niche: "tech reviews",
    platforms: ["youtube", "instagram", "shorts", "x"],
    priceMultiplier: 1.4,
    dominantRegions: ["karnataka", "telangana", "tamil", "maharashtra"],
    description: "Smartphone reviews, gadget unboxings, tech explainers",
  },
  {
    niche: "startup and career",
    platforms: ["youtube", "instagram", "x"],
    priceMultiplier: 1.3,
    dominantRegions: ["karnataka", "maharashtra", "telangana"],
    description: "Career advice, startup stories, interview prep",
  },
  {
    niche: "regional comedy",
    platforms: ["instagram", "shorts", "youtube"],
    priceMultiplier: 0.95,
    dominantRegions: ["hindi-belt", "tamil", "telugu", "bengal", "kerala"],
    description: "Regional language comedy sketches, desi humour",
  },
  {
    niche: "travel (Himachal, Rajasthan, Goa)",
    platforms: ["instagram", "youtube", "shorts"],
    priceMultiplier: 1.1,
    dominantRegions: ["rajasthan", "himachal", "goa"],
    description: "Travel guides, hidden gems, road trips across India",
  },
  {
    niche: "gaming (BGMI, Free Fire)",
    platforms: ["youtube", "instagram", "shorts"],
    priceMultiplier: 0.9,
    dominantRegions: ["hindi-belt", "maharashtra", "northeast"],
    description: "Mobile gaming livestreams, BGMI/Free Fire gameplay",
  },
  {
    niche: "animation/UI-UX/graphic design (freelancer side)",
    platforms: ["instagram", "x"],
    priceMultiplier: 1.2,
    dominantRegions: ["karnataka", "maharashtra", "telangana", "tamil"],
    description: "Motion design, UI-UX case studies, graphic design portfolio",
  },
]

export const NICHE_COUNT = INDIAN_NICHES.length

export function nicheByName(name: string): NicheEntry | undefined {
  return INDIAN_NICHES.find((n) => n.niche === name)
}

/** All niche names as a flat array. */
export const NICHE_NAMES = INDIAN_NICHES.map((n) => n.niche)

/** Average price multiplier across all niches (for fallback pricing). */
export const AVG_PRICE_MULTIPLIER =
  INDIAN_NICHES.reduce((sum, n) => sum + n.priceMultiplier, 0) /
  INDIAN_NICHES.length