/**
 * scripts/validate-demo-data.ts — Validation for every file in src/data/demo/.
 *
 * Parses every JSON file through its Zod schema, verifies referential
 * integrity and business rules, then runs Indian-realism checks that FAIL
 * the build when violated.
 *
 * Run:  npx tsx scripts/validate-demo-data.ts
 *       npm run validate:data
 *
 * Exit code is non-zero if any check fails.
 */

import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { splitPayout } from "@/lib/payout";
import {
  UserSchema,
  type User,
  CreatorProfileSchema,
  type CreatorProfile,
  EditorProfileSchema,
  type EditorProfile,
  BrandProfileSchema,
  type BrandProfile,
  CampaignSchema,
  type Campaign,
  AssignmentSchema,
  type Assignment,
  MediaAssetSchema,
  type MediaAsset,
  ReviewCommentSchema,
  type ReviewComment,
  PayoutRecordSchema,
  type PayoutRecord,
  NotificationSchema,
  type Notification,
  LoginEventSchema,
  type LoginEvent,
  MetricsDailySchema,
  type MetricsDaily,
  ShowcaseSchema,
  type Showcase,
  GenZPromptSchema,
  CampaignBriefSchema,
} from "@/lib/schemas";
import {
  INDIAN_CITIES,
  NAME_POOL,
  FICTIONAL_BRANDS,
  BRAND_BLOCKLIST,
  assertBrandNotBlocked,
  FOLLOWER_TIERS,
  tierForFollowers,
  type CityTier,
  type NameRegion,
} from "@/data/seeds";

const DEMO_DIR = path.join(process.cwd(), "src", "data", "demo");

type Check = { file: string; check: string; ok: boolean; detail: string };
const checks: Check[] = [];
let failCount = 0;

function check(file: string, name: string, ok: boolean, detail = ""): void {
  checks.push({ file, check: name, ok, detail });
  if (!ok) failCount += 1;
}

function readJson(file: string): unknown {
  return JSON.parse(fs.readFileSync(path.join(DEMO_DIR, file), "utf8"));
}

// ---------------------------------------------------------------------------
// 1. Load + parse every file through its Zod schema
// ---------------------------------------------------------------------------

const users = UserSchema.array().parse(readJson("users.json")) as User[];
const creators = CreatorProfileSchema.array().parse(readJson("creators.json")) as CreatorProfile[];
const editors = EditorProfileSchema.array().parse(readJson("editors.json")) as EditorProfile[];
const brands = BrandProfileSchema.array().parse(readJson("brands.json")) as BrandProfile[];
const campaigns = CampaignSchema.array().parse(readJson("campaigns.json")) as Campaign[];
const assignments = AssignmentSchema.array().parse(readJson("assignments.json")) as Assignment[];
const mediaAssets = MediaAssetSchema.array().parse(readJson("media_assets.json")) as MediaAsset[];
const reviews = ReviewCommentSchema.array().parse(readJson("reviews.json")) as ReviewComment[];
const payouts = PayoutRecordSchema.array().parse(readJson("payouts.json")) as PayoutRecord[];
const notifications = NotificationSchema.array().parse(readJson("notifications.json")) as Notification[];
const loginEvents = LoginEventSchema.array().parse(readJson("login_events.json")) as LoginEvent[];
const metricsDaily = MetricsDailySchema.array().parse(readJson("metrics-daily.json")) as MetricsDaily[];
const showcase = ShowcaseSchema.parse(readJson("showcase.json")) as Showcase;
const genzPrompts = GenZPromptSchema.array().parse(readJson("genz-prompts.json"));
const briefFallback = CampaignBriefSchema.parse(readJson("brief-fallback.json"));

