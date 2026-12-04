/**
 * scripts/seed.ts — InfluzWorld seed data generator (Rule #7).
 *
 * Every value is drawn from src/data/seeds pools. No raw Faker names,
 * addresses, or stock photos. City is chosen first (tier-weighted); name
 * region, languages, and bio all derive from that city.
 *
 * Outputs typed seed data for Users, CreatorProfiles, BrandProfiles, and
 * Campaigns. Run with:  npx tsx scripts/seed.ts
 */

import {
  INDIAN_CITIES,
  pickCity,
  type CityPoolEntry,
  type NameRegion,
} from "@/data/seeds"
import {
  NAME_POOL,
  validateRegionData,
  type NamePool,
  type NameGender,
  type RegionNameData,
} from "@/data/seeds/names"
import {
  INDIAN_NICHES,
  NICHE_NAMES,
  nicheByName,
  type NicheEntry,
} from "@/data/seeds"
import {
  generateHandle,
  type HandleFragment,
} from "@/data/seeds"
import {
  FICTIONAL_BRANDS,
  type BrandEntry,
  assertBrandNotBlocked,
} from "@/data/seeds"
import {
  INDIAN_CALENDAR_2026,
  type CalendarEvent,
  type Season,
} from "@/data/seeds"
import {
  BIOS,
  CAMPAIGN_OBJECTIVES,
  REVIEW_COMMENTS,
  NOTIFICATIONS,
  PAYOUT_MESSAGES,
  type CopyTemplate,
} from "@/data/seeds"
import {
  FOLLOWER_TIERS,
  EDITOR_PRICING,
  tierForFollowers,
  estimateAvgViews,
  estimateEngagementRate,
  estimateBasePrice,
  estimateEditorPrice,
  type FollowerTier,
} from "@/data/seeds"
import {
  User,
  CreatorProfile,
  BrandProfile,
  Campaign,
  UserCreateInput,
  CreatorProfileCreateInput,
  BrandProfileCreateInput,
  CampaignCreateInput,
  Platform,
  CreatorAvailability,
} from "@/lib/schemas"
import {
  formatINR,
  formatFollowers,
  formatIst,
  maskEmail,
  maskUpi,
} from "@/lib/format"

// ---------------------------------------------------------------------------
// Seeded RNG
// ---------------------------------------------------------------------------

class SeededRNG {
  private seed: number

  constructor(seed: number) {
    this.seed = seed
  }

  next(): number {
    this.seed = (this.seed * 1664525 + 1013904223) >>> 0
    return this.seed / 0xffffffff
  }

  nextInt(min: number, max: number): number {
    return Math.floor(min + this.next() * (max - min))
  }

  pick<T>(arr: T[]): T {
    return arr[Math.floor(this.next() * arr.length)]
  }

  pickWeighted<T>(items: { value: T; weight: number }[]): T {
    const total = items.reduce((sum, i) => sum + i.weight, 0)
    let threshold = this.next() * total
    for (const item of items) {
      threshold -= item.weight
      if (threshold <= 0) return item.value
    }
    return items[items.length - 1].value
  }

  logNormal(mean: number, sigma: number): number {
    const u1 = 1 - this.next()
    const u2 = 1 - this.next()
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
    return Math.exp(mean + sigma * z)
  }

