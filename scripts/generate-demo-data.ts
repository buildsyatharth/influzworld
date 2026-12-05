/**
 * scripts/generate-demo-data.ts — Deterministic demo data generator.
 *
 * Produces src/data/demo/{users,creators,editors,brands}.json using
 * @faker-js/faker (en_IN locale) with a FIXED seed and bcryptjs password hashes.
 * Every row is parsed through Zod schemas from src/lib/schemas.ts before writing.
 *
 * Run:  npx tsx scripts/generate-demo-data.ts
 *       npm run generate:data
 *
 * Determinism: fakerEN_IN.seed(DEMO_SEED) locks the random stream. All faker
 * calls occur in a fixed order. JSON is written with stable 2-space indentation.
 * Running twice produces byte-identical files.
 */

import { fakerEN_IN } from "@faker-js/faker";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";

import {
  UserSchema,
  CreatorProfileSchema,
  EditorProfileSchema,
  BrandProfileSchema,
  CampaignSchema,
  CampaignStatusSchema,
  AssignmentSchema,
  AssignmentStatusSchema,
  MediaAssetSchema,
  ReviewCommentSchema,
  PayoutRecordSchema,
  NotificationSchema,
  LoginEventSchema,
  MetricsDailySchema,
  ShowcaseSchema,
  GenZPromptSchema,
  CampaignBriefSchema,
  type Campaign,
  type CampaignStatus,
  type Assignment,
  type AssignmentStatus,
  type MediaAsset,
  type MediaAssetKind,
  type ReviewComment,
  type PayoutRecord,
  type PayoutStatus,
  type Notification,
  type LoginEvent,
  type MetricsDaily,
  type Showcase,
  type GenZPrompt,
  type AssignmentStatusHistory,
  type CreatorProfile,
  type EditorProfile,
  type BrandProfile,
  type User,
} from "@/lib/schemas";
import { splitPayout } from "@/lib/payout";
import {
  COPY_POOL,
  CAMPAIGN_OBJECTIVES,
  REVIEW_COMMENTS,
  NOTIFICATIONS,
  PAYOUT_MESSAGES,
  INDIAN_CITIES as SEED_CITIES,
  citiesByTier,
  NAME_POOL,
  FICTIONAL_BRANDS,
  assertBrandNotBlocked,
  tierForFollowers,
  type BrandEntry,
  type CopyTemplate,
  type CopySlotValues,
  type CityTier,
  type NameRegion,
} from "@/data/seeds";

// ---------------------------------------------------------------------------
// Deterministic seed
// ---------------------------------------------------------------------------

const DEMO_SEED = 20261204;
fakerEN_IN.seed(DEMO_SEED);

// ---------------------------------------------------------------------------
// Fixed password hash (deterministic salt => byte-identical output)
// ---------------------------------------------------------------------------

// bcrypt salts are random per call. Pin a fixed salt so every run writes the
// same hash for the same password, keeping generated files byte-identical.
const FIXED_SALT = "$2b$10$abcdefghijklmnopqrstuv";
function hashPassword(password: string): string {
  return bcrypt.hashSync(password, FIXED_SALT);
}

const LOGIN_PASSWORD_HASH = hashPassword("password123");

// ---------------------------------------------------------------------------
// Curated Indian data pools
// ---------------------------------------------------------------------------

// Indian cities come from the curated seed pool (src/data/seeds/cities.ts) so
// city, tier, nameRegion, and languages stay in sync across generator, UI, and
// validators. SEED_CITIES covers 28 cities across tiers 1-3.

const CREATOR_NICHES = [
  "animation", "UI/UX", "graphic design", "reels", "tech", "fashion",
  "food", "fitness", "finance", "travel", "gaming", "education",
] as const;

const EDITOR_TOOLS = ["Premiere Pro", "DaVinci Resolve", "CapCut", "After Effects"];
const EDITOR_SPECIALTIES = ["reels", "long-form", "motion graphics", "color grading"];

const BRAND_INDUSTRIES = [
  "beverage", "ayurveda", "ethnic-wear", "nutrition", "ev-accessories",
  "edtech", "fintech", "jewellery", "fashion", "food", "beauty",
  "personal-care", "sports", "travel", "home-decor",
];