const userIdSet = new Set(users.map((u) => u.id));
const campaignIdSet = new Set(campaigns.map((c) => c.id));
const creatorIdSet = new Set(creators.map((c) => c.id));
const editorIdSet = new Set(editors.map((e) => e.id));
const mediaIdSet = new Set(mediaAssets.map((m) => m.id));
const assignmentIdSet = new Set(assignments.map((a) => a.id));
const brandById = new Map(brands.map((b) => [b.id, b]));
const campaignById = new Map(campaigns.map((c) => [c.id, c]));
const assignmentById = new Map(assignments.map((a) => [a.id, a]));
const mediaById = new Map(mediaAssets.map((m) => [m.id, m]));
const creatorByHandle = new Map(creators.map((c) => [c.handle, c]));
const userById = new Map(users.map((u) => [u.id, u]));

const genzPromptRows = genzPrompts;
const allFileTexts: Array<{ file: string; text: string }> = [
  { file: "users.json", text: fs.readFileSync(path.join(DEMO_DIR, "users.json"), "utf8") },
  { file: "creators.json", text: fs.readFileSync(path.join(DEMO_DIR, "creators.json"), "utf8") },
  { file: "editors.json", text: fs.readFileSync(path.join(DEMO_DIR, "editors.json"), "utf8") },
  { file: "brands.json", text: fs.readFileSync(path.join(DEMO_DIR, "brands.json"), "utf8") },
  { file: "campaigns.json", text: fs.readFileSync(path.join(DEMO_DIR, "campaigns.json"), "utf8") },
  { file: "assignments.json", text: fs.readFileSync(path.join(DEMO_DIR, "assignments.json"), "utf8") },
  { file: "media_assets.json", text: fs.readFileSync(path.join(DEMO_DIR, "media_assets.json"), "utf8") },
  { file: "reviews.json", text: fs.readFileSync(path.join(DEMO_DIR, "reviews.json"), "utf8") },
  { file: "payouts.json", text: fs.readFileSync(path.join(DEMO_DIR, "payouts.json"), "utf8") },
  { file: "notifications.json", text: fs.readFileSync(path.join(DEMO_DIR, "notifications.json"), "utf8") },
  { file: "login_events.json", text: fs.readFileSync(path.join(DEMO_DIR, "login_events.json"), "utf8") },
  { file: "metrics-daily.json", text: fs.readFileSync(path.join(DEMO_DIR, "metrics-daily.json"), "utf8") },
  { file: "genz-prompts.json", text: fs.readFileSync(path.join(DEMO_DIR, "genz-prompts.json"), "utf8") },
  { file: "brief-fallback.json", text: fs.readFileSync(path.join(DEMO_DIR, "brief-fallback.json"), "utf8") },
  { file: "showcase.json", text: fs.readFileSync(path.join(DEMO_DIR, "showcase.json"), "utf8") },
];

// ---------------------------------------------------------------------------
// 2. Structural checks
// ---------------------------------------------------------------------------

// Row counts (informational + hard expectations for the deterministic seed)
check("users.json", "row count == 45", users.length === 45, `got ${users.length}`);
check("creators.json", "row count == 30", creators.length === 30, `got ${creators.length}`);
check("editors.json", "row count == 15", editors.length === 15, `got ${editors.length}`);
check("brands.json", "row count == 15", brands.length === 15, `got ${brands.length}`);
check("campaigns.json", "row count == 30", campaigns.length === 30, `got ${campaigns.length}`);
check("assignments.json", "row count == 80", assignments.length === 80, `got ${assignments.length}`);
check("media_assets.json", "row count ~200", mediaAssets.length >= 180 && mediaAssets.length <= 230, `got ${mediaAssets.length}`);
check("reviews.json", "row count ~250", reviews.length >= 230 && reviews.length <= 270, `got ${reviews.length}`);
check("payouts.json", "row count == approved+paid assignments",
  payouts.length === assignments.filter((a) => a.status === "approved" || a.status === "paid").length, `got ${payouts.length}`);
check("notifications.json", "row count ~300", notifications.length >= 280 && notifications.length <= 340, `got ${notifications.length}`);
check("login_events.json", "row count ~1500", loginEvents.length >= 1400 && loginEvents.length <= 1600, `got ${loginEvents.length}`);
check("metrics-daily.json", "row count == 90", metricsDaily.length === 90, `got ${metricsDaily.length}`);
check("genz-prompts.json", "row count == 11", genzPromptRows.length === 11);
check("brief-fallback.json", "is a single valid Brief", true, "parsed via CampaignBriefSchema");
check("showcase.json", "12 partner brands / 8 featured projects / 9 spotlight creators",
  showcase.partnerBrands.length === 12 && showcase.featuredProjects.length === 8 && showcase.spotlightCreators.length === 9);

// No duplicate IDs within each file
const idArrays: Array<{ file: string; ids: string[] }> = [
  { file: "users.json", ids: users.map((u) => u.id) },
  { file: "creators.json", ids: creators.map((c) => c.id) },
  { file: "editors.json", ids: editors.map((e) => e.id) },
  { file: "brands.json", ids: brands.map((b) => b.id) },
  { file: "campaigns.json", ids: campaigns.map((c) => c.id) },
  { file: "assignments.json", ids: assignments.map((a) => a.id) },
  { file: "media_assets.json", ids: mediaAssets.map((m) => m.id) },
  { file: "reviews.json", ids: reviews.map((r) => r.id) },
  { file: "payouts.json", ids: payouts.map((p) => p.id) },
  { file: "notifications.json", ids: notifications.map((n) => n.id) },
  { file: "login_events.json", ids: loginEvents.map((le) => le.id) },
  { file: "showcase.json", ids: [
    ...showcase.partnerBrands.map((b) => b.id),
    ...showcase.featuredProjects.map((p) => p.id),
    ...showcase.spotlightCreators.map((s) => s.id),
  ] },
];
for (const { file, ids } of idArrays) {
  const dupes = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
  check(file, "no duplicate IDs", dupes.length === 0, dupes.length > 0 ? dupes.join(", ") : "");
}
// No duplicate emails / displayNames / handles
const userEmails = users.map((u) => u.email);
const userNames = users.map((u) => u.displayName);
check("users.json", "no duplicate emails", userEmails.length === new Set(userEmails).size);
check("users.json", "no duplicate displayNames", userNames.length === new Set(userNames).size);
const creatorHandles = creators.map((c) => c.handle);
check("creators.json", "no duplicate creator handles", creatorHandles.length === new Set(creatorHandles).size);

// ---------------------------------------------------------------------------
// 3. Referential integrity
// ---------------------------------------------------------------------------

for (const a of assignments) {
  check("assignments.json", `FK campaign ${a.campaignId}`, campaignIdSet.has(a.campaignId));
  check("assignments.json", `FK creator ${a.creatorId}`, creatorIdSet.has(a.creatorId));
  if (a.editorId !== null && a.editorId !== undefined) {
    check("assignments.json", `FK editor ${a.editorId}`, editorIdSet.has(a.editorId));
  }
}
for (const r of reviews) {
  check("reviews.json", `FK assignment ${r.assignmentId}`, assignmentIdSet.has(r.assignmentId));
  check("reviews.json", `FK author ${r.authorId}`, userIdSet.has(r.authorId));
  if (r.mediaAssetId !== null && r.mediaAssetId !== undefined) {
    check("reviews.json", `FK mediaAsset ${r.mediaAssetId}`, mediaIdSet.has(r.mediaAssetId));
    if (mediaIdSet.has(r.mediaAssetId)) {
      check("reviews.json", `mediaAsset ${r.mediaAssetId} belongs to assignment ${r.assignmentId}`, mediaById.get(r.mediaAssetId)!.assignmentId === r.assignmentId);
    }
  }
}
for (const m of mediaAssets) {
  check("media_assets.json", `FK assignment ${m.assignmentId}`, assignmentIdSet.has(m.assignmentId));
  check("media_assets.json", `FK uploader ${m.uploadedBy}`, userIdSet.has(m.uploadedBy));
}
for (const p of payouts) {
  check("payouts.json", `FK assignment ${p.assignmentId}`, assignmentIdSet.has(p.assignmentId));
}
for (const n of notifications) {
  check("notifications.json", `FK user ${n.userId}`, userIdSet.has(n.userId));
}
for (const le of loginEvents) {
  check("login_events.json", `FK user ${le.userId}`, userIdSet.has(le.userId));
}

// Showcase: references only seed-pool entries and real demo records
const fictionalBrandNames = new Set(FICTIONAL_BRANDS.map((b) => b.name));
for (const pb of showcase.partnerBrands) {
  check("showcase.json", `partner brand ${pb.name} is in seed pool`, fictionalBrandNames.has(pb.name));
  check("showcase.json", `partner brand ${pb.name} not blocklisted`, (() => { try { assertBrandNotBlocked(pb.name); return true; } catch { return false; } })());
}
for (const fp of showcase.featuredProjects) {
  check("showcase.json", `featured project creator ${fp.creatorHandle} is a real creator`, creatorByHandle.has(fp.creatorHandle));
  const match = campaigns.find((c) =>
    c.title === fp.title && c.budgetInr === fp.budgetInr && c.status === fp.status &&
    brandById.get(c.brandId)!.companyName === fp.brandName,
  );
  check("showcase.json", `featured project "${fp.title}" matches a real campaign",`, !!match);
}
for (const sc of showcase.spotlightCreators) {
  const creator = creatorByHandle.get(sc.handle);
  check("showcase.json", `spotlight creator ${sc.handle} is a real creator`, !!creator);
  if (creator) {
    const owner = userById.get(creator.userId);
    check("showcase.json", `spotlight creator ${sc.handle} displayName matches`, owner ? owner.displayName === sc.displayName : true);
    check("showcase.json", `spotlight creator ${sc.handle} fields match`,
      JSON.stringify(creator.niches) === JSON.stringify(sc.niches) &&
      creator.ratingAvg === sc.ratingAvg &&
      creator.completedProjects === sc.completedProjects &&
      JSON.stringify(creator.portfolio) === JSON.stringify(sc.portfolio));
  }
}

// ---------------------------------------------------------------------------
// 4. Business rules
// ---------------------------------------------------------------------------

// Payout parts sum exactly to the agreed (campaign) budget, computed via splitPayout()
for (const p of payouts) {
  const a = assignmentById.get(p.assignmentId)!;
  const c = campaignById.get(a.campaignId)!;
  const sum = p.creatorInr + p.editorInr + p.platformInr;
  const split = splitPayout(c.budgetInr);
  check("payouts.json", `payout ${p.id} parts sum to campaign budget ${c.budgetInr}`, sum === c.budgetInr, `got ${sum}`);
  check("payouts.json", `payout ${p.id} equals splitPayout()`,
    p.creatorInr === split.creatorInr && p.editorInr === split.editorInr && p.platformInr === split.platformInr);
  check("payouts.json", `payout ${p.id} status rule`, p.status === (a.status === "paid" ? "released" : "pending"));
}

// Every assignment status has >= 6 rows
const statusCounts: Record<string, number> = {};
for (const a of assignments) statusCounts[a.status] = (statusCounts[a.status] ?? 0) + 1;
for (const status of ["invited", "accepted", "in_edit", "in_review", "approved", "paid"] as const) {
  check("assignments.json", `status ${status} >= 6 rows`, (statusCounts[status] ?? 0) >= 6, `got ${statusCounts[status] ?? 0}`);
}

// statusHistory monotonic: starts at invited@createdAt, strictly increasing, ends at current status
for (const a of assignments) {
  const h = a.statusHistory;
  check("assignments.json", `assignment ${a.id} statusHistory non-empty`, h.length >= 1);
  check("assignments.json", `assignment ${a.id} history starts at invited@createdAt`,
    h.length >= 1 && h[0].status === "invited" && h[0].at === a.createdAt);
  check("assignments.json", `assignment ${a.id} history ends at current status`,
    h.length >= 1 && h[h.length - 1].status === a.status);
  let prevMs = new Date(h[0].at).getTime();
  let monotonic = true;
  for (let i = 1; i < h.length; i++) {
    const curMs = new Date(h[i].at).getTime();
    if (curMs <= prevMs) monotonic = false;
    prevMs = curMs;
  }
  check("assignments.json", `assignment ${a.id} statusHistory monotonic`, monotonic);
}

// Review videoSecond <= asset duration
for (const r of reviews) {
  check("reviews.json", `review ${r.id} videoSecond present`, r.videoSecond !== null && r.videoSecond !== undefined);
  if (r.mediaAssetId && mediaIdSet.has(r.mediaAssetId)) {
    const asset = mediaById.get(r.mediaAssetId)!;
    if (asset.durationSec != null) {
      check("reviews.json", `review ${r.id} videoSecond <= asset duration`,
        r.videoSecond != null && r.videoSecond <= asset.durationSec,
        `videoSecond=${r.videoSecond} duration=${asset.durationSec}`);
    }
  }
}

// ---------------------------------------------------------------------------
// 5. Fixed login accounts with valid bcrypt hash
// ---------------------------------------------------------------------------

const fixedEmails = ["alex@example.com", "jordan@example.com", "sam@example.com", "admin@example.com"];
for (const email of fixedEmails) {
  const u = users.find((x) => x.email === email);
  check("users.json", `fixed account ${email} exists`, !!u);
  if (u) {
    check("users.json", `fixed account ${email} has valid bcrypt hash`, bcrypt.compareSync("password123", u.passwordHash), "hash mismatch");
  }
}

// ---------------------------------------------------------------------------
// 6. Indian-realism checks (FAIL the build)
// ---------------------------------------------------------------------------

// 6a. Name region matches city region (>= 90% of profiles; fixed accounts exempt)
const cityByName = new Map(INDIAN_CITIES.map((c) => [c.city, c]));
const fixedProfileIds = new Set([creators[0].id, editors[0].id, brands[0].id]);
let nameMatchChecked = 0;
let nameMatchOk = 0;
for (const profile of [...creators, ...editors, ...brands]) {
  if (fixedProfileIds.has(profile.id)) continue;
  const user = userById.get(profile.userId);
  if (!user) continue;
  const cityEntry = cityByName.get(profile.city);
  if (!cityEntry) continue;
  const region: NameRegion = cityEntry.nameRegion;
  const pools = [...Object.values(NAME_POOL.firstNames[region]).flat(), ...NAME_POOL.surnames[region]];
  const tokens = user.displayName.split(/\s+/);
  if (tokens.some((t) => pools.includes(t))) nameMatchOk += 1;
  nameMatchChecked += 1;
}
const nameMatchRate = nameMatchChecked === 0 ? 1 : nameMatchOk / nameMatchChecked;
check("profiles", `name region matches city region >= 90%`, nameMatchRate >= 0.90, `${Math.round(nameMatchRate * 100)}% (${nameMatchOk}/${nameMatchChecked})`);

// 6b. City tier mix within 5 points of target (40/45/15 tier1/tier2/tier3)
const tierTargets: Record<CityTier, number> = { tier1: 40, tier2: 45, tier3: 15 };
const tierProfileCounts: Record<CityTier, number> = { tier1: 0, tier2: 0, tier3: 0 };
let tierProfiles = 0;
for (const profile of [...creators, ...editors, ...brands]) {
  const cityEntry = cityByName.get(profile.city);
  if (!cityEntry) continue;
  tierProfileCounts[cityEntry.tier] += 1;
  tierProfiles += 1;
}
for (const tier of ["tier1", "tier2", "tier3"] as CityTier[]) {
  const actual = tierProfiles === 0 ? 0 : (tierProfileCounts[tier] / tierProfiles) * 100;
  const diff = Math.abs(actual - tierTargets[tier]);
  check("profiles", `tier ${tier} mix within 5 points of ${tierTargets[tier]}%`, diff <= 5, `${actual.toFixed(1)}%`);
}

// 6c. Price non-decreasing with follower tier (band within published tier band)
const pricingTierOf = (followers: number): string => tierForFollowers(followers).label;
let priceTierOk = true;
const tierMinPrice: Record<string, number[]> = {};
for (const c of creators) {
  const totalFollowers = Math.max(...c.platforms.map((p) => p.followers));
  const ptier = pricingTierOf(totalFollowers);
  const published = FOLLOWER_TIERS.find((t) => t.label === ptier)!;
  const inBand = c.priceBandInr.min >= published.basePriceMin && c.priceBandInr.max <= published.basePriceMax;
  if (!inBand) priceTierOk = false;
  check("creators.json", `creator ${c.id} price band within tier ${ptier}`, inBand, `${c.priceBandInr.min}-${c.priceBandInr.max} vs ${published.basePriceMin}-${published.basePriceMax}`);
  (tierMinPrice[ptier] ??= []).push(c.priceBandInr.min);
}
let priceNonDecreasing = true;
let prevMin = -1;
for (const label of ["nano", "micro", "mid", "macro", "mega"]) {
  const mins = tierMinPrice[label];
  if (!mins || mins.length === 0) continue;
  const floor = Math.min(...mins);
  if (prevMin >= 0 && floor < prevMin) priceNonDecreasing = false;
  prevMin = floor;
}
check("creators.json", "creator price band min non-decreasing with follower tier", priceNonDecreasing && priceTierOk);

// 6d. Engagement rate decreases with followers (within published tier range)
let engagementOk = true;
const tierEr: Record<string, number[]> = {};
for (const c of creators) {
  for (const p of c.platforms) {
    const ptier = pricingTierOf(p.followers);
    const published = FOLLOWER_TIERS.find((t) => t.label === ptier)!;
    const inRange = p.engagementRate >= published.engagementRateMin && p.engagementRate <= published.engagementRateMax;
    if (!inRange) engagementOk = false;
    (tierEr[ptier] ??= []).push(p.engagementRate);
    check("creators.json", `creator ${c.id} platform ${p.platform} engagementRate within tier ${ptier} range`,
      inRange, `${(p.engagementRate * 100).toFixed(1)}% vs ${(published.engagementRateMin * 100).toFixed(0)}-${(published.engagementRateMax * 100).toFixed(0)}%`);
  }
}
let engagementDecreasing = true;
let prevMean = 1;
for (const label of ["nano", "micro", "mid", "macro", "mega"]) {
  const ers = tierEr[label];
  if (!ers || ers.length === 0) continue;
  const mean = ers.reduce((a, b) => a + b, 0) / ers.length;
  if (prevMean < 1 && mean > prevMean + 1e-9) engagementDecreasing = false;
  prevMean = mean;
}
check("creators.json", "mean engagementRate non-increasing with follower tier", engagementDecreasing && engagementOk);

// 6e. No brand matches the blocklist
let blocklistOk = true;
for (const b of brands) {
  try { assertBrandNotBlocked(b.companyName); } catch { blocklistOk = false; check("brands.json", `brand ${b.companyName} not blocklisted`, false, "blocklisted"); }
}
for (const pb of showcase.partnerBrands) {
  try { assertBrandNotBlocked(pb.name); } catch { blocklistOk = false; check("showcase.json", `partner brand ${pb.name} not blocklisted`, false, "blocklisted"); }
}
check("brands/showcase", "no brand matches the blocklist", blocklistOk);

// 6f. No email outside example.com/.org
const emailOk = users.every((u) => u.email.endsWith("@example.com") || u.email.endsWith("@example.org"));
check("users.json", "all emails on example.com/.org", emailOk);

// 6g. No phone / Aadhaar / PAN / GSTIN patterns anywhere
const phoneRegex = /\b\d{10}\b/;
const aadhaarRegex = /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/;
const panRegex = /\b[A-Z]{5}\d{4}[A-Z]\b/;
const gstinRegex = /\b\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[A-Z0-9]\b/;
let piiOk = true;
for (const { file, text } of allFileTexts) {
  for (const [label, re] of [["phone", phoneRegex], ["aadhaar", aadhaarRegex], ["PAN", panRegex], ["GSTIN", gstinRegex]] as const) {
    const m = text.match(re);
    if (m) { piiOk = false; check(file, `no ${label}-like pattern`, false, m.slice(0, 5).join(", ")); }
  }
}
check("all files", "no phone/Aadhaar/PAN/GSTIN-like patterns anywhere", piiOk);

// 6h. Review comments do not repeat beyond the allowed repeat count (max 2 identical)
const commentCounts: Record<string, number> = {};
for (const r of reviews) commentCounts[r.comment] = (commentCounts[r.comment] ?? 0) + 1;
const overusedComments = Object.entries(commentCounts).filter(([, c]) => c > 2);
check("reviews.json", "no review comment repeated more than twice", overusedComments.length === 0,
  overusedComments.length > 0 ? overusedComments.map(([c, n]) => `"${c}" x${n}`).join("; ") : "");

// 6i. Timestamps: valid ISO, offset Z or +05:30; login events in IST window (06:00-23:00)
const datetimeFields: Array<{ file: string; id: string; value: string | null | undefined }> = [];
for (const u of users) { datetimeFields.push({ file: "users.json", id: u.id, value: u.createdAt }); if (u.lastLoginAt) datetimeFields.push({ file: "users.json", id: u.id, value: u.lastLoginAt }); }
for (const c of creators) datetimeFields.push({ file: "creators.json", id: c.id, value: c.joinedAt });
for (const c of campaigns) { datetimeFields.push({ file: "campaigns.json", id: c.id, value: c.createdAt }); datetimeFields.push({ file: "campaigns.json", id: c.id, value: c.deadline }); }
for (const a of assignments) {
  datetimeFields.push({ file: "assignments.json", id: a.id, value: a.createdAt });
  for (const h of a.statusHistory) datetimeFields.push({ file: "assignments.json", id: a.id, value: h.at });
}
for (const m of mediaAssets) datetimeFields.push({ file: "media_assets.json", id: m.id, value: m.createdAt });
for (const r of reviews) datetimeFields.push({ file: "reviews.json", id: r.id, value: r.createdAt });
for (const n of notifications) datetimeFields.push({ file: "notifications.json", id: n.id, value: n.createdAt });
for (const le of loginEvents) datetimeFields.push({ file: "login_events.json", id: le.id, value: le.at });

let tsOk = true;
for (const df of datetimeFields) {
  const ok = z.string().datetime().safeParse(df.value).success && (df.value!.endsWith("Z") || /\+05:30$/.test(df.value!));
  if (!ok) { tsOk = false; check("timestamps", `${df.file}:${df.id} valid ISO +05:30/Z`, false, String(df.value)); }
}
check("timestamps", "all timestamps valid ISO datetime (Z or +05:30)", tsOk);

let loginWindowOk = true;
for (const le of loginEvents) {
  const istHour = new Date(new Date(le.at).getTime() + 330 * 60 * 1000).getUTCHours();
  if (istHour < 6 || istHour > 23) { loginWindowOk = false; check("login_events.json", `login ${le.id} IST hour 06:00-23:00`, false, `IST hour ${istHour}`); }
}
check("login_events.json", "all login events within IST 06:00-23:00", loginWindowOk);