  normal(mean: number, sigma: number): number {
    const u1 = 1 - this.next()
    const u2 = 1 - this.next()
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
    return mean + sigma * z
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const RNG_SEED = 20261204

function isoDate(daysFromNow: number = 0): string {
  const d = new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000)
  return d.toISOString()
}

function initials(first: string, last: string): string {
  return (first[0] + last[0]).toLowerCase()
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
}

function avatarUrl(first: string, last: string): string {
  const init = initials(first, last)
  return `/demo/avatars/${init}.svg`
}

function thumbnailUrl(niche: string): string {
  return `/demo/thumbnails/${slugify(niche)}.svg`
}

function indianEmail(first: string, last: string, rng: SeededRNG): string {
  const domain = rng.pick(["example.com", "example.org"])
  const local = `${first.toLowerCase()}.${last.toLowerCase()}`
  return `${local}@${domain}`
}

function randPlatforms(rng: SeededRNG): Platform[] {
  const all: Platform[] = ["instagram", "youtube", "shorts", "x"]
  const count = rng.nextInt(1, 4)
  const shuffled = [...all].sort(() => rng.next() - 0.5)
  return shuffled.slice(0, count)
}

function randSkills(niche: NicheEntry, rng: SeededRNG): string[] {
  const skillMap: Record<string, string[]> = {
    "street food and regional cuisine": [
      "food styling",
      "recipe development",
      "street videography",
      "regional language narration",
    ],
    "cricket and IPL": [
      "cricket commentary",
      "match analysis",
      "sports editing",
      "live reaction",
    ],
    "bollywood and OTT commentary": [
      "movie review",
      "OTT breakdown",
      "Bollywood gossip",
      "trailer reaction",
    ],
    "desi fitness and yoga": [
      "yoga instruction",
      "home workout",
      "desi diet planning",
      "fitness motivation",
    ],
    "personal finance and stock market (Hinglish)": [
      "stock market basics",
      "mutual fund explanation",
      "tax saving",
      "Hinglish finance content",
    ],
    "UPSC/JEE/NEET education": [
      "exam prep",
      "subject explanation",
      "study routine",
      "previous year questions",
    ],
    "ethnic wear and wedding": [
      "saree draping",
      "wedding fashion",
      "ethnic wear styling",
      "bridal makeup",
    ],
    "D2C beauty and skincare": [
      "skincare routine",
      "makeup tutorial",
      "product review",
      "acne care",
    ],
    "tech reviews": [
      "smartphone review",
      "gadget unboxing",
      "tech explainer",
      "comparison video",
    ],
    "startup and career": [
      "career advice",
      "startup story",
      "interview prep",
      "resume building",
    ],
    "regional comedy": [
      "comedy sketch",
      "regional humour",
      "dialogue writing",
      "acting",
    ],
    "travel (Himachal, Rajasthan, Goa)": [
      "travel guide",
      "hidden gems",
      "road trip vlog",
      "cultural documentation",
    ],
    "gaming (BGMI, Free Fire)": [
      "mobile gaming",
      "BGMI gameplay",
      "Free Fire gameplay",
      "livestreaming",
    ],
    "animation/UI-UX/graphic design (freelancer side)": [
      "motion design",
      "UI-UX case study",
      "graphic design",
      "motion graphics",
    ],
  }
  const pool = skillMap[niche.niche] ?? ["content creation", "video editing"]
  const count = rng.nextInt(2, pool.length + 1)
  const shuffled = [...pool].sort(() => rng.next() - 0.5)
  return shuffled.slice(0, count)
}

function randBio(city: CityPoolEntry, niche: NicheEntry, rng: SeededRNG): string {
  const template = rng.pick(BIOS).template
  const slots: Record<string, string> = {
    city: city.city,
    niche: niche.niche,
  }
  let result = template
  for (const [key, value] of Object.entries(slots)) {
    result = result.replace(new RegExp(`\\{${key}\\}`, "g"), value)
  }
  return result
}

function randObjective(
  brand: BrandEntry,
  city: CityPoolEntry,
  rng: SeededRNG,
): string {
  const template = rng.pick(CAMPAIGN_OBJECTIVES).template
  const slots: Record<string, string> = {
    brandName: brand.name,
    product: brand.description.split(" ")[0] ?? "product",
    city: city.city,
  }
  let result = template
  for (const [key, value] of Object.entries(slots)) {
    result = result.replace(new RegExp(`\\{${key}\\}`, "g"), value)
  }
  return result
}

function randReviewComment(rng: SeededRNG): string {
  return rng.pick(REVIEW_COMMENTS).template
}

function randNotification(rng: SeededRNG): string {
  return rng.pick(NOTIFICATIONS).template
}

function realisticRating(rng: SeededRNG): number {
  let rating = rng.normal(4.5, 0.25)
  rating = Math.min(5.0, Math.max(3.0, rating))
  return Math.round(rating * 10) / 10
}

function followerCount(rng: SeededRNG): number {
  const raw = rng.logNormal(Math.log(25000), 1.3)
  return Math.min(5000000, Math.max(1000, Math.floor(raw)))
}

interface SeedData {
  users: User[]
  userCreateInputs: UserCreateInput[]
  creators: CreatorProfile[]
  creatorCreateInputs: CreatorProfileCreateInput[]
  brands: BrandProfile[]
  brandCreateInputs: BrandProfileCreateInput[]
  campaigns: Campaign[]
  campaignCreateInputs: CampaignCreateInput[]
  summary: string
}

export function generateSeedData(rng?: SeededRNG): SeedData {
  const r = rng ?? new SeededRNG(RNG_SEED)

  validateRegionData(
    "hindi-belt",
    {
      firstNames: NAME_POOL.firstNames["hindi-belt"],
      surnames: NAME_POOL.surnames["hindi-belt"],
    },
  )

  const users: User[] = []
  const userCreateInputs: UserCreateInput[] = []
  const creators: CreatorProfile[] = []
  const creatorCreateInputs: CreatorProfileCreateInput[] = []
  const brands: BrandProfile[] = []
  const brandCreateInputs: BrandProfileCreateInput[] = []
  const campaigns: Campaign[] = []
  const campaignCreateInputs: CampaignCreateInput[] = []

  const tier2Cities = INDIAN_CITIES.filter((c) => c.tier === "tier2")
  const loginCities: CityPoolEntry[] = [
    tier2Cities.find((c) => c.city === "Indore")!,
    tier2Cities.find((c) => c.city === "Bhopal")!,
    tier2Cities.find((c) => c.city === "Jaipur")!,
  ]

  const loginProfiles: Array<{
    first: string
    last: string
    role: "creator" | "brand"
    city: CityPoolEntry
    niche?: NicheEntry
    brand?: BrandEntry
  }> = [
    {
      first: "Aarav",
      last: "Patel",
      role: "creator",
      city: loginCities[0],
      niche: nicheByName("street food and regional cuisine")!,
    },
    {
      first: "Zoya",
      last: "Khan",
      role: "creator",
      city: loginCities[1],
      niche: nicheByName("personal finance and stock market (Hinglish)")!,
    },
    {
      first: "Raghav",
      last: "Sharma",
      role: "brand",
      city: loginCities[2],
      brand: FICTIONAL_BRANDS.find((b) => b.name === "DesiWeave Threads")!,
    },
  ]

  for (let i = 0; i < loginProfiles.length; i++) {
    const p = loginProfiles[i]
    const region = p.city.nameRegion
    const gender: NameGender = i === 1 ? "female" : "male"
    const first = p.first
    const last = p.last
    const userId = `usr_${String(i + 1).padStart(8, "0")}`
    const email = indianEmail(first, last, r)
    const passwordHash = "$2b$10$synthetic.hash.placeholder"
    const role: "creator" | "brand" = p.role

    const user: User = {
      id: userId,
      email,
      passwordHash,
      role,
      displayName: `${first} ${last}`,
      avatarUrl: avatarUrl(first, last) ?? undefined,
      createdAt: isoDate(-30 - i * 10),
      lastLoginAt: isoDate(-1 - i),
    }
    users.push(user)

    userCreateInputs.push({
      email,
      passwordHash,
      role,
      displayName: `${first} ${last}`,
      avatarUrl: user.avatarUrl ?? undefined,
    })

    if (role === "creator" && p.niche) {
      const niche = p.niche
      const skills = randSkills(niche, r)
      const followers = followerCount(r)
      const tier = tierForFollowers(followers)
      const avgViews = estimateAvgViews(followers, () => r.next())
      const engagementRate = estimateEngagementRate(followers, () => r.next())
      const basePrice = estimateBasePrice(followers, niche.priceMultiplier, () =>
        r.next(),
      )
      const priceBandInr = {
        min: Math.round(basePrice * 0.8),
        max: Math.round(basePrice * 1.2),
      }
      const platforms = randPlatforms(r).map((platform) => ({
        platform,
        handle: generateHandle(first, region, {
          rng: () => r.next(),
        }),
        followers,
        avgViews,
        engagementRate,
      }))
      const ratingAvg = realisticRating(r)
      const ratingCount = r.nextInt(15, 200)
      const completedProjects = r.nextInt(10, 150)
      const bio = randBio(p.city, niche, r)

      const creator: CreatorProfile = {
        id: `crt_${String(i + 1).padStart(8, "0")}`,
        userId,
        handle: generateHandle(first, region, {
          rng: () => r.next(),
        }),
        niches: [niche.niche],
        skills,
        city: p.city.city,
        state: p.city.state,
        languages: p.city.primaryLanguages,
        platforms,
        priceBandInr,
        ratingAvg,
        ratingCount,
        completedProjects,
        availability: "available",
        bio,
        portfolio: [],
        verified: i === 0,
        joinedAt: isoDate(-30 - i * 10),
      }
      creators.push(creator)

      creatorCreateInputs.push({
        userId,
        handle: creator.handle,
        niches: creator.niches,
        skills: creator.skills,
        city: creator.city,
        state: creator.state,
        languages: creator.languages,
        platforms: creator.platforms,
        priceBandInr: creator.priceBandInr,
        bio: creator.bio ?? undefined,
        portfolio: creator.portfolio,
      })
    }

    if (role === "brand" && p.brand) {
      const brand = p.brand
      assertBrandNotBlocked(brand.name)
      const companySize = r.pick(["1-10", "11-50", "51-200", "201-500"]) as
        | "1-10"
        | "11-50"
        | "51-200"
        | "201-500"
      const brandProfile: BrandProfile = {
        id: `brd_${String(i + 1).padStart(8, "0")}`,
        userId,
        companyName: brand.name,
        industry: brand.industry,
        city: p.city.city,
        companySize,
        monthlyBudgetBandInr: brand.monthlyBudgetBandInr,
        website: `https://www.${slugify(brand.name)}.example.com`,
        logoUrl: undefined,
        verified: true,
        description: brand.description,
      }
      brands.push(brandProfile)

      brandCreateInputs.push({
        userId,
        companyName: brandProfile.companyName,
        industry: brandProfile.industry,
        city: brandProfile.city,
        companySize: brandProfile.companySize,
        monthlyBudgetBandInr: brandProfile.monthlyBudgetBandInr,
        website: brandProfile.website,
        description: brandProfile.description ?? undefined,
      })
    }
  }

  const numAdditionalCreators = 25
  for (let i = 0; i < numAdditionalCreators; i++) {
    const city = pickCity(() => r.next())
    const region = city.nameRegion
    const gender: NameGender = r.next() < 0.5 ? "male" : "female"
    const firstNames = NAME_POOL.firstNames[region][gender]
    const surnames = NAME_POOL.surnames[region]
    const first = r.pick(firstNames)
    const last = r.pick(surnames)
    const userId = `usr_${String(i + 100).padStart(8, "0")}`
    const email = indianEmail(first, last, r)

    const user: User = {
      id: userId,
      email,
      passwordHash: "$2b$10$synthetic.hash.placeholder",
      role: "creator",
      displayName: `${first} ${last}`,
      avatarUrl: avatarUrl(first, last) ?? undefined,
      createdAt: isoDate(-r.nextInt(5, 120)),
      lastLoginAt: isoDate(-r.nextInt(0, 7)),
    }
    users.push(user)

    const niche = r.pick(INDIAN_NICHES)
    const skills = randSkills(niche, r)
    const followers = followerCount(r)
    const tier = tierForFollowers(followers)
    const avgViews = estimateAvgViews(followers, () => r.next())
    const engagementRate = estimateEngagementRate(followers, () => r.next())
    const basePrice = estimateBasePrice(followers, niche.priceMultiplier, () =>
      r.next(),
    )
    const priceBandInr = {
      min: Math.round(basePrice * 0.8),
      max: Math.round(basePrice * 1.2),
    }
    const platforms = randPlatforms(r).map((platform) => ({
      platform,
      handle: generateHandle(first, region, {
        nicheSuffix: niche.niche,
        rng: () => r.next(),
      }),
      followers,
      avgViews,
      engagementRate,
    }))
    const ratingAvg = realisticRating(r)
    const ratingCount = r.nextInt(5, 300)
    const completedProjects = r.nextInt(0, 200)
    const bio = randBio(city, niche, r)

    const creator: CreatorProfile = {
      id: `crt_${String(i + 100).padStart(8, "0")}`,
      userId,
      handle: generateHandle(first, region, {
        nicheSuffix: niche.niche,
        rng: () => r.next(),
      }),
      niches: [niche.niche],
      skills,
      city: city.city,
      state: city.state,
      languages: city.primaryLanguages,
      platforms,
      priceBandInr,
      ratingAvg,
      ratingCount,
      completedProjects,
      availability: r.pick(["available", "busy"]),
      bio,
      portfolio: [],
      verified: ratingAvg >= 4.7 && completedProjects > 50,
      joinedAt: isoDate(-r.nextInt(5, 120)),
    }
    creators.push(creator)

    creatorCreateInputs.push({
      userId,
      handle: creator.handle,
      niches: creator.niches,
      skills: creator.skills,
      city: creator.city,
      state: creator.state,
      languages: creator.languages,
      platforms: creator.platforms,
      priceBandInr: creator.priceBandInr,
      bio: creator.bio ?? undefined,
      portfolio: creator.portfolio,
    })

    userCreateInputs.push({
      email: user.email,
      passwordHash: user.passwordHash,
      role: user.role,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl ?? undefined,
    })
  }

  const brandUsers: User[] = []
  for (let i = 0; i < 12; i++) {
    const brandEntry = r.pick(FICTIONAL_BRANDS)
    assertBrandNotBlocked(brandEntry.name)
    const userId = `usr_${String(i + 200).padStart(8, "0")}`
    const email = `hello.${slugify(brandEntry.name)}@example.org`

    const user: User = {
      id: userId,
      email,
      passwordHash: "$2b$10$synthetic.hash.placeholder",
      role: "brand",
      displayName: brandEntry.name,
      avatarUrl: undefined,
      createdAt: isoDate(-r.nextInt(5, 120)),
      lastLoginAt: isoDate(-r.nextInt(0, 7)),
    }
    users.push(user)
    brandUsers.push(user)

    const brandProfile: BrandProfile = {
      id: `brd_${String(i + 100).padStart(8, "0")}`,
      userId,
      companyName: brandEntry.name,
      industry: brandEntry.industry,
      city: brandEntry.city,
      companySize: r.pick([
        "1-10",
        "11-50",
        "51-200",
        "201-500",
      ]) as "1-10" | "11-50" | "51-200" | "201-500",
      monthlyBudgetBandInr: brandEntry.monthlyBudgetBandInr,
      website: `https://www.${slugify(brandEntry.name)}.example.com`,
      logoUrl: undefined,
      verified: brandEntry.tier === "platinum",
      description: brandEntry.description,
    }
    brands.push(brandProfile)

    brandCreateInputs.push({
      userId,
      companyName: brandProfile.companyName,
      industry: brandProfile.industry,
      city: brandProfile.city,
      companySize: brandProfile.companySize,
      monthlyBudgetBandInr: brandProfile.monthlyBudgetBandInr,
      website: brandProfile.website,
      description: brandProfile.description ?? undefined,
    })
  }

  const brandPool = brands
  for (let i = 0; i < 15; i++) {
    const brand = r.pick(brandPool)
    const brandCity = INDIAN_CITIES.find((c) => c.city === brand.city)
    const campaignCity = brandCity ?? pickCity(() => r.next())
    const niche = r.pick(INDIAN_NICHES)
    const platforms = randPlatforms(r)
    const template = r.pick(CAMPAIGN_OBJECTIVES).template
    const objective = template
      .replace(/\{brandName\}/g, brand.companyName)
      .replace(/\{product\}/g, brand.description?.split(" ")[0] ?? "product")
      .replace(/\{city\}/g, campaignCity.city)
    const budgetInr = r.nextInt(150000, 2000000)
    const deadline = isoDate(r.nextInt(14, 90))
    const status = r.pick([
      "draft",
      "open",
      "in_progress",
      "completed",
    ]) as "draft" | "open" | "in_progress" | "completed"
    const deliverables = [
      { type: "Instagram Reel", count: r.nextInt(1, 3) },
      { type: "YouTube Short", count: r.nextInt(1, 2) },
    ]
    const followerRange = {
      min: 5000,
      max: 500000,
    }

    const campaign: Campaign = {
      id: `cmp_${String(i + 1).padStart(8, "0")}`,
      brandId: brand.id,
      title: `${brand.companyName} × ${niche.niche} Campaign`,
      niche: niche.niche,
      platforms,
      objective,
      deliverables,
      budgetInr,
      deadline,
      status,
      brief: {
        objective,
        deliverables: deliverables.map((d) => d.type),
        hooks: [
          "hook thoda slow hai, pehle 2 sec mein product dikhao",
          "festive vibe aur strong chahiye",
        ],
        tone: "desi, Hinglish, energetic",
      },
      followerRange,
      applicantsCount: r.nextInt(0, 25),
      createdAt: isoDate(-r.nextInt(1, 60)),
    }
    campaigns.push(campaign)

    campaignCreateInputs.push({
      brandId: campaign.brandId,
      title: campaign.title,
      niche: campaign.niche,
      platforms: campaign.platforms,
      objective: campaign.objective,
      deliverables: campaign.deliverables,
      budgetInr: campaign.budgetInr,
      deadline: campaign.deadline,
      brief: campaign.brief,
      followerRange: campaign.followerRange,
    })
  }

  const tierCounts: Record<string, number> = {}
  for (const c of creators) {
    const avgFollowers =
      c.platforms.reduce((sum, p) => sum + p.followers, 0) /
      c.platforms.length
    const tier = tierForFollowers(avgFollowers)
    tierCounts[tier.label] = (tierCounts[tier.label] ?? 0) + 1
  }

  const summary = `
Seed data generated (${new Date().toISOString()}):
  Users:        ${users.length}
  Creators:     ${creators.length}  (${JSON.stringify(tierCounts)})
  Brands:       ${brands.length}
  Campaigns:    ${campaigns.length}
  Tier-2 login: 3 (Indore, Bhopal, Jaipur)
  RNG seed:     ${RNG_SEED}
`.trim()

  return {
    users,
    userCreateInputs,
    creators,
    creatorCreateInputs,
    brands,
    brandCreateInputs,
    campaigns,
    campaignCreateInputs,
    summary,
  }
}

if (typeof window === "undefined") {
  const data = generateSeedData()
  console.log(data.summary)

  console.log("\nSample emails (safety: example.com/example.org only):")
  for (const u of data.users.slice(0, 5)) {
    console.log(`  ${u.email} (masked: ${maskEmail(u.email)})`)
  }

  console.log("\nSample creators:")
  for (const c of data.creators.slice(0, 3)) {
    const totalFollowers = c.platforms.reduce((s, p) => s + p.followers, 0)
    console.log(
      `  ${c.handle} | ${c.city} | ${formatFollowers(totalFollowers)} | ₹${formatINR(c.priceBandInr.min).replace("/hr", "")}-${formatINR(c.priceBandInr.max)} | ⭐${c.ratingAvg}`,
    )
  }

  console.log("\nSample brands:")
  for (const b of data.brands.slice(0, 3)) {
    console.log(`  ${b.companyName} | ${b.city} | ${b.industry}`)
  }

  console.log("\nSample campaigns:")
  for (const c of data.campaigns.slice(0, 3)) {
    console.log(
      `  ${c.title} | ${c.niche} | ₹${formatINR(c.budgetInr)} | ${c.status}`,
    )
  }
}