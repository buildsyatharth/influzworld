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
} from "@/lib/schemas";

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

const INDIAN_CITIES = [
  { city: "Mumbai", state: "Maharashtra", languages: ["Marathi", "Hindi", "English"] },
  { city: "Delhi", state: "Delhi", languages: ["Hindi", "English"] },
  { city: "Bengaluru", state: "Karnataka", languages: ["Kannada", "English", "Hindi"] },
  { city: "Hyderabad", state: "Telangana", languages: ["Telugu", "Hindi", "English"] },
  { city: "Chennai", state: "Tamil Nadu", languages: ["Tamil", "English"] },
  { city: "Kolkata", state: "West Bengal", languages: ["Bengali", "English", "Hindi"] },
  { city: "Pune", state: "Maharashtra", languages: ["Marathi", "Hindi", "English"] },
  { city: "Indore", state: "Madhya Pradesh", languages: ["Hindi", "English"] },
  { city: "Bhopal", state: "Madhya Pradesh", languages: ["Hindi", "English"] },
  { city: "Jaipur", state: "Rajasthan", languages: ["Hindi", "Rajasthani", "English"] },
  { city: "Lucknow", state: "Uttar Pradesh", languages: ["Hindi", "Urdu", "English"] },
  { city: "Ahmedabad", state: "Gujarat", languages: ["Gujarati", "Hindi", "English"] },
  { city: "Kochi", state: "Kerala", languages: ["Malayalam", "English"] },
  { city: "Coimbatore", state: "Tamil Nadu", languages: ["Tamil", "English"] },
  { city: "Nagpur", state: "Maharashtra", languages: ["Marathi", "Hindi", "English"] },
] as const;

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
  }> = [];
  const usedEmails = new Set<string>();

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
    const first = fakerEN_IN.person.firstName();
    const last = fakerEN_IN.person.lastName();
    const email = uniqueEmail(`${first.toLowerCase()}.${last.toLowerCase()}@example.com`, usedEmails);

    users.push({
      id: userId,
      email,
      passwordHash: LOGIN_PASSWORD_HASH,
      role,
      displayName: `${first} ${last}`,
      avatarUrl: avatarUrl(i + 5),
      createdAt: isoDate(-fakerEN_IN.number.int({ min: 5, max: 120 })),
      lastLoginAt: isoDate(-fakerEN_IN.number.int({ min: 0, max: 7 })),
    });
  }

  return users;
}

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
  const engagementRate = Math.round(
    fakerEN_IN.number.float({ min: 0.015, max: 0.09 }) * 10000,
  ) / 10000;

  return platforms.map((platform, idx) => {
    const platformFollowers = Math.floor(
      followers * fakerEN_IN.number.float({ min: 0.7, max: 1.0 }),
    );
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
    const city = pickOne(INDIAN_CITIES);
    const niche = pickOne(CREATOR_NICHES);
    const totalFollowers = fakerEN_IN.number.int({ min: 3000, max: 900_000 });
    const platforms = generatePlatforms(totalFollowers, `creator_${i + 1}`, i);
    const priceBand = priceBandForFollowers(totalFollowers);

    const skills = pickSome(
      ["video editing", "storytelling", "content strategy", "branding", "motion graphics", "photography", "copywriting", "community management"],
      3,
      6,
    );

    const languages = pickSome(city.languages, 1, 3);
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
      city: city.city,
      state: city.state,
      languages,
      platforms,
      priceBandInr: priceBand,
      ratingAvg: isJordan ? 4.8 : ratingInRange(3.8, 5.0),
      ratingCount: isJordan ? 214 : fakerEN_IN.number.int({ min: 8, max: 300 }),
      completedProjects: isJordan ? 156 : fakerEN_IN.number.int({ min: 0, max: 200 }),
      availability: fakerEN_IN.helpers.arrayElement(["available", "busy"]),
      bio: `${niche} creator based in ${city.city}. ${fakerEN_IN.lorem.sentence()}`,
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
    const city = pickOne(INDIAN_CITIES);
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
      city: city.city,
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
    const city = pickOne(INDIAN_CITIES);
    const industry = pickOne(BRAND_INDUSTRIES);
    const budgetMin = fakerEN_IN.number.int({ min: 150_000, max: 500_000 });
    const budgetMax = budgetMin + fakerEN_IN.number.int({ min: 100_000, max: 1_000_000 });
    const companySize = fakerEN_IN.helpers.arrayElement([
      "1-10", "11-50", "51-200", "201-500", "501+",
    ]);

    const slug = slugify(
      isSam ? "DesiWeave Threads" : `${companySize}-${industry}-${city.city}`,
    );

    const brand = {
      id: `brd_${String(i + 1).padStart(8, "0")}`,
      userId,
      companyName: isSam
        ? "DesiWeave Threads"
        : `${fakerEN_IN.company.name()} ${pickOne(["Labs", "Works", "Co.", "Studio", "India"])}`,
      industry,
      city: city.city,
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
// Main: generate, validate via Zod, write JSON
// ---------------------------------------------------------------------------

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