// 6j. INR fields are integers
const inrChecks: Array<{ file: string; id: string; value: unknown }> = [];
for (const c of campaigns) inrChecks.push({ file: "campaigns.json", id: c.id, value: c.budgetInr });
for (const a of assignments) inrChecks.push({ file: "assignments.json", id: a.id, value: a.agreedPriceInr });
for (const p of payouts) {
  inrChecks.push({ file: "payouts.json", id: p.id, value: p.creatorInr });
  inrChecks.push({ file: "payouts.json", id: p.id, value: p.editorInr });
  inrChecks.push({ file: "payouts.json", id: p.id, value: p.platformInr });
}
for (const c of creators) {
  inrChecks.push({ file: "creators.json", id: c.id, value: c.priceBandInr.min });
  inrChecks.push({ file: "creators.json", id: c.id, value: c.priceBandInr.max });
}
for (const e of editors) inrChecks.push({ file: "editors.json", id: e.id, value: e.pricePerReelInr });
for (const b of brands) {
  inrChecks.push({ file: "brands.json", id: b.id, value: b.monthlyBudgetBandInr.min });
  inrChecks.push({ file: "brands.json", id: b.id, value: b.monthlyBudgetBandInr.max });
}
for (const fp of showcase.featuredProjects) inrChecks.push({ file: "showcase.json", id: fp.id, value: fp.budgetInr });
for (const m of metricsDaily) inrChecks.push({ file: "metrics-daily.json", id: m.date, value: m.gmvInr });
let inrOk = true;
for (const ic of inrChecks) {
  if (!Number.isInteger(ic.value)) { inrOk = false; check("INR fields", `${ic.file}:${ic.id} is integer`, false, String(ic.value)); }
}
check("INR fields", "all INR amounts are integers", inrOk);

// 6k. Metrics daily: activeUsers consistent with login_events
const activeByDate = new Map<string, Set<string>>();
for (const le of loginEvents) {
  const key = new Date(le.at).toISOString().slice(0, 10);
  let s = activeByDate.get(key);
  if (!s) { s = new Set(); activeByDate.set(key, s); }
  s.add(le.userId);
}
let metricsConsistent = true;
for (const m of metricsDaily) {
  const expected = (activeByDate.get(m.date) ?? new Set()).size;
  if (m.activeUsers !== expected) { metricsConsistent = false; check("metrics-daily.json", `date ${m.date} activeUsers consistent with login events`, false, `metrics=${m.activeUsers} events=${expected}`); }
}
check("metrics-daily.json", "activeUsers consistent with login_events", metricsConsistent);

// ---------------------------------------------------------------------------
// 7. Report
// ---------------------------------------------------------------------------

const passCount = checks.length - failCount;
const colFile = Math.max(22, ...checks.map((c) => c.file.length));
const colCheck = Math.max(38, ...checks.map((c) => c.check.length));
console.log(`\n=== Demo data validation (${new Date().toISOString()}) ===`);
console.log("-".repeat(colFile + colCheck + 14));
console.log(" FILE".padEnd(colFile + 1) + " CHECK".padEnd(colCheck + 1) + " STATUS  DETAIL");
console.log("-".repeat(colFile + colCheck + 14));
for (const c of checks) {
  console.log(
    c.file.padEnd(colFile) + " " + c.check.padEnd(colCheck) + " " + (c.ok ? "PASS  " : "FAIL  ") + c.detail,
  );
}
console.log("-".repeat(colFile + colCheck + 14));
console.log(`TOTAL: ${checks.length} checks, ${passCount} PASS, ${failCount} FAIL`);
if (failCount > 0) {
  console.log("RESULT: FAIL — fix the checks above before committing.");
  process.exit(1);
}
console.log("RESULT: PASS — all checks green.");
process.exit(0);