const LANGUAGES_POOL = [
  "Hindi", "English", "Marathi", "Tamil", "Telugu", "Bengali",
  "Gujarati", "Kannada", "Malayalam", "Punjabi", "Urdu", "Rajasthani",
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function isoDate(offsetDays: number): string {
  // Fixed base date => deterministic timestamps across runs
  const base = new Date("2026-12-01T00:00:00.000Z").getTime();
  return new Date(base + offsetDays * 24 * 60 * 60 * 1000).toISOString();
}

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

function shuffle<T>(arr: readonly T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = fakerEN_IN.number.int({ min: 0, max: i });
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function pickOne<T>(arr: readonly T[]): T {
  return arr[fakerEN_IN.number.int({ min: 0, max: arr.length - 1 })];
}

function pickSome<T>(arr: readonly T[], min: number, max: number): T[] {
  return shuffle(arr).slice(0, fakerEN_IN.number.int({ min, max }));
}

function uniqueEmail(base: string, used: Set<string>): string {
  let email = base;
  let i = 1;
  const [local, domain] = base.split("@");
  while (used.has(email)) {
    email = `${local}${i}@${domain}`;
    i++;
  }
  used.add(email);
  return email;
}

function thumbnailUrl(index: number): string {
  return `https://picsum.photos/seed/demo-${index}/400/300`;
}

function avatarUrl(index: number): string {
  return `https://picsum.photos/seed/demo-avatar-${index}/200/200`;
}

// Follower tiers mapped to price bands (INR per reel/post), matching the
// pricing assumptions in src/data/seeds/pricing.ts.
function priceBandForFollowers(followers: number): { min: number; max: number } {
  if (followers < 10_000) return { min: 2000, max: 8000 };
  if (followers < 50_000) return { min: 8000, max: 25_000 };
  if (followers < 250_000) return { min: 25_000, max: 75_000 };
  if (followers < 1_000_000) return { min: 75_000, max: 200_000 };
  return { min: 200_000, max: 1_500_000 };
}

function ratingInRange(min: number, max: number): number {
  return Math.round(
    (fakerEN_IN.number.float({ min, max }) * 10),
  ) / 10;
}

// ---------------------------------------------------------------------------
// User generation (45 users)
// ---------------------------------------------------------------------------

const USER_COUNT = 45;

const FIXED_ACCOUNTS = [
  { email: "alex@example.com", role: "freelancer", displayName: "Alex Kumar" },
  { email: "jordan@example.com", role: "creator", displayName: "Jordan Mehta" },
  { email: "sam@example.com", role: "brand", displayName: "Sam Agarwal" },
] as const;

const ADMIN_ACCOUNT = {
  email: "admin@example.com",
  role: "admin",
  displayName: "Admin User",
};

/**
 * Assigns each random user a seed-pool city so that:
 *   - the profile-level city tier mix lands at ~40/45/15 (tier1/tier2/tier3)
 *   - display names are drawn from that city's nameRegion pool
 *
 * Users 4-17 (ids usr_00000005..usr_00000018) and 30-31 (ids usr_00000035,
 * usr_00000036) hold two profiles each (creator+brand / creator+editor), so
 * they carry weight 2 in the tier-mix ledger. Fixed login accounts (indices 0-3)
 * get no city here; their profiles default to Mumbai and are exempt from the
 * name-region realism check (pre-seeded logins, not seed-pool draws).
 */
function assignUserCities(): Map<string, { city: string; nameRegion: NameRegion; tier: CityTier }> {
  const randomUserIds = Array.from({ length: 41 }, (_, i) => `usr_${String(i + 5).padStart(8, "0")}`); // usr_00000005..usr_00000045
  const doubleProfileUsers = new Set([
    ...Array.from({ length: 14 }, (_, i) => `usr_${String(i + 5).padStart(8, "0")}`), // usr_00000005..usr_00000018
    `usr_${String(35).padStart(8, "0")}`, // usr_00000035
    `usr_${String(36).padStart(8, "0")}`, // usr_00000036
  ]);

  // Targets sum to 57 = total weight of city-having users
  // (41 random users + 16 extra profile slots from double-profiled users).
  const targets: Record<CityTier, number> = { tier1: 23, tier2: 26, tier3: 8 };
  const rem = { ...targets };
  const assignment = new Map<string, { city: string; nameRegion: NameRegion; tier: CityTier }>();

  // Double-profiled users first (weight 2), then singles (weight 1), ascending id order.
  const ordered = [...randomUserIds].sort((a, b) => {
    const wa = doubleProfileUsers.has(a) ? 0 : 1;
    const wb = doubleProfileUsers.has(b) ? 0 : 1;
    if (wa !== wb) return wa - wb;
    return a < b ? -1 : a > b ? 1 : 0;
  });
  for (const userId of ordered) {
    const w = doubleProfileUsers.has(userId) ? 2 : 1;
    let chosen: CityTier | null = null;
    for (const tier of ["tier1", "tier2", "tier3"] as CityTier[]) {
      if (rem[tier] >= w) {
        chosen = tier;
        break;
      }
    }
    if (!chosen) throw new Error(`City assignment capacity exhausted for ${userId}`);
    rem[chosen] -= w;
    const city = pickOne(citiesByTier(chosen));
    assignment.set(userId, { city: city.city, nameRegion: city.nameRegion, tier: chosen });
  }
  return assignment;
}

function drawName(region: NameRegion, usedNames: Set<string>): string {
  const gender = pickOne(["male", "female"]) as NameGender;
  let displayName = `${pickOne(NAME_POOL.firstNames[region][gender])} ${pickOne(NAME_POOL.surnames[region])}`;
  let attempts = 0;
  while (usedNames.has(displayName) && attempts < 50) {
    const g2 = pickOne(["male", "female"]) as NameGender;
    displayName = `${pickOne(NAME_POOL.firstNames[region][g2])} ${pickOne(NAME_POOL.surnames[region])}`;
    attempts += 1;
  }
  if (usedNames.has(displayName)) {
    displayName = `${displayName} ${attempts + 1}`;
  }
  usedNames.add(displayName);
  return displayName;
}

function generateUsers() {
  const users: Array<{
    id: string;
    email: string;
    passwordHash: string;
    role: string;
    displayName: string;
    avatarUrl: string | null;
    createdAt: string;
    lastLoginAt: string | null;
    city?: string;
    nameRegion?: NameRegion;
  }> = [];
  const usedEmails = new Set<string>();
  const usedNames = new Set<string>();
  for (const acc of FIXED_ACCOUNTS) usedNames.add(acc.displayName);
  usedNames.add(ADMIN_ACCOUNT.displayName);

  const cityAssignments = assignUserCities();

  // --- Fixed login accounts (indices 0-2) ---
  for (let i = 0; i < FIXED_ACCOUNTS.length; i++) {
    const acc = FIXED_ACCOUNTS[i];
    users.push({
      id: `usr_${String(i + 1).padStart(8, "0")}`,
      email: acc.email,
      passwordHash: LOGIN_PASSWORD_HASH,
      role: acc.role,
      displayName: acc.displayName,
      avatarUrl: avatarUrl(i),
      createdAt: isoDate(-120 - i * 10),
      lastLoginAt: isoDate(-i - 1),
    });
  }

  // --- Admin (index 3) ---
  users.push({
    id: `usr_${String(4).padStart(8, "0")}`,
    email: ADMIN_ACCOUNT.email,
    passwordHash: LOGIN_PASSWORD_HASH,
    role: ADMIN_ACCOUNT.role,
    displayName: ADMIN_ACCOUNT.displayName,
    avatarUrl: avatarUrl(4),
    createdAt: isoDate(-150),
    lastLoginAt: isoDate(-2),
  });

  // --- Remaining 41 users spread across roles (indices 4-44) ---
  // Role distribution: creator 14, editor 10, brand 13, freelancer 4 = 41
  const rolePool = [
    ...Array(14).fill("creator"),
    ...Array(10).fill("editor"),
    ...Array(13).fill("brand"),
    ...Array(4).fill("freelancer"),
  ];
  const shuffledRoles = shuffle(rolePool);

  for (let i = 0; i < 41; i++) {
    const role = shuffledRoles[i];
    const userId = `usr_${String(i + 5).padStart(8, "0")}`;
    const assignment = cityAssignments.get(userId)!;
    const displayName = drawName(assignment.nameRegion, usedNames);
    const email = uniqueEmail(`${displayName.split(" ")[0].toLowerCase()}.${displayName.split(" ").pop()!.toLowerCase()}@example.com`, usedEmails);

    users.push({
      id: userId,
      email,
      passwordHash: LOGIN_PASSWORD_HASH,
      role,
      displayName,
      avatarUrl: avatarUrl(i + 5),
      createdAt: isoDate(-fakerEN_IN.number.int({ min: 5, max: 120 })),
      lastLoginAt: isoDate(-fakerEN_IN.number.int({ min: 0, max: 7 })),
      city: assignment.city,
      nameRegion: assignment.nameRegion,
    });
  }

  return users;
}

type NameGender = "male" | "female";

// ---------------------------------------------------------------------------
// Creator profile generation (30 creators)
// ---------------------------------------------------------------------------

type RawUser = {
  id: string;
  email: string;
  passwordHash: string;
  role: string;
  displayName: string;
  avatarUrl: string | null;
  createdAt: string;
  lastLoginAt: string | null;
  // Temp fields used while wiring profiles to seed-pool cities; stripped by Zod
  // before writing (not part of UserSchema).
  city?: string;
  nameRegion?: NameRegion;
};

function generatePlatforms(
  followers: number,
  baseHandle: string,
  platformIndex: number,
): Array<{
  platform: string;
  handle: string;
  followers: number;
  avgViews: number;
  engagementRate: number;
}> {
  const platformCount = fakerEN_IN.number.int({ min: 1, max: 3 });
  const platforms = shuffle(["instagram", "youtube", "shorts", "x"]).slice(
    0,
    platformCount,
  );
  const avgViews = Math.floor(followers * fakerEN_IN.number.float({ min: 0.15, max: 0.55 }));

  return platforms.map((platform, idx) => {
    const platformFollowers = Math.floor(
      followers * fakerEN_IN.number.float({ min: 0.7, max: 1.0 }),
    );
    // Engagement rate falls as followers rise (nano 5-10% -> macro 2-4%),
    // matching src/data/seeds/pricing.ts.
    const tier = tierForFollowers(platformFollowers);
    const engagementRate = Math.round(
      (tier.engagementRateMin +
        fakerEN_IN.number.float({ min: 0, max: 1 }) * (tier.engagementRateMax - tier.engagementRateMin)) *
        10000,
    ) / 10000;
    return {
      platform,
      handle: `@${baseHandle}${platformIndex > 0 || idx > 0 ? `_${platform}` : ""}`,
      followers: platformFollowers,
      avgViews: Math.floor(platformFollowers * fakerEN_IN.number.float({ min: 0.15, max: 0.55 })),
      engagementRate,
    };
  });
}

function generatePortfolio(
  niche: string,
  startIndex: number,
): Array<{ title: string; thumbnailUrl: string; link: string }> {
  const count = fakerEN_IN.number.int({ min: 3, max: 6 });
  const portfolioTitles = [
    "Brand Identity Refresh", "Product Launch Reel", "Festive Campaign",
    "Minimal UI Kit", "Motion Graphics Showreel", "Street Food Vlog",
    "Tech Review Series", "Fitness Transformation", "Travel Diaries",
    "Finance Explainer", "Gaming Highlights", "Education Workshop",
  ];
  return shuffle(portfolioTitles).slice(0, count).map((title, i) => ({
    title,
    thumbnailUrl: thumbnailUrl(startIndex * 10 + i),
    link: `https://picsum.photos/seed/demo-portfolio-${startIndex}-${i}/800/600`,
  }));
}

function generateCreators(users: RawUser[]) {
  // Creator profiles link to these user indices: [1] + [4..32] => 30 users
  const creatorUserIds: string[] = [
    users[1].id, // jordan (fixed creator login)
    ...users.slice(4, 33).map((u) => u.id),
  ];

  const creators: Array<{
    id: string;
    userId: string;
    handle: string;
    niches: string[];
    skills: string[];
    city: string;
    state: string;
    languages: string[];
    platforms: Array<{
      platform: string;
      handle: string;
      followers: number;
      avgViews: number;
      engagementRate: number;
    }>;
    priceBandInr: { min: number; max: number };
    ratingAvg: number;
    ratingCount: number;
    completedProjects: number;
    availability: string;
    bio: string | null;
    portfolio: Array<{ title: string; thumbnailUrl: string; link: string }>;
    verified: boolean;
    joinedAt: string;
  }> = [];

  for (let i = 0; i < creatorUserIds.length; i++) {
    const userId = creatorUserIds[i];
    const isJordan = i === 0;
    const user = users.find((u) => u.id === userId)!;
    const cityPoolEntry = SEED_CITIES.find((c) => c.city === (user.city ?? "Mumbai"))!;
    const niche = pickOne(CREATOR_NICHES);
    const totalFollowers = fakerEN_IN.number.int({ min: 3000, max: 900_000 });
    const platforms = generatePlatforms(totalFollowers, `creator_${i + 1}`, i);
    // Price off the creator's top-platform reach so price band and follower
    // tier always move together (validator tiers on max platform followers).
    const maxReach = Math.max(...platforms.map((p) => p.followers));
    const priceBand = priceBandForFollowers(maxReach);

    const skills = pickSome(
      ["video editing", "storytelling", "content strategy", "branding", "motion graphics", "photography", "copywriting", "community management"],
      3,
      6,
    );

    const languages = pickSome(cityPoolEntry.primaryLanguages, 1, 3);
    if (!languages.includes("English")) languages.push("English");

    const handle = isJordan
      ? "jordan_creates"
      : (() => {
          const base = `${slugify(users.find((u) => u.id === userId)!.displayName)}_${pickOne([
            "creates",
            "shoots",
            "reels",
            "edits",
          ])}`;
          return base.length > 32 ? base.slice(0, 32).replace(/[._-]$/, "") : base;
        })();

    const creator = {
      id: `crt_${String(i + 1).padStart(8, "0")}`,
      userId,
      handle,
      niches: [niche],
      skills,
      city: cityPoolEntry.city,
      state: cityPoolEntry.state,
      languages,
      platforms,
      priceBandInr: priceBand,
      ratingAvg: isJordan ? 4.8 : ratingInRange(3.8, 5.0),
      ratingCount: isJordan ? 214 : fakerEN_IN.number.int({ min: 8, max: 300 }),
      completedProjects: isJordan ? 156 : fakerEN_IN.number.int({ min: 0, max: 200 }),
      availability: fakerEN_IN.helpers.arrayElement(["available", "busy"]),
      bio: `${niche} creator based in ${cityPoolEntry.city}. ${fakerEN_IN.lorem.sentence()}`,
      portfolio: generatePortfolio(niche, i),
      verified: isJordan || fakerEN_IN.datatype.boolean({ probability: 0.2 }),
      joinedAt: isoDate(-fakerEN_IN.number.int({ min: 5, max: 120 })),
    };
    creators.push(creator);
  }

  return { creators, creatorUserIds };
}

// ---------------------------------------------------------------------------
// Editor profile generation (15 editors)
// ---------------------------------------------------------------------------

function generateEditors(users: RawUser[]) {
  // Editor profiles link to these user indices: [0, 30, 31] + [33..44] => 15 users
  // Index 0 = alex (fixed freelancer/editor login)
  const editorUserIds: string[] = [
    users[0].id,
    users[30].id,
    users[31].id,
    ...users.slice(33, 45).map((u) => u.id),
  ];

  const editors: Array<{
    id: string;
    userId: string;
    tools: string[];
    specialties: string[];
    turnaroundHours: number;
    pricePerReelInr: number;
    ratingAvg: number;
    completedJobs: number;
    city: string;
    portfolio: Array<{ title: string; thumbnailUrl: string; link: string }>;
  }> = [];

  const editorTitles = [
    "Reel Editing Masterclass", "Color Grading Showreel", "Motion Graphics Reel",
    "Long-form Documentary Cut", "Social Media Ad Edit", "Wedding Film Edit",
    "Corporate Promo Edit", "Music Video Edit", "YouTube Video Edit",
    "Short-form Content Reel", "Brand Story Edit", "Event Highlight Reel",
  ];

  for (let i = 0; i < editorUserIds.length; i++) {
    const userId = editorUserIds[i];
    const isAlex = i === 0;
    const user = users.find((u) => u.id === userId)!;
    const cityPoolEntry = SEED_CITIES.find((c) => c.city === (user.city ?? "Mumbai"))!;
    const tools = pickSome(EDITOR_TOOLS, 2, 4);
    const specialties = pickSome(EDITOR_SPECIALTIES, 1, 3);
    const turnaroundHours = fakerEN_IN.number.int({ min: 12, max: 96 });
    const pricePerReelInr = fakerEN_IN.number.int({ min: 500, max: 6000 });

    const editor = {
      id: `edt_${String(i + 1).padStart(8, "0")}`,
      userId,
      tools,
      specialties,
      turnaroundHours,
      pricePerReelInr,
      ratingAvg: isAlex ? 4.9 : ratingInRange(3.8, 5.0),
      completedJobs: isAlex ? 89 : fakerEN_IN.number.int({ min: 5, max: 150 }),
      city: cityPoolEntry.city,
      portfolio: shuffle(editorTitles).slice(0, 3).map((title, idx) => ({
        title,
        thumbnailUrl: thumbnailUrl(100 + i * 10 + idx),
        link: `https://picsum.photos/seed/demo-editor-${i}-${idx}/800/600`,
      })),
    };
    editors.push(editor);
  }

  return { editors, editorUserIds };
}

// ---------------------------------------------------------------------------
// Brand profile generation (15 brands)
// ---------------------------------------------------------------------------

function generateBrands(users: RawUser[]) {
  // Brand profiles link to these user indices: [2] + [4..17] => 15 users
  // Index 2 = sam (fixed brand login)
  const brandUserIds: string[] = [
    users[2].id,
    ...users.slice(4, 18).map((u) => u.id),
  ];

  const brands: Array<{
    id: string;
    userId: string;
    companyName: string;
    industry: string;
    city: string;
    companySize: string;
    monthlyBudgetBandInr: { min: number; max: number };
    website: string | null;
    logoUrl: string | null;
    verified: boolean;
    description: string | null;
  }> = [];

  const brandDescriptors = [
    "crafted with care for modern Indian households",
    "built for the next generation of Indian consumers",
    "rooted in tradition, designed for today",
    "bringing regional flavors to every doorstep",
    "sustainable, ethical, and proudly Indian",
    "making everyday life better, one product at a time",
    "where heritage meets innovation",
    "your trusted partner in everyday essentials",
  ];

  for (let i = 0; i < brandUserIds.length; i++) {
    const userId = brandUserIds[i];
    const isSam = i === 0;
    const user = users.find((u) => u.id === userId)!;
    const cityPoolEntry = SEED_CITIES.find((c) => c.city === (user.city ?? "Mumbai"))!;
    const industry = pickOne(BRAND_INDUSTRIES);
    const budgetMin = fakerEN_IN.number.int({ min: 150_000, max: 500_000 });
    const budgetMax = budgetMin + fakerEN_IN.number.int({ min: 100_000, max: 1_000_000 });
    const companySize = fakerEN_IN.helpers.arrayElement([
      "1-10", "11-50", "51-200", "201-500", "501+",
    ]);

    const slug = slugify(
      isSam ? "DesiWeave Threads" : `${companySize}-${industry}-${cityPoolEntry.city}`,
    );

    const brand = {
      id: `brd_${String(i + 1).padStart(8, "0")}`,
      userId,
      companyName: isSam
        ? "DesiWeave Threads"
        : `${fakerEN_IN.company.name()} ${pickOne(["Labs", "Works", "Co.", "Studio", "India"])}`,
      industry,
      city: cityPoolEntry.city,
      companySize,
      monthlyBudgetBandInr: { min: budgetMin, max: budgetMax },
      website: `https://www.${slug}.example.com`,
      logoUrl: `https://picsum.photos/seed/demo-logo-${slug}/200/200`,
      verified: isSam || fakerEN_IN.datatype.boolean({ probability: 0.25 }),
      description: `${pickOne(brandDescriptors)}. ${fakerEN_IN.lorem.sentence()}`,
    };
    brands.push(brand);
  }

  return { brands, brandUserIds };
}

// ---------------------------------------------------------------------------
// Part B: Campaigns, Assignments, Media Assets, Reviews, Payouts, Notifications
//
// Transactional demo data layered on top of the Part-A master data
// (users, creators, editors, brands). Every foreign key resolves to a Part-A
// row and every row is validated through Zod before writing.
// ---------------------------------------------------------------------------

// Fixed "demo today" constant. All deadlines are expressed relative to this
// date and follow the Indian marketing calendar for 2026 (src/data/seeds/calendar.ts).
const DEMO_TODAY = new Date(Date.UTC(2026, 11, 4, 10, 0, 0)); // 2026-12-04

const CAMPAIGN_COUNT = 30;
const ASSIGNMENT_COUNT = 80;
const MEDIA_REUPLOAD_COUNT = 10;
// Reviews generated per assignment by status (target ~250 rows in total).
const REVIEWS_PER_ASSIGNMENT: Record<AssignmentStatus, number> = {
  invited: 0,
  accepted: 0,
  in_edit: 3,
  in_review: 4,
  approved: 5,
  paid: 6,
};

const CAMPAIGN_STATUS_COUNTS: Record<CampaignStatus, number> = {
  draft: 3,
  open: 10,
  in_progress: 9,
  completed: 6,
  cancelled: 2,
};
const ASSIGNMENT_STATUS_QUOTA: Record<AssignmentStatus, number> = {
  invited: 12,
  accepted: 13,
  in_edit: 13,
  in_review: 12,
  approved: 15,
  paid: 15,
};

// ---------------------------------------------------------------------------
// IST clock (IST = UTC + 5:30). Stored ISO strings are UTC instants whose
// IST wall-clock falls in business hours (10:00-23:00) with weekday peaks.
// ---------------------------------------------------------------------------

/** Render an IST wall-clock moment as a UTC ISO string (stored timestamps). */
function istWallClock(
  year: number,
  month: number,
  day: number,
  hh: number,
  mm: number,
): string {
  return new Date(Date.UTC(year, month, day, hh - 5, mm - 30)).toISOString();
}

/** IST (y, mo, d, hh, mm) components of an instant. */
function istComponents(ms: number): {
  y: number;
  mo: number;
  day: number;
  hh: number;
  mm: number;
} {
  const tmp = new Date(ms + 330 * 60 * 1000);
  return {
    y: tmp.getUTCFullYear(),
    mo: tmp.getUTCMonth(),
    day: tmp.getUTCDate(),
    hh: tmp.getUTCHours(),
    mm: tmp.getUTCMinutes(),
  };
}

function toISTMs(d: Date): number {
  return d.getTime() + 330 * 60 * 1000;
}

function addCalendarDays(d: Date, days: number): Date {
  return new Date(d.getTime() + days * 24 * 60 * 60 * 1000);
}

/** Random timestamp in IST business hours (10:00-23:00), weekday-biased,
 *  at a fixed day offset relative to DEMO_TODAY. */
function bizHourTsOnOffset(offsetDays: number): string {
  let d = new Date(DEMO_TODAY.getTime() + offsetDays * 24 * 60 * 60 * 1000);
  const day = d.getUTCDay();
  if ((day === 0 || day === 6) && fakerEN_IN.number.float({ min: 0, max: 1 }) < 0.75) {
    d = new Date(d.getTime() + (day === 0 ? -2 : 1) * 24 * 60 * 60 * 1000);
  }
  const peakHours = [10, 11, 12, 13, 14, 11, 12, 13, 19, 20, 21, 22, 15, 16, 17, 18, 23];
  const hh = pickOne(peakHours);
  const mm = fakerEN_IN.number.int({ min: 0, max: 59 });
  const c = istComponents(d.getTime());
  return istWallClock(c.y, c.mo, c.day, hh, mm);
}

/** Random timestamp in IST business hours within [min, max] day offsets. */
function bizHourTs(minOffsetDays: number, maxOffsetDays: number): string {
  return bizHourTsOnOffset(
    fakerEN_IN.number.int({ min: minOffsetDays, max: maxOffsetDays }),
  );
}

/** Random IST business-hours timestamp between two instants. */
function bizHourBetween(start: Date, end: Date): string {
  const s = toISTMs(start);
  const e = toISTMs(end);
  const istMs = Math.floor(s + fakerEN_IN.number.float({ min: 0, max: 1 }) * (e - s));
  const c = istComponents(istMs);
  let hh = c.hh < 10 ? 10 : c.hh > 23 ? 23 : c.hh;
  const mm = c.hh < 10 || c.hh > 23 ? 0 : c.mm;
  let result = istWallClock(c.y, c.mo, c.day, hh, mm);
  if (new Date(result) < start) result = start.toISOString();
  if (new Date(result) > end) result = end.toISOString();
  return result;
}

// ---------------------------------------------------------------------------
// Indian campaign themes (titles follow the 2026 Indian marketing calendar)
// ---------------------------------------------------------------------------

const CAMPAIGN_THEMES: Array<{
  titlePattern: string; // "{brandName}" and "{productLine}" slots
  niches: string[];
}> = [
  { titlePattern: "{brandName} Diwali Festive Launch", niches: ["fashion", "ethnic-wear", "food", "beauty", "home-decor"] },
  { titlePattern: "{brandName} Christmas Gifting Campaign", niches: ["fashion", "beauty", "food", "home-decor"] },
  { titlePattern: "{brandName} New Year Resolution Reels", niches: ["fitness", "finance", "education", "food"] },
  { titlePattern: "{brandName} Republic Day Sale Push", niches: ["fashion", "food", "sports"] },
  { titlePattern: "{brandName} IPL Season App Install Push", niches: ["tech", "gaming", "sports"] },
  { titlePattern: "Product Unboxing: {brandName} {productLine}", niches: ["beauty", "tech", "fashion", "food"] },
  { titlePattern: "{brandName} Wedding Season Edit", niches: ["ethnic-wear", "fashion", "jewellery", "beauty"] },
  { titlePattern: "{brandName} Monsoon Ready Campaign", niches: ["food", "personal-care", "fashion"] },
  { titlePattern: "{brandName} Back-to-College Essentials", niches: ["education", "fashion", "tech"] },
  { titlePattern: "{brandName} Holi Colors Launch", niches: ["food", "beauty", "fashion"] },
  { titlePattern: "{brandName} Navratri Dandiya Special", niches: ["fashion", "ethnic-wear", "beauty"] },
  { titlePattern: "{brandName} Ganesh Festival Campaign", niches: ["food", "home-decor", "fashion"] },
] as const;

const PRODUCT_LINE_BY_INDUSTRY: Record<string, string> = {
  beverage: "masala chai range",
  ayurveda: "ayurvedic skincare range",
  "ethnic-wear": "wedding collection",
  nutrition: "protein range",
  "ev-accessories": "EV scooter accessories",
  edtech: "exam prep courses",
  fintech: "personal finance app",
  jewellery: "festive jewellery line",
  fashion: "summer collection",
  food: "ready-to-eat meals",
  beauty: "skincare line",
  "personal-care": "neem care range",
  sports: "cricket gear",
  travel: "holiday packages",
  "home-decor": "festive decor",
  electronics: "mobile accessories",
  agri: "farm-to-table produce",
  "art-craft": "handicrafts",
  wellness: "wellness products",
};

const CAMPAIGN_TIERS: Array<{
  label: string;
  followerMin: number;
  followerMax: number;
  budgetMin: number;
  budgetMax: number;
}> = [
  { label: "nano", followerMin: 1_000, followerMax: 9_999, budgetMin: 8_000, budgetMax: 25_000 },
  { label: "micro", followerMin: 10_000, followerMax: 49_999, budgetMin: 25_000, budgetMax: 75_000 },
  { label: "mid", followerMin: 50_000, followerMax: 249_999, budgetMin: 75_000, budgetMax: 200_000 },
  { label: "macro", followerMin: 250_000, followerMax: 999_999, budgetMin: 150_000, budgetMax: 400_000 },
];

const CAMPAIGN_HOOKS = [
  "{productLine} in 60 seconds flat",
  "Why I switched to {brandName}",
  "Scroll-stopping or it doesn't count",
  "Desi quality, global standards",
  "Unbox the difference",
  "Made for Indian homes",
  "Your daily dose of {productLine}",
] as const;

const CAMPAIGN_TONES = ["energetic", "festive", "premium", "desi", "youthful", "trustworthy"] as const;

// ---------------------------------------------------------------------------
// Copy rendering (copy.ts is the single source of Indian/Hinglish copy)
// ---------------------------------------------------------------------------

const copyRenderCount = new Map<string, number>();

/** Render a copy.ts template with slots; enforces maxReuse on the rendered text. */
function renderCopy(template: CopyTemplate, slots: CopySlotValues = {}): string {
  let text = template.template;
  for (const [key, value] of Object.entries(slots)) {
    text = text.replace(new RegExp(`\\{${key}\\}`, "g"), value);
  }
  const count = (copyRenderCount.get(text) ?? 0) + 1;
  if (count > template.maxReuse) {
    throw new Error(`Copy maxReuse exceeded for rendered text: "${text}"`);
  }
  copyRenderCount.set(text, count);
  return text;
}

/** Render a copy.ts template without maxReuse (system notifications repeat by design). */
function renderCopyLenient(template: CopyTemplate, slots: CopySlotValues = {}): string {
  let text = template.template;
  for (const [key, value] of Object.entries(slots)) {
    text = text.replace(new RegExp(`\\{${key}\\}`, "g"), value);
  }
  return text;
}

const reviewBaseCount = new Map<string, number>();
let reviewTemplateCursor = 0;
const renderedReviewComments = new Set<string>();

const REVIEW_OPENERS = ["Editor note:", "Brand feedback:", "Quick note:", "Revision needed:"] as const;

const REVIEW_FOLLOW_UPS = [
  "pls share the revised cut by EOD",
  "pehle fix kar do, deadline khoob qareeb hai",
  "needs a v2 before we go live",
  "otherwise looks good, ship it",
  "send the updated file by tomorrow 10 AM IST",
] as const;

/** Render a review comment from copy.ts. Each base sentence is used at most
 *  maxReuse times as-is; later uses get an opener/follow-up so the full
 *  comment stays varied while the copy.ts sentence itself is never overused.
 *  Emitted full texts are tracked so no rendered comment is ever repeated
 *  more than twice. */
function renderReviewComment(): string {
  const template = REVIEW_COMMENTS[reviewTemplateCursor % REVIEW_COMMENTS.length];
  reviewTemplateCursor += 1;
  const base = template.template;
  const used = (reviewBaseCount.get(base) ?? 0) + 1;
  reviewBaseCount.set(base, used);
  if (used <= template.maxReuse) {
    renderedReviewComments.add(base);
    return base;
  }
  let text = `${pickOne(REVIEW_OPENERS)} ${base}`;
  if (used > template.maxReuse + 1) {
    text += ` ${pickOne(REVIEW_FOLLOW_UPS)}`;
  }
  if (renderedReviewComments.has(text)) {
    text = `${text} (${used})`;
  }
  renderedReviewComments.add(text);
  return text;
}

function videoSecondFor(comment: string, durationSec: number): number {
  const match = comment.match(/(\d{1,2}):(\d{2})/);
  if (match) {
    return Math.min(Number(match[1]) * 60 + Number(match[2]), durationSec);
  }
  if (/hook/i.test(comment)) {
    return fakerEN_IN.number.int({ min: 0, max: Math.min(5, durationSec) });
  }
  return fakerEN_IN.number.int({ min: 0, max: durationSec });
}

// ---------------------------------------------------------------------------
// Campaign generation (30)
// ---------------------------------------------------------------------------

function generateCampaigns(brands: BrandProfile[], creators: CreatorProfile[]): Campaign[] {
  const availableNiches = [...new Set(creators.flatMap((c) => c.niches).flat())];
  const jordanNiche = creators[0].niches[0];
  const brandPool = shuffle([...brands]); // each brand gets exactly 2 campaigns
  const campaigns: Campaign[] = [];

  // Fixed status distribution: draft 3, open 10, in_progress 9, completed 6, cancelled 2
  const statusList: CampaignStatus[] = [];
  for (const [status, count] of Object.entries(CAMPAIGN_STATUS_COUNTS)) {
    statusList.push(...Array(count).fill(status as CampaignStatus));
  }
  shuffle(statusList);

  for (let i = 0; i < CAMPAIGN_COUNT; i++) {
    const brand = brandPool[Math.floor(i / 2)];
    const status = statusList[i];
    // First 10 campaigns use Jordan's niche so Jordan can anchor 10 assignments.
    const niche = i < 10 ? jordanNiche : pickOne(availableNiches);
    const matchingThemes = CAMPAIGN_THEMES.filter((t) => t.niches.includes(niche));
    const theme = matchingThemes.length > 0 ? pickOne(matchingThemes) : pickOne(CAMPAIGN_THEMES);
    const productLine = PRODUCT_LINE_BY_INDUSTRY[brand.industry] ?? "product range";
    const title = theme.titlePattern
      .replace("{brandName}", brand.companyName)
      .replace("{productLine}", productLine);
    const tier = pickOne(CAMPAIGN_TIERS);
    const brandCap = Math.floor(brand.monthlyBudgetBandInr.max * 0.5);
    // Cap the campaign budget at a fraction of the brand's monthly band so a
    // small D2C brand never runs a Rs 4 lakh campaign every week. Clamp to at
    // least the tier minimum so the faker range stays valid.
    const absMax = Math.max(tier.budgetMin, Math.min(tier.budgetMax, brandCap, 400_000));
    let budget = fakerEN_IN.number.int({ min: tier.budgetMin, max: absMax });
    const reelCount = fakerEN_IN.number.int({ min: 1, max: 5 });
    budget = Math.round(budget * (0.7 + 0.1 * reelCount));
    budget = Math.min(Math.max(budget, tier.budgetMin), absMax);
    // Deadlines spread from 30 days past to 60 days ahead of demo today;
    // completed/cancelled campaigns skew to past deadlines.
    const statusForOffset = status;
    let [minOffset, maxOffset] = [-30, 60];
    switch (statusForOffset) {
      case "draft":
        [minOffset, maxOffset] = [10, 60];
        break;
      case "open":
        [minOffset, maxOffset] = [7, 60];
        break;
      case "in_progress":
        [minOffset, maxOffset] = [0, 45];
        break;
      case "completed":
        [minOffset, maxOffset] = [-30, -1];
        break;
      default:
        [minOffset, maxOffset] = [-30, 5];
    }
    const deadline = bizHourTs(minOffset, maxOffset);
    const createdAt = bizHourTs(Math.max(-95, minOffset - 55), minOffset - 10);
    const storyCount = fakerEN_IN.number.int({ min: 0, max: 3 });
    const deliverables = [
      { type: "reel", count: reelCount },
      ...(storyCount > 0 ? [{ type: "story", count: storyCount }] : []),
    ];
    const briefDeliverables = deliverables.map(
      (d) => `${d.count} ${d.type}${d.count > 1 ? "s" : ""}`,
    );
    // Each objective template is used exactly twice (15 templates x 2 = 30 campaigns),
    // staying within copy.ts maxReuse.
    const objective = renderCopy(CAMPAIGN_OBJECTIVES[i % CAMPAIGN_OBJECTIVES.length], {
      brandName: brand.companyName,
      product: productLine,
      city: brand.city,
    });
    const hooks = pickSome(
      CAMPAIGN_HOOKS.map((h) =>
        h.replace("{brandName}", brand.companyName).replace("{productLine}", productLine),
      ),
      3,
      5,
    );
    const tone = pickOne(CAMPAIGN_TONES);

    campaigns.push({
      id: `cmp_${String(i + 1).padStart(8, "0")}`,
      brandId: brand.id,
      title,
      niche,
      platforms: pickSome(["instagram", "youtube", "shorts", "x"], 1, 3),
      objective,
      deliverables,
      budgetInr: budget,
      deadline,
      status,
      brief: { objective, deliverables: briefDeliverables, hooks, tone },
      followerRange: { min: tier.followerMin, max: tier.followerMax },
      applicantsCount: 0, // fixed after assignments are generated
      createdAt,
    });
  }

  return campaigns;
}

// ---------------------------------------------------------------------------
// Assignment generation (80)
// ---------------------------------------------------------------------------

function allowedStatusesFor(campaignStatus: CampaignStatus): AssignmentStatus[] {
  switch (campaignStatus) {
    case "draft": return ["invited"];
    case "cancelled": return ["invited", "accepted"];
    case "open": return ["invited", "accepted"];
    case "in_progress": return ["accepted", "in_edit", "in_review", "approved"];
    default: return ["approved", "paid"]; // completed
  }
}

function clampToBusinessHours(d: Date): string {
  const c = istComponents(toISTMs(d));
  let hh = c.hh < 10 ? 10 : c.hh > 23 ? 23 : c.hh;
  const mm = c.hh < 10 || c.hh > 23 ? 0 : c.mm;
  return istWallClock(c.y, c.mo, c.day, hh, mm);
}

function buildStatusHistory(status: AssignmentStatus, createdAtIso: string): AssignmentStatusHistory[] {
  const order: AssignmentStatus[] = ["invited", "accepted", "in_edit", "in_review", "approved", "paid"];
  const upto = order.indexOf(status);
  const history: AssignmentStatusHistory[] = [{ status: "invited", at: createdAtIso }];
  let at = new Date(createdAtIso);
  for (let i = 1; i <= upto; i++) {
    at = addCalendarDays(at, fakerEN_IN.number.int({ min: 1, max: 4 }));
    history.push({ status: order[i], at: clampToBusinessHours(at) });
  }
  return history;
}

function generateAssignments(
  campaigns: Campaign[],
  creators: CreatorProfile[],
  editors: EditorProfile[],
  brands: BrandProfile[],
): Assignment[] {
  const quotaTarget = { ...ASSIGNMENT_STATUS_QUOTA };
  const quota = { ...ASSIGNMENT_STATUS_QUOTA };
  const assignments: Assignment[] = [];

  const consume = (status: AssignmentStatus): void => {
    quota[status] -= 1;
    if (quota[status] < -20) throw new Error(`Assignment quota badly exceeded for ${status}`);
  };

  const jordan = creators[0]; // fixed creator login
  const alex = editors[0]; // fixed editor login
  const samBrand = brands[0]; // fixed brand login (Sam Agarwal)
  const samCampaignIds = new Set(campaigns.filter((c) => c.brandId === samBrand.id).map((c) => c.id));
  const campaignById = new Map(campaigns.map((c) => [c.id, c]));

  const creatorFor = (campaign: Campaign, preferExcludeId: string | null): CreatorProfile => {
    const pool = creators.filter(
      (cr) => cr.niches.includes(campaign.niche) && cr.priceBandInr.min <= campaign.budgetInr && cr.id !== preferExcludeId,
    );
    const fallback = creators.filter((cr) => cr.niches.includes(campaign.niche));
    return pickOne(pool.length > 0 ? pool : fallback);
  };

  function makeAssignment(campaign: Campaign, creator: CreatorProfile, editor: EditorProfile | null, status: AssignmentStatus): Assignment {
    const band = creator.priceBandInr;
    const maxPrice = Math.min(band.max, campaign.budgetInr);
    const agreedPrice = band.min > maxPrice ? band.min : fakerEN_IN.number.int({ min: band.min, max: maxPrice });
    const createdAt = bizHourBetween(new Date(campaign.createdAt), new Date(campaign.deadline));
    return {
      id: `asg_${String(assignments.length + 1).padStart(8, "0")}`,
      campaignId: campaign.id,
      creatorId: creator.id,
      editorId: editor ? editor.id : null,
      status,
      agreedPriceInr: agreedPrice,
      statusHistory: buildStatusHistory(status, createdAt),
      createdAt,
    };
  }

  // --- Anchor 1: Jordan (creator) anchors 10 assignments across all six statuses ---
  const jordanNiche = jordan.niches[0];
  const jordanCampaigns = campaigns.filter((c) => c.niche === jordanNiche);
  if (jordanCampaigns.length < 6) {
    throw new Error("Not enough campaigns in Jordan's niche for anchor assignments");
  }
  const jordanStatuses: AssignmentStatus[] = [
    "invited", "invited", "accepted", "accepted", "in_edit", "in_edit",
    "in_review", "in_review", "approved", "paid",
  ];
  for (let k = 0; k < jordanStatuses.length; k++) {
    const status = jordanStatuses[k];
    const eligible = jordanCampaigns.filter((c) => allowedStatusesFor(c.status).includes(status));
    const campaign = pickOne(eligible.length > 0 ? eligible : jordanCampaigns);
    consume(status);
    assignments.push(makeAssignment(campaign, jordan, status === "invited" || status === "accepted" ? null : alex, status));
  }

  // --- Anchor 2: Alex (editor) on 4 more assignments, in_edit .. paid ---
  const alexStatuses: AssignmentStatus[] = ["in_edit", "in_review", "approved", "paid"];
  for (const status of alexStatuses) {
    const candidates = campaigns.filter((c) => creators.some((cr) => cr.niches.includes(c.niche)) && allowedStatusesFor(c.status).includes(status));
    const campaign = pickOne(candidates);
    consume(status);
    assignments.push(makeAssignment(campaign, creatorFor(campaign, jordan.id), alex, status));
  }

  // --- Anchor 3: Sam's brand campaigns cover all six statuses with >= 8 assignments ---
  const samDesired: AssignmentStatus[] = ["invited", "accepted", "in_edit", "in_review", "approved", "paid", "accepted", "in_review"];
  for (const status of samDesired) {
    const already = assignments.filter((a) => samCampaignIds.has(a.campaignId) && a.status === status).length;
    if (already > 0) continue;
    const campaign = pickOne([...samCampaignIds].map((id) => campaignById.get(id)!));
    consume(status);
    assignments.push(makeAssignment(campaign, creatorFor(campaign, null), status === "invited" || status === "accepted" ? null : pickOne(editors), status));
  }
  while (assignments.filter((a) => samCampaignIds.has(a.campaignId)).length < 8) {
    const campaign = pickOne([...samCampaignIds].map((id) => campaignById.get(id)!));
    const status = pickOne(allowedStatusesFor(campaign.status));
    consume(status);
    assignments.push(makeAssignment(campaign, creatorFor(campaign, null), status === "invited" || status === "accepted" ? null : pickOne(editors), status));
  }

  const countsByCampaign = new Map<string, number>();
  for (const a of assignments) {
    countsByCampaign.set(a.campaignId, (countsByCampaign.get(a.campaignId) ?? 0) + 1);
  }

  // Remaining quota after anchors
  const R = { ...quota };

  // --- Fill remaining slots to exactly 80 (debt-free, quota-exact) ---
  //
  // IA campaigns (draft/open/cancelled) consume invited [+ accepted],
  // EP campaigns (completed) consume paid [+ approved],
  // IER campaigns (in_progress) consume accepted + in_edit + in_review + approved.
  // Totals are chosen so every fill slot consumes exactly its remaining quota.
  const F = ASSIGNMENT_COUNT - assignments.length;
  const groupCap: Record<CampaignStatus, number> = { draft: 2, open: 3, in_progress: 4, completed: 4, cancelled: 2 };
  const capRemaining = (campaign: Campaign): number =>
    Math.max(0, groupCap[campaign.status] - (countsByCampaign.get(campaign.id) ?? 0));

  const draftCampaigns = campaigns.filter((c) => c.status === "draft");
  const ocCampaigns = campaigns.filter((c) => c.status === "open" || c.status === "cancelled");
  const compCampaigns = campaigns.filter((c) => c.status === "completed");
  const ierCampaigns = campaigns.filter((c) => c.status === "in_progress");

  // Move accepted/approved slots into IA/EP if IER cannot hold its mandatory quota.
  const ierQuotaSum = R.accepted + R.in_edit + R.in_review + R.approved;
  const ierCapRemaining = ierCampaigns.reduce((s, c) => s + capRemaining(c), 0);
  let acceptedToIA = 0;
  let approvedToEP = 0;
  let excess = Math.max(0, ierQuotaSum - ierCapRemaining);
  if (excess > 0) {
    acceptedToIA = Math.min(R.accepted, excess);
    excess -= acceptedToIA;
    approvedToEP = Math.min(R.approved, excess);
  }

  const fillSlots: { campaign: Campaign; status: AssignmentStatus }[] = [];
  const addFillSlots = (campaign: Campaign, status: AssignmentStatus, n: number): void => {
    for (let k = 0; k < n; k++) {
      fillSlots.push({ campaign, status });
      consume(status);
    }
  };

  // 1. IA group: invited on drafts first, then invited/accepted on open/cancelled
  let invLeft = R.invited;
  for (const c of draftCampaigns) {
    const n = Math.min(capRemaining(c), invLeft);
    addFillSlots(c, "invited", n);
    invLeft -= n;
  }
  for (const c of ocCampaigns) {
    const room = capRemaining(c);
    const nInv = Math.min(room, invLeft);
    addFillSlots(c, "invited", nInv);
    invLeft -= nInv;
    const nAcc = Math.min(room - nInv, acceptedToIA);
    addFillSlots(c, "accepted", nAcc);
    acceptedToIA -= nAcc;
  }
  if (invLeft > 0) throw new Error("IA capacity insufficient for remaining invited quota");

  // 2. EP group: paid on completed first, then approved
  let paidLeft = R.paid;
  let appLeft = approvedToEP;
  for (const c of compCampaigns) {
    const room = capRemaining(c);
    const nPaid = Math.min(room, paidLeft);
    addFillSlots(c, "paid", nPaid);
    paidLeft -= nPaid;
    const nApp = Math.min(room - nPaid, appLeft);
    addFillSlots(c, "approved", nApp);
    appLeft -= nApp;
  }
  if (paidLeft > 0) throw new Error("EP capacity insufficient for remaining paid quota");

  // 3. IER group: everything else (accepted + in_edit + in_review + approved);
  //    total exactly equals remaining fill slots by quota identity.
  let ierLeft = F - fillSlots.length;
  for (const c of ierCampaigns) {
    const room = capRemaining(c);
    for (let k = 0; k < room && ierLeft > 0; k++) {
      const opts = ["accepted", "in_edit", "in_review", "approved"].filter(
        (s): s is AssignmentStatus => quota[s as AssignmentStatus] > 0,
      );
      if (opts.length === 0) throw new Error("IER quota exhausted before slots filled");
      const status = opts.reduce((a, b) => (quota[a] <= quota[b] ? a : b), opts[0]);
      addFillSlots(c, status, 1);
      ierLeft -= 1;
    }
  }
  if (ierLeft > 0) throw new Error("IER capacity insufficient for remaining quota");
  if (fillSlots.length !== F) throw new Error("Fill slot count mismatch");

  for (const slot of fillSlots) {
    assignments.push(
      makeAssignment(
        slot.campaign,
        creatorFor(slot.campaign, null),
        slot.status === "invited" || slot.status === "accepted" ? null : pickOne(editors),
        slot.status,
      ),
    );
  }
  for (const s of Object.keys(quota) as AssignmentStatus[]) {
    if (quota[s] !== 0) throw new Error(`Assignment status quota not met for ${s}: ${quota[s]}`);
  }

  return assignments;
}


// ---------------------------------------------------------------------------
// Media asset generation (~200)
// ---------------------------------------------------------------------------

const MEDIA_KINDS_BY_STATUS: Record<AssignmentStatus, MediaAssetKind[]> = {
  invited: [],
  accepted: ["raw"],
  in_edit: ["raw", "edit"],
  in_review: ["raw", "edit", "final"],
  approved: ["raw", "edit", "final", "thumbnail"],
  paid: ["raw", "edit", "final", "thumbnail"],
};

function generateMediaAssets(
  assignments: Assignment[],
  campaigns: Campaign[],
  creators: CreatorProfile[],
  editors: EditorProfile[],
): MediaAsset[] {
  const media: MediaAsset[] = [];
  const campaignById = new Map(campaigns.map((c) => [c.id, c]));
  const creatorById = new Map(creators.map((c) => [c.id, c]));
  const editorById = new Map(editors.map((e) => [e.id, e]));
  let seq = 0;

  for (const assignment of assignments) {
    const campaign = campaignById.get(assignment.campaignId)!;
    const creator = creatorById.get(assignment.creatorId)!;
    const editor = assignment.editorId ? editorById.get(assignment.editorId)! : null;
    const kinds = MEDIA_KINDS_BY_STATUS[assignment.status];
    let prevAt = new Date(assignment.createdAt);
    for (const kind of kinds) {
      const uploadedAt =
        kind === "raw"
          ? assignment.createdAt
          : bizHourBetween(prevAt, addCalendarDays(prevAt, kind === "edit" ? 3 : kind === "final" ? 5 : 3));
      prevAt = new Date(uploadedAt);
      const uploadedBy = kind === "raw" ? creator.userId : (editor ?? creator).userId;
      seq += 1;
      media.push(makeMediaAsset(assignment.id, kind, 1, uploadedAt, uploadedBy, seq));
    }
  }

  // Version bumps: a few edits get re-uploaded (version 2) after review feedback.
  const reUploads = assignments.filter((a) => MEDIA_KINDS_BY_STATUS[a.status].includes("edit")).slice(0, MEDIA_REUPLOAD_COUNT);
  for (const assignment of reUploads) {
    const latest = media
      .filter((m) => m.assignmentId === assignment.id && m.kind === "edit")
      .sort((a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0))[0]!;
    const uploadedAt = bizHourBetween(new Date(latest.createdAt), addCalendarDays(new Date(latest.createdAt), 2));
    const uploadedBy = editorById.get(assignment.editorId!)!.userId;
    seq += 1;
    media.push(makeMediaAsset(assignment.id, "edit", latest.version + 1, uploadedAt, uploadedBy, seq));
  }

  return media;
}

function makeMediaAsset(
  assignmentId: string,
  kind: MediaAssetKind,
  version: number,
  createdAt: string,
  uploadedBy: string,
  seq: number,
): MediaAsset {
  const ext = kind === "thumbnail" ? "jpg" : "mp4";
  const assetId = `med_${String(seq).padStart(8, "0")}`;
  const durationSec = kind === "thumbnail" ? null : fakerEN_IN.number.int({ min: 15, max: 90 });
  return {
    id: assetId,
    assignmentId,
    kind,
    filename: `asg_${assignmentId.slice(-4)}_${kind}_v${version}.${ext}`,
    url: `https://cdn.example.com/demo/media/${assetId}.${ext}`,
    durationSec,
    sizeMb: kind === "thumbnail" ? null : Number((fakerEN_IN.number.float({ min: 0.5, max: 4 }) + (durationSec! * 0.75)).toFixed(2)),
    version,
    uploadedBy,
    createdAt,
  };
}
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Review comment generation (~250)
// ---------------------------------------------------------------------------

function generateReviews(
  assignments: Assignment[],
  media: MediaAsset[],
  campaigns: Campaign[],
  brands: BrandProfile[],
  users: User[],
): ReviewComment[] {
  const reviews: ReviewComment[] = [];
  const mediaByAssignment = new Map<string, MediaAsset[]>();
  for (const m of media) {
    const list = mediaByAssignment.get(m.assignmentId) ?? [];
    list.push(m);
    mediaByAssignment.set(m.assignmentId, list);
  }
  const campaignById = new Map(campaigns.map((c) => [c.id, c]));
  const brandById = new Map(brands.map((b) => [b.id, b]));
  const userById = new Map(users.map((u) => [u.id, u]));
  const adminUser = users.find((u) => u.role === "admin");

  for (const assignment of assignments) {
    const n = REVIEWS_PER_ASSIGNMENT[assignment.status];
    if (n === 0) continue;
    const assets = (mediaByAssignment.get(assignment.id) ?? []).filter((m) => m.kind !== "thumbnail");
    if (assets.length === 0) continue;
    const campaign = campaignById.get(assignment.campaignId)!;
    const brand = brandById.get(campaign.brandId)!;
    const brandUser = userById.get(brand.userId);

    for (let k = 0; k < n; k++) {
      const asset = pickOne(assets);
      const comment = renderReviewComment();
      const duration = asset.durationSec ?? 30;
      const videoSecond = videoSecondFor(comment, duration);
      const r = fakerEN_IN.number.float({ min: 0, max: 1 });
      const author = r < 0.7 ? brandUser : r < 0.9 ? adminUser : userById.values().next().value!;
      const authorUser = author ?? userById.values().next().value!;
      const state = fakerEN_IN.number.float({ min: 0, max: 1 }) < 0.65 ? "open" : "resolved";
      const historyEnd = new Date(assignment.statusHistory[assignment.statusHistory.length - 1].at);
      const createdAt = bizHourBetween(new Date(asset.createdAt), historyEnd);
      reviews.push({
        id: `rev_${String(reviews.length + 1).padStart(8, "0")}`,
        assignmentId: assignment.id,
        authorId: authorUser.id,
        mediaAssetId: asset.id,
        videoSecond,
        comment,
        state,
        createdAt,
      });
    }
  }

  return reviews;
}
// ---------------------------------------------------------------------------

function formatINR(amount: number): string {
  return `₹${Math.abs(amount).toLocaleString("en-IN")}`;
}

// ---------------------------------------------------------------------------
// Payout generation (one row per approved or paid assignment, computed ONLY
// with splitPayout())
// ---------------------------------------------------------------------------

function generatePayouts(assignments: Assignment[], campaigns: Campaign[]): PayoutRecord[] {
  const payouts: PayoutRecord[] = [];
  const campaignById = new Map(campaigns.map((c) => [c.id, c]));
  for (const assignment of assignments) {
    if (assignment.status !== "approved" && assignment.status !== "paid") continue;
    const campaign = campaignById.get(assignment.campaignId)!;
    // Computed ONLY with splitPayout() — creator + editor + platform == budgetInr exactly
    const split = splitPayout(campaign.budgetInr);
    payouts.push({
      id: `pay_${String(payouts.length + 1).padStart(8, "0")}`,
      assignmentId: assignment.id,
      creatorInr: split.creatorInr,
      editorInr: split.editorInr,
      platformInr: split.platformInr,
      status: assignment.status === "paid" ? "released" : "pending",
    });
  }
  return payouts;
}

const NOTIFICATION_EVENT_CAPS: Record<AssignmentStatus, number> = {
  invited: 0,
  accepted: 68,
  in_edit: 15,
  in_review: 15,
  approved: 15,
  paid: 10,
};

// ---------------------------------------------------------------------------
// Notification generation (~300) — derived from real events, copy from copy.ts
// ---------------------------------------------------------------------------

function generateNotifications(
  assignments: Assignment[],
  campaigns: Campaign[],
  reviews: ReviewComment[],
  payouts: PayoutRecord[],
  users: User[],
  brands: BrandProfile[],
  creators: CreatorProfile[],
  editors: EditorProfile[],
): Notification[] {
  const notifs: Notification[] = [];
  const campaignById = new Map(campaigns.map((c) => [c.id, c]));
  const brandById = new Map(brands.map((b) => [b.id, b]));
  const creatorById = new Map(creators.map((c) => [c.id, c]));
  const editorById = new Map(editors.map((e) => [e.id, e]));
  const userById = new Map(users.map((u) => [u.id, u]));
  const adminUser = users.find((u) => u.role === "admin");

  let seq = 0;
  const add = (
    userId: string,
    type: string,
    title: string,
    body: string,
    createdAt: string,
  ): void => {
    seq += 1;
    notifs.push({
      id: `ntf_${String(seq).padStart(8, "0")}`,
      userId,
      type,
      title,
      body,
      read: seq % 3 !== 0,
      createdAt,
    });
  };

  // 1. Invite notifications (every assignment) -> creator
  for (const a of assignments) {
    const creator = creatorById.get(a.creatorId)!;
    const campaign = campaignById.get(a.campaignId)!;
    const brand = brandById.get(campaign.brandId)!;
    add(
      creator.userId,
      "campaign_invited",
      "New campaign invitation",
      renderCopyLenient(NOTIFICATIONS[0], { brandName: brand.companyName }),
      bizHourBetween(new Date(a.createdAt), addCalendarDays(new Date(a.createdAt), 1)),
    );
  }

  // 2. Status-transition notifications (sampled) -> creator
  const transitions: { status: AssignmentStatus; at: string; creatorId: string }[] = [];
  for (const a of assignments) {
    for (let i = 1; i < a.statusHistory.length; i++) {
      transitions.push({ status: a.statusHistory[i].status, at: a.statusHistory[i].at, creatorId: a.creatorId });
    }
  }
  const taken: Record<AssignmentStatus, number> = { invited: 0, accepted: 0, in_edit: 0, in_review: 0, approved: 0, paid: 0 };
  for (const t of transitions) {
    if (taken[t.status] >= NOTIFICATION_EVENT_CAPS[t.status]) continue;
    taken[t.status] += 1;
    const creator = creatorById.get(t.creatorId)!;
    add(
      creator.userId,
      `assignment_${t.status}`,
      `Assignment ${t.status}`,
      renderCopyLenient(NOTIFICATIONS[10], { status: t.status }),
      bizHourBetween(new Date(t.at), addCalendarDays(new Date(t.at), 1)),
    );
  }

  // 3. Campaign live notifications -> brand owner (open campaigns)
  for (const c of campaigns) {
    if (c.status !== "open") continue;
    const brand = brandById.get(c.brandId)!;
    add(
      brand.userId,
      "campaign_live",
      "Campaign is now live",
      renderCopyLenient(NOTIFICATIONS[8], { campaignTitle: c.title }),
      bizHourBetween(new Date(c.createdAt), addCalendarDays(new Date(c.createdAt), 2)),
    );
  }

  // 4. Deadline approaching -> brand owner (deadline within 7 days ahead of demo today)
  for (const c of campaigns) {
    const daysAhead = (new Date(c.deadline).getTime() - DEMO_TODAY.getTime()) / (24 * 60 * 60 * 1000);
    if (daysAhead > 0 && daysAhead <= 7) {
      const brand = brandById.get(c.brandId)!;
      add(
        brand.userId,
        "deadline_approaching",
        "Deadline approaching",
        renderCopyLenient(NOTIFICATIONS[4], { campaignTitle: c.title }),
        bizHourTsOnOffset(daysAhead - 2),
      );
    }
  }

  // 5. Review comment notifications (sample 30) -> creator
  for (const r of reviews.slice(0, 30)) {
    const a = assignments.find((x) => x.id === r.assignmentId)!;
    const creator = creatorById.get(a.creatorId)!;
    const campaign = campaignById.get(a.campaignId)!;
    const brand = brandById.get(campaign.brandId)!;
    add(
      creator.userId,
      "review_comment",
      "New review comment",
      renderCopyLenient(NOTIFICATIONS[9], { brandName: brand.companyName }),
      bizHourBetween(new Date(r.createdAt), addCalendarDays(new Date(r.createdAt), 1)),
    );
  }

  // 6. Payout released notifications (paid assignments) -> creator; mention UPI
  const payoutByAssignment = new Map(payouts.map((p) => [p.assignmentId, p]));
  for (const a of assignments) {
    if (a.status !== "paid") continue;
    const p = payoutByAssignment.get(a.id)!;
    const creator = creatorById.get(a.creatorId)!;
    add(
      creator.userId,
      "payout_released",
      "Payout released",
      renderCopyLenient(NOTIFICATIONS[3], { amount: formatINR(p.creatorInr) }),
      bizHourBetween(
        new Date(a.statusHistory[a.statusHistory.length - 1].at),
        addCalendarDays(new Date(a.statusHistory[a.statusHistory.length - 1].at), 3),
      ),
    );
  }

  // 7. Editing-started notifications -> editor (one per in_edit transition)
  for (const a of assignments) {
    if (!a.editorId) continue;
    const editTransition = a.statusHistory.find((h) => h.status === "in_edit");
    if (!editTransition) continue;
    const editor = editorById.get(a.editorId)!;
    add(
      editor.userId,
      "assignment_in_edit",
      "Editing started",
      renderCopyLenient(NOTIFICATIONS[10], { status: "in_edit" }),
      bizHourBetween(new Date(editTransition.at), addCalendarDays(new Date(editTransition.at), 1)),
    );
  }

  // 8. Platform-fee notifications (sample payouts) -> admin
  if (adminUser) {
    for (const p of payouts.slice(0, 5)) {
      const a = assignments.find((x) => x.id === p.assignmentId)!;
      add(
        adminUser.id,
        "platform_fee",
        "Platform fee deducted",
        renderCopyLenient(PAYOUT_MESSAGES[4], { amount: formatINR(p.platformInr) }),
        bizHourBetween(
          new Date(a.statusHistory[a.statusHistory.length - 1].at),
          addCalendarDays(new Date(a.statusHistory[a.statusHistory.length - 1].at), 4),
        ),
      );
    }
  }

  return notifs;
}
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Part C: Login events, daily metrics, showcase, Gen-Z prompts, brief fallback
// Landing-page / analytics widgets + AI brief fallback data.
// ---------------------------------------------------------------------------

/** Advance a Date by N calendar days. */
function addDays(d: Date, n: number): Date {
  return new Date(d.getTime() + n * 24 * 60 * 60 * 1000);
}

/** YYYY-MM-DD key in UTC (demo timestamps are IST wall-clock stored as UTC). */
function isoDateKey(d: Date): string {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

/**
 * Login events: ~1,500 events over 90 days (2026-03-02 .. 2026-05-30).
 * - Weekday-heavy, evening peaks 20:00-23:00 IST
 * - Spikes on festivals (Holi, Ugadi, Ram Navami) and IPL match days
 * - Growth trend across the window
 * - Methods: password / google / facebook; roles from real user rows
 */
function generateLoginEvents(users: User[]): LoginEvent[] {
  const events: LoginEvent[] = [];
  const start = new Date(Date.UTC(2026, 2, 2)); // 2026-03-02
  const festivalDays = new Set(["2026-03-03", "2026-03-20", "2026-03-30"]); // Holi, Ugadi/Gudi Padwa, Ram Navami
  const iplDays = new Set<string>();
  for (let d = new Date(Date.UTC(2026, 2, 22)); d.getTime() <= new Date(Date.UTC(2026, 4, 30)).getTime(); d = addDays(d, 1)) {
    const wd = d.getUTCDay();
    if (wd === 0 || wd === 2 || wd === 4 || wd === 6) iplDays.add(isoDateKey(d)); // IPL match days: Tue/Thu/Sat/Sun
  }

  let seq = 0;
  for (let i = 0; i < 90; i++) {
    const d = addDays(start, i);
    const key = isoDateKey(d);
    const base = 8 + 4 * (i / 89); // 8 -> 12 events/day, growth trend (~1,500 total)
    let mult = d.getUTCDay() === 0 || d.getUTCDay() === 6 ? 0.6 : 1.3; // weekday-heavy
    if (festivalDays.has(key)) mult = 2.5;
    else if (iplDays.has(key)) mult = 2.1;
    const n = Math.round(base * mult);
    for (let e = 0; e < n; e++) {
      const hour =
        fakerEN_IN.number.float({ min: 0, max: 1 }) < 0.6 ? pickOne([20, 21, 22, 23]) : fakerEN_IN.number.int({ min: 6, max: 23 });
      const minute = fakerEN_IN.number.int({ min: 0, max: 59 });
      const at = istWallClock(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), hour, minute);
      const user = pickOne(users);
      const roll = fakerEN_IN.number.float({ min: 0, max: 1 });
      const method = roll < 0.6 ? "password" : roll < 0.85 ? "google" : "facebook";
      events.push({
        id: `log_${String(++seq).padStart(8, "0")}`,
        userId: user.id,
        role: user.role,
        at,
        method,
      });
    }
  }
  return events;
}

/**
 * Daily metrics: one row per date in the same 90-day window.
 * activeUsers is computed exactly from login_events (consistent with events);
 * signups / campaignsCreated / gmvInr are simulated with the same growth trend.
 */
function generateMetricsDaily(events: LoginEvent[]): MetricsDaily[] {
  const activeByDate = new Map<string, Set<string>>();
  for (const le of events) {
    const key = isoDateKey(new Date(le.at));
    let s = activeByDate.get(key);
    if (!s) {
      s = new Set();
      activeByDate.set(key, s);
    }
    s.add(le.userId);
  }

  const rows: MetricsDaily[] = [];
  const start = new Date(Date.UTC(2026, 2, 2));
  for (let i = 0; i < 90; i++) {
    const d = addDays(start, i);
    const key = isoDateKey(d);
    const progress = i / 89;
    const activeUsers = (activeByDate.get(key) ?? new Set()).size;
    const signups = Math.max(0, Math.round(1 + 4 * progress + fakerEN_IN.number.float({ min: -0.5, max: 0.5 })));
    const campaignsCreated = Math.max(0, Math.round(0.3 + 1.7 * progress + fakerEN_IN.number.float({ min: -0.3, max: 0.3 })));
    const gmvInr = Math.max(
      0,
      Math.round(campaignsCreated * 95000 * (0.5 + progress * 0.5 + fakerEN_IN.number.float({ min: -0.1, max: 0.1 }))),
    );
    rows.push({ date: key, activeUsers, signups, campaignsCreated, gmvInr });
  }
  return rows;
}

/**
 * Showcase data for the landing page. Brands/projects/creators use only
 * seed-pool entries and real demo records.
 */
function generateShowcase(
  campaigns: Campaign[],
  assignments: Assignment[],
  creators: CreatorProfile[],
  brands: BrandProfile[],
  users: User[],
): Showcase {
  const byTier: Record<string, BrandEntry[]> = { platinum: [], gold: [], silver: [] };
  for (const b of FICTIONAL_BRANDS) byTier[b.tier].push(b);
  const partnerBrands = [
    ...shuffle([...byTier.platinum]),
    ...shuffle([...byTier.gold]).slice(0, 5),
    ...shuffle([...byTier.silver]).slice(0, 5),
  ].map((b, i) => {
    assertBrandNotBlocked(b.name);
    return {
      id: `partner_${i + 1}`,
      name: b.name,
      logoUrl: `https://cdn.example.com/logos/${slugify(b.name)}.png`,
      website: `https://www.${slugify(b.name)}.example.com`,
      tier: b.tier,
    };
  });

  const userById = new Map(users.map((u) => [u.id, u]));
  const campaignsWithAssignments = campaigns.filter((c) =>
    assignments.some((a) => a.campaignId === c.id && a.status !== "invited"),
  );
  const featuredCampaigns = shuffle(campaignsWithAssignments).slice(0, 8);
  const featuredProjects = featuredCampaigns.map((c, i) => {
    const assignment = assignments.find((a) => a.campaignId === c.id && a.status !== "invited")!;
    const creator = creators.find((cr) => cr.id === assignment.creatorId)!;
    const brand = brands.find((b) => b.id === c.brandId)!;
    return {
      id: `feat_${i + 1}`,
      title: c.title,
      brandName: brand.companyName,
      creatorHandle: creator.handle,
      niche: c.niche,
      budgetInr: c.budgetInr,
      status: c.status,
    };
  });

  const spotlight = [...creators].sort((a, b) => b.completedProjects - a.completedProjects).slice(0, 9);
  const spotlightCreators = spotlight.map((c, i) => {
    const user = userById.get(c.userId)!;
    return {
      id: `spotlight_${i + 1}`,
      handle: c.handle,
      displayName: user.displayName,
      niches: c.niches,
      ratingAvg: c.ratingAvg,
      completedProjects: c.completedProjects,
      portfolio: c.portfolio,
    };
  });

  return { partnerBrands, featuredProjects, spotlightCreators };
}

/**
 * Gen-Z onboarding prompts: relatable Indian English with light Hinglish,
 * role micro-copy for freelancer / creator / brand.
 */
function generateGenZPrompts(): GenZPrompt[] {
  const drafted: Array<{ prompt: string; category: string; tone: string; exampleOutput: string }> = [
    {
      prompt: "Build my freelancer profile in Hinglish: a catchy one-line bio, the niches I edit, and a WhatsApp booking line that desi clients actually reply to.",
      category: "profile-setup",
      tone: "friendly",
      exampleOutput: "Delhi-based reel editor | 48-hour turnaround | WhatsApp me to book your next reel",
    },
    {
      prompt: "Write a 30-second monsoon chai campaign reel script with a desi hook in the first 3 seconds and a CTA that sounds like a friend's recommendation.",
      category: "content-plan",
      tone: "youthful",
      exampleOutput: "Hook: 'Barish ho ya dhoop, chai banta hai...' Steaming cup, rain on window, lo-fi beat. CTA: 'Order now on Chai Tapri Co.'",
    },
    {
      prompt: "Draft a campaign brief for my Ayurvedic skincare launch: objective, deliverables, budget range, and the creator niches I should invite.",
      category: "campaign-brief",
      tone: "professional",
      exampleOutput: "Objective: launch Ayurva Wellness neem face wash. Deliverables: 4 reels, 3 stories. Budget: ₹2-4 lakh. Niches: desi beauty, wellness.",
    },
    {
      prompt: "Suggest my per-reel rate as a nano creator from Jaipur, and how to negotiate it up when a brand wants five reels in seven days.",
      category: "pricing",
      tone: "confident",
      exampleOutput: "Start at ₹5,000/reel. Ask for ₹7,500 if they want 5 reels in 7 days; point to your 8% engagement rate.",
    },
    {
      prompt: "Pick my three strongest reels for my portfolio and write one-line Hinglish captions that make brands want to book me.",
      category: "portfolio",
      tone: "hype",
      exampleOutput: "1) 'Swiggy ad cut in 4 hours.' 2) 'Wedding reel, 1.2M views.' 3) 'My desi fitness transformation.'",
    },
    {
      prompt: "Find me creators in Delhi-NCR with 10k-100k followers for a festive ethnic wear campaign, and write the outreach DM in Hinglish.",
      category: "creator-search",
      tone: "crisp",
      exampleOutput: "Suggested: @noida_fashion_diary, @delhi_drapes. DM: 'Namaste, DesiWeave Threads festive campaign - collab karein?'",
    },
    {
      prompt: "Review this creator-brand contract clause and flag anything unfair in plain Hinglish before I sign.",
      category: "contract",
      tone: "calm",
      exampleOutput: "Watch out: 'exclusivity for 12 months' without pay is too much. Ask for 30 days or a top-up fee.",
    },
    {
      prompt: "Turn this brand brief into a content plan: 3 reels, 2 stories, posting dates around Diwali, and hooks that stop the scroll.",
      category: "brand-deal",
      tone: "energetic",
      exampleOutput: "Reel 1: unboxing (Oct 18, Dhanteras). Reel 2: puja setup (Oct 20, Diwali). Story: offer code DIPALI20.",
    },
    {
      prompt: "Create a payout summary for my creators: 60/20/20 split, UPI details masked, and a friendly payment release message.",
      category: "payout",
      tone: "trustworthy",
      exampleOutput: "Creator ₹60,000 | Editor ₹20,000 | Platform ₹20,000 of ₹1 lakh budget. UPI: xxxx****1234. 'Payout released to your UPI!'",
    },
    {
      prompt: "Explain GST and TDS basics for Indian freelancers in simple Hinglish, with invoicing do's and don'ts.",
      category: "taxes",
      tone: "calm",
      exampleOutput: "GST: charge it if you cross ₹20 lakh turnover. TDS: 10% deducted by brands. Invoice every client, save receipts.",
    },
    {
      prompt: "Plan my next 30 days: trending formats, hashtags in Hinglish, and the best times to post for an Indian audience.",
      category: "growth",
      tone: "hype",
      exampleOutput: "Post at 8:30-10:30 PM IST. Hashtags: #DesiReels #MadeInIndia #SmallCreator. Remix trending audio with a desi twist.",
    },
  ];
  return drafted.map((p, i) => ({ id: `prompt_${i + 1}`, ...p }));
}

/**
 * brief-fallback.json: one valid CampaignBrief used when the AI route fails.
 */
function generateBriefFallback() {
  return {
    objective: "Launch awareness for a festive product line with regional creators across Instagram and YouTube Shorts",
    deliverables: ["3 reels", "2 stories"],
    hooks: ["Festive ready in three clicks", "Desi quality, festive vibes"],
    tone: "festive",
  };
}

const DEMO_DIR = path.join(process.cwd(), "src", "data", "demo");

function writeJson(fileName: string, data: unknown): void {
  fs.writeFileSync(path.join(DEMO_DIR, fileName), JSON.stringify(data, null, 2) + "\n");
}

function main() {
  // Ensure output directory exists
  fs.mkdirSync(DEMO_DIR, { recursive: true });

  // 1. Generate users
  const rawUsers = generateUsers();
  if (rawUsers.length !== USER_COUNT) {
    throw new Error(`Expected ${USER_COUNT} users, got ${rawUsers.length}`);
  }

  // 2. Generate profiles (each links back to a user row)
  const { creators, creatorUserIds } = generateCreators(rawUsers);
  const { editors, editorUserIds } = generateEditors(rawUsers);
  const { brands, brandUserIds } = generateBrands(rawUsers);

  // 3. Referential integrity: every profile's userId must exist in users
  const userIdSet = new Set(rawUsers.map((u) => u.id));
  for (const c of creators) {
    if (!userIdSet.has(c.userId)) throw new Error(`Creator ${c.id} references unknown user ${c.userId}`);
  }
  for (const e of editors) {
    if (!userIdSet.has(e.userId)) throw new Error(`Editor ${e.id} references unknown user ${e.userId}`);
  }
  for (const b of brands) {
    if (!userIdSet.has(b.userId)) throw new Error(`Brand ${b.id} references unknown user ${b.userId}`);
  }

  // 4. Map raw users to validated User objects
  const users: Array<{ id: string; email: string; passwordHash: string; role: string; displayName: string; avatarUrl: string | null; createdAt: string; lastLoginAt: string | null }> = rawUsers;

  // 5. Validate every row through Zod before writing
  const validatedUsers = UserSchema.array().parse(users);
  const validatedCreators = CreatorProfileSchema.array().parse(creators);
  const validatedEditors = EditorProfileSchema.array().parse(editors);
  const validatedBrands = BrandProfileSchema.array().parse(brands);

  // 5b. Part B: campaigns, assignments, media assets, reviews, payouts, notifications
  const generatedCampaigns = generateCampaigns(validatedBrands, validatedCreators);
  const generatedAssignments = generateAssignments(
    generatedCampaigns,
    validatedCreators,
    validatedEditors,
    validatedBrands,
  );
  // applicantsCount must equal the number of assignments for the campaign
  for (const c of generatedCampaigns) {
    c.applicantsCount = generatedAssignments.filter((a) => a.campaignId === c.id).length;
  }
  const validatedCampaigns = CampaignSchema.array().parse(generatedCampaigns);
  const validatedAssignments = AssignmentSchema.array().parse(generatedAssignments);

  const validatedMedia = MediaAssetSchema.array().parse(
    generateMediaAssets(validatedAssignments, validatedCampaigns, validatedCreators, validatedEditors),
  );
  const validatedReviews = ReviewCommentSchema.array().parse(
    generateReviews(validatedAssignments, validatedMedia, validatedCampaigns, validatedBrands, validatedUsers),
  );
  const validatedPayouts = PayoutRecordSchema.array().parse(
    generatePayouts(validatedAssignments, validatedCampaigns),
  );
  const validatedNotifications = NotificationSchema.array().parse(
    generateNotifications(
      validatedAssignments,
      validatedCampaigns,
      validatedReviews,
      validatedPayouts,
      validatedUsers,
      validatedBrands,
      validatedCreators,
      validatedEditors,
    ),
  );

  // 5d. Part C: login events, metrics, showcase, prompts, brief fallback
  const validatedLoginEvents = LoginEventSchema.array().parse(generateLoginEvents(validatedUsers));
  const validatedMetrics = MetricsDailySchema.array().parse(generateMetricsDaily(validatedLoginEvents));
  const validatedShowcase = ShowcaseSchema.parse(
    generateShowcase(validatedCampaigns, validatedAssignments, validatedCreators, validatedBrands, validatedUsers),
  );
  const validatedGenZPrompts = GenZPromptSchema.array().parse(generateGenZPrompts());
  const validatedBriefFallback = CampaignBriefSchema.parse(generateBriefFallback());

  // 5c. Referential integrity + business rules (no orphan IDs)
  const assert = (condition: boolean, message: string): void => {
    if (!condition) throw new Error(`Integrity: ${message}`);
  };

  const campaignIdSet = new Set(validatedCampaigns.map((c) => c.id));
  const creatorIdSet = new Set(validatedCreators.map((c) => c.id));
  const editorIdSet = new Set(validatedEditors.map((e) => e.id));
  const userIdSetB = new Set(validatedUsers.map((u) => u.id));

  // Login events reference real users
  for (const le of validatedLoginEvents) {
    assert(userIdSetB.has(le.userId), `login event ${le.id} references unknown user ${le.userId}`);
  }
  const mediaIdSet = new Set(validatedMedia.map((m) => m.id));
  const mediaById = new Map(validatedMedia.map((m) => [m.id, m]));
  const mediaByAssignment = new Map<string, MediaAsset[]>();
  for (const m of validatedMedia) {
    const list = mediaByAssignment.get(m.assignmentId) ?? [];
    list.push(m);
    mediaByAssignment.set(m.assignmentId, list);
  }
  const assignmentById = new Map(validatedAssignments.map((a) => [a.id, a]));

  // Reviews (~250)
  assert(validatedReviews.length >= 230 && validatedReviews.length <= 270, `reviews not ~250 (got ${validatedReviews.length})`);
  for (const r of validatedReviews) {
    assert(assignmentById.has(r.assignmentId), `review ${r.id} orphan assignment`);
    assert(userIdSetB.has(r.authorId), `review ${r.id} orphan author`);
    if (r.mediaAssetId !== null && r.mediaAssetId !== undefined) {
      assert(mediaIdSet.has(r.mediaAssetId), `review ${r.id} orphan media asset`);
      const asset = mediaById.get(r.mediaAssetId)!;
      assert(asset.assignmentId === r.assignmentId, `review ${r.id} media asset belongs to another assignment`);
      if (asset.durationSec != null) {
        assert(r.videoSecond != null && r.videoSecond <= asset.durationSec, `review ${r.id} videoSecond outside asset duration`);
      }
    }
    assert(r.videoSecond !== null, `review ${r.id} missing videoSecond`);
  }

  // Payouts (one per approved/paid assignment, computed ONLY with splitPayout())
  const paidOrApproved = validatedAssignments.filter((a) => a.status === "approved" || a.status === "paid");
  assert(validatedPayouts.length === paidOrApproved.length, "payouts != approved+paid assignments");
  for (const p of validatedPayouts) {
    assert(assignmentById.has(p.assignmentId), `payout ${p.id} orphan assignment`);
    const a = assignmentById.get(p.assignmentId)!;
    const campaign = validatedCampaigns.find((cc) => cc.id === a.campaignId)!;
    assert(
      p.creatorInr + p.editorInr + p.platformInr === campaign.budgetInr,
      `payout ${p.id} split does not equal campaign budget`,
    );
    assert(p.status === (a.status === "paid" ? "released" : "pending"), `payout ${p.id} status mismatch`);
  }

  // Notifications (~300)
  assert(validatedNotifications.length >= 280 && validatedNotifications.length <= 340, `notifications not ~300 (got ${validatedNotifications.length})`);
  for (const n of validatedNotifications) {
    assert(userIdSetB.has(n.userId), `notification ${n.id} orphan user`);
  }
  for (const n of validatedNotifications.filter((x) => x.type === "payout_released")) {
    assert(/UPI/i.test(n.body), `payout notification ${n.id} missing UPI`);
  }

  // Fixed login accounts: 8+ assignments across all statuses
  const jordanCreatorId = validatedCreators[0].id;
  const jordanAssignments = validatedAssignments.filter((a) => a.creatorId === jordanCreatorId);
  assert(jordanAssignments.length >= 8, "Jordan has < 8 assignments");
  assert(new Set(jordanAssignments.map((a) => a.status)).size === 6, "Jordan's assignments do not cover all six statuses");

  const alexEditorId = validatedEditors[0].id;
  const alexAssignments = validatedAssignments.filter((a) => a.editorId === alexEditorId);
  assert(alexAssignments.length >= 8, "Alex has < 8 editor assignments");

  const samBrandId = validatedBrands[0].id;
  const samCampaignIdSet = new Set(validatedCampaigns.filter((c) => c.brandId === samBrandId).map((c) => c.id));
  const samAssignments = validatedAssignments.filter((a) => samCampaignIdSet.has(a.campaignId));
  assert(samAssignments.length >= 8, "Sam's brand has < 8 assignments");
  assert(new Set(samAssignments.map((a) => a.status)).size === 6, "Sam's brand assignments do not cover all six statuses");

  // Media assets (~200)
  assert(validatedMedia.length >= 180 && validatedMedia.length <= 230, `media_assets not ~200 (got ${validatedMedia.length})`);
  for (const m of validatedMedia) {
    assert(assignmentById.has(m.assignmentId), `media ${m.id} orphan assignment`);
    assert(userIdSetB.has(m.uploadedBy), `media ${m.id} orphan uploader`);
    assert(m.version >= 1, `media ${m.id} version < 1`);
    assert(new URL(m.url).hostname === "cdn.example.com", `media ${m.id} not a placeholder URL`);
    const a = assignmentById.get(m.assignmentId)!;
    assert(MEDIA_KINDS_BY_STATUS[a.status].includes(m.kind), `media ${m.id} kind not allowed for assignment status ${a.status}`);
    if (m.kind !== "thumbnail") {
      assert(m.durationSec != null && m.durationSec >= 15 && m.durationSec <= 90, `media ${m.id} reel duration out of 15-90s`);
    }
  }
  for (const a of validatedAssignments) {
    const assets = mediaByAssignment.get(a.id) ?? [];
    for (const kind of MEDIA_KINDS_BY_STATUS[a.status]) {
      assert(assets.some((m) => m.kind === kind), `assignment ${a.id} missing ${kind} asset`);
    }
    if (MEDIA_KINDS_BY_STATUS[a.status].length === 0) {
      assert(assets.length === 0, `invited assignment ${a.id} has assets`);
    }
  }

  // Campaign count & exact status distribution (draft 3, open 10, in_progress 9, completed 6, cancelled 2)
  assert(validatedCampaigns.length === CAMPAIGN_COUNT, `campaigns != ${CAMPAIGN_COUNT}`);
  const campaignStatusCounts: Record<CampaignStatus, number> = {
    draft: 0,
    open: 0,
    in_progress: 0,
    completed: 0,
    cancelled: 0,
  };
  for (const c of validatedCampaigns) campaignStatusCounts[c.status] += 1;
  for (const [status, count] of Object.entries(CAMPAIGN_STATUS_COUNTS)) {
    assert(
      campaignStatusCounts[status as CampaignStatus] === count,
      `campaign status ${status} != ${count}`,
    );
  }

  // Assignment count & quotas (every status >= 6)
  assert(validatedAssignments.length === ASSIGNMENT_COUNT, `assignments != ${ASSIGNMENT_COUNT}`);
  const assignmentStatusCounts: Record<AssignmentStatus, number> = {
    invited: 0,
    accepted: 0,
    in_edit: 0,
    in_review: 0,
    approved: 0,
    paid: 0,
  };
  for (const a of validatedAssignments) assignmentStatusCounts[a.status] += 1;
  for (const [status, count] of Object.entries(ASSIGNMENT_STATUS_QUOTA)) {
    assert(
      assignmentStatusCounts[status as AssignmentStatus] >= count,
      `assignment status ${status} < ${count}`,
    );
  }

  for (const a of validatedAssignments) {
    const campaign = validatedCampaigns.find((cc) => cc.id === a.campaignId)!;
    const creator = validatedCreators.find((cr) => cr.id === a.creatorId)!;
    assert(campaignIdSet.has(a.campaignId), `assignment ${a.id} orphan campaign ${a.campaignId}`);
    assert(creatorIdSet.has(a.creatorId), `assignment ${a.id} orphan creator ${a.creatorId}`);
    if (a.editorId !== null && a.editorId !== undefined) {
      assert(editorIdSet.has(a.editorId), `assignment ${a.id} orphan editor ${a.editorId}`);
    }
    const isEditing = ["in_edit", "in_review", "approved", "paid"].includes(a.status);
    assert((a.editorId !== null && a.editorId !== undefined) === isEditing, `assignment ${a.id} editorId rule violated for ${a.status}`);
    assert(creator.niches.includes(campaign.niche), `assignment ${a.id} creator niche does not match campaign niche`);
    assert(
      a.agreedPriceInr >= creator.priceBandInr.min && a.agreedPriceInr <= creator.priceBandInr.max,
      `assignment ${a.id} agreedPrice outside creator price band`,
    );
    const createdMs = new Date(a.createdAt).getTime();
    assert(
      createdMs >= new Date(campaign.createdAt).getTime() && createdMs <= new Date(campaign.deadline).getTime(),
      `assignment ${a.id} createdAt outside campaign window`,
    );
    const history = a.statusHistory;
    assert(history.length >= 1, `assignment ${a.id} empty statusHistory`);
    assert(history[0].status === "invited" && history[0].at === a.createdAt, `assignment ${a.id} history starts wrong`);
    assert(history[history.length - 1].status === a.status, `assignment ${a.id} history last entry != current status`);
    let prevMs = new Date(history[0].at).getTime();
    for (let h = 1; h < history.length; h++) {
      const curMs = new Date(history[h].at).getTime();
      assert(curMs > prevMs, `assignment ${a.id} statusHistory not strictly increasing`);
      prevMs = curMs;
    }
  }

  for (const c of validatedCampaigns) {
    const actual = validatedAssignments.filter((aa) => aa.campaignId === c.id).length;
    assert(c.applicantsCount === actual, `campaign ${c.id} applicantsCount mismatch`);
  }

// 6. Count assertions
  if (validatedUsers.length !== 45) throw new Error(`users: expected 45, got ${validatedUsers.length}`);
  if (validatedCreators.length !== 30) throw new Error(`creators: expected 30, got ${validatedCreators.length}`);
  if (validatedEditors.length !== 15) throw new Error(`editors: expected 15, got ${validatedEditors.length}`);
  if (validatedBrands.length !== 15) throw new Error(`brands: expected 15, got ${validatedBrands.length}`);

  // 7. Write JSON files (stable 2-space indentation => byte-identical on re-run)
  writeJson("users.json", validatedUsers);
  writeJson("creators.json", validatedCreators);
  writeJson("editors.json", validatedEditors);
  writeJson("brands.json", validatedBrands);
  writeJson("campaigns.json", validatedCampaigns);
  writeJson("assignments.json", validatedAssignments);
  writeJson("media_assets.json", validatedMedia);
  writeJson("reviews.json", validatedReviews);
  writeJson("payouts.json", validatedPayouts);
  writeJson("notifications.json", validatedNotifications);
  writeJson("login_events.json", validatedLoginEvents);
  writeJson("metrics-daily.json", validatedMetrics);
  writeJson("showcase.json", validatedShowcase);
  writeJson("genz-prompts.json", validatedGenZPrompts);
  writeJson("brief-fallback.json", validatedBriefFallback);

  // 8. Summary
  const roleCounts: Record<string, number> = {};
  for (const u of validatedUsers) {
    roleCounts[u.role] = (roleCounts[u.role] ?? 0) + 1;
  }
  const creatorCities = new Set(validatedCreators.map((c) => c.city));
  const brandCities = new Set(validatedBrands.map((b) => b.city));

  console.log("\n=== Demo data generated ===");
  console.log(`Users:     ${validatedUsers.length}  (${JSON.stringify(roleCounts)})`);
  console.log(`Creators:  ${validatedCreators.length}  (cities: ${creatorCities.size})`);
  console.log(`Editors:   ${validatedEditors.length}`);
  console.log(`Brands:    ${validatedBrands.length}  (cities: ${brandCities.size})`);
  console.log(`Campaigns: ${validatedCampaigns.length}  (${JSON.stringify(campaignStatusCounts)})`);
  console.log(`Assignments: ${validatedAssignments.length}  (${JSON.stringify(assignmentStatusCounts)})`);
  console.log(`Media assets: ${validatedMedia.length}`);
  console.log(`Reviews: ${validatedReviews.length}`);
  console.log(`Payouts: ${validatedPayouts.length}  (via splitPayout, one per approved/paid assignment)`);
  console.log(`Notifications: ${validatedNotifications.length}`);
  console.log(`Login events: ${validatedLoginEvents.length}`);
  console.log(`Metrics daily: ${validatedMetrics.length}`);
  console.log(
    `Showcase: ${validatedShowcase.partnerBrands.length} partner brands, ${validatedShowcase.featuredProjects.length} featured projects, ${validatedShowcase.spotlightCreators.length} spotlight creators`,
  );
  console.log(`Gen-Z prompts: ${validatedGenZPrompts.length}`);
  console.log(`Brief fallback: 1 brief`);
  console.log(`Seed:      ${DEMO_SEED}`);
  console.log(`Output:    ${DEMO_DIR}/`);
  console.log(
    `Fixed logins: alex@example.com (freelancer/editor), jordan@example.com (creator), sam@example.com (brand)`,
  );
  console.log(`Password:     password123 (bcrypt hash stored, never plaintext)\n`);
}

if (typeof window === "undefined") {
  main();
}