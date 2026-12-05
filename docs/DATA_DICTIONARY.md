# InfluzWorld Data Dictionary

Source of truth: `src/lib/schemas.ts` (Zod). All domain types are derived via `z.infer<typeof Schema>`.
ID prefixes are enforced at runtime by Zod regex in `prefixedId()`.

## ID Prefix Convention

| Prefix | Entity | Regex |
|--------|--------|-------|
| `usr_` | User | `^usr_[a-zA-Z0-9_-]+$` |
| `crt_` | CreatorProfile | `^crt_[a-zA-Z0-9_-]+$` |
| `edt_` | EditorProfile | `^edt_[a-zA-Z0-9_-]+$` |
| `brd_` | BrandProfile | `^brd_[a-zA-Z0-9_-]+$` |
| `cmp_` | Campaign | `^cmp_[a-zA-Z0-9_-]+$` |
| `asg_` | Assignment | `^asg_[a-zA-Z0-9_-]+$` |
| `rev_` | ReviewComment | `^rev_[a-zA-Z0-9_-]+$` |
| `med_` | MediaAsset | `^med_[a-zA-Z0-9_-]+$` |
| `pay_` | PayoutRecord | `^pay_[a-zA-Z0-9_-]+$` |
| `ntf_` | Notification | `^ntf_[a-zA-Z0-9_-]+$` |
| `log_` | LoginEvent | `^log_[a-zA-Z0-9_-]+$` |

---

## Row counts (generated output, src/data/demo/)

All counts are deterministic for the fixed seed (20261204).

| File | Rows | Notes |
|------|------|-------|
| users.json | 45 | 3 fixed logins (alex/jordan/sam) + 1 admin + 41 across creator/editor/brand/freelancer |
| creators.json | 30 | Indian creators; city tier mix ~40/45/15 (tier1/tier2/tier3) |
| editors.json | 15 | |
| brands.json | 15 | Fictional D2C/startup brands (BRAND_BLOCKLIST respected) |
| campaigns.json | 30 | draft 3 / open 10 / in_progress 9 / completed 6 / cancelled 2 |
| assignments.json | 80 | every status ≥ 12 (invited 12, accepted 13, in_edit 13, in_review 12, approved 15, paid 15) |
| media_assets.json | 205 | raw/edit/final/thumbnail per assignment stage; cdn.example.com URLs only |
| reviews.json | 252 | Hinglish copy; videoSecond within asset duration |
| payouts.json | 30 | one per approved/paid assignment; 60/20/20 split via splitPayout() |
| notifications.json | 319 | Derived from real events; payout notifications mention UPI |
| login_events.json | ~1,500 | 90 days (2026-03-02..2026-05-30); weekday-heavy, 20:00-23:00 IST peaks, festival/IPL spikes |
| metrics-daily.json | 90 | activeUsers derived exactly from login_events; simulated signups/campaignsCreated/gmvInr |
| showcase.json | 12 / 8 / 9 | partnerBrands / featuredProjects / spotlightCreators (seed-pool entries only) |
| genz-prompts.json | 11 | Gen-Z onboarding prompts, Indian English + light Hinglish |
| brief-fallback.json | 1 | Single CampaignBrief used when the AI route fails |

---

## 1. User

| Field | Type | Required | Example | Referenced By |
|-------|------|----------|---------|---------------|
| id | string (usr_*) | Yes | `usr_abc123` | CreatorProfile.userId, EditorProfile.userId, BrandProfile.userId, Notification.userId, LoginEvent.userId |
| email | string (email) | Yes | `creator@example.com` | — |
| passwordHash | string | Yes | `$2b$10$...` | — |
| role | "freelancer\|creator\|brand\|editor\|admin" | Yes | `creator` | LoginEvent.role |
| displayName | string (1-64) | Yes | `Aryan Sharma` | — |
| avatarUrl | string (url)\|null | No | `https://cdn.example.com/avatars/1.png` | — |
| createdAt | string (datetime) | Yes | `2025-01-10T09:00:00Z` | — |
| lastLoginAt | string (datetime)\|null | No | `2025-06-01T14:30:00Z` | — |

Create input: `UserCreateInput` (omits id, createdAt, lastLoginAt)
Update input: `UserUpdateInput` (partial; omits id)

---

## 2. CreatorProfile

| Field | Type | Required | Example | Referenced By |
|-------|------|----------|---------|---------------|
| id | string (crt_*) | Yes | `crt_abc123` | Assignment.creatorId |
| userId | string | Yes | `usr_abc123` | User.id |
| handle | string (2-32) | Yes | `arya_edits` | — |
| niches | string[] (min 1) | Yes | `["editing", "reels", "wedding"]` | — |
| skills | string[] (min 1) | Yes | `["premiere", "after-effects", "color-grading"]` | — |
| city | string | Yes | `Mumbai` | — |
| state | string | Yes | `Maharashtra` | — |
| languages | string[] (min 1) | Yes | `["Hindi", "English"]` | — |
| platforms | CreatorPlatform[] (min 1) | Yes | see below | — |
| priceBandInr | {min, max} | Yes | `{min: 50000, max: 150000}` | — |
| ratingAvg | number (0-5) | Yes (default 0) | `4.8` | — |
| ratingCount | number (int, >=0) | Yes (default 0) | `42` | — |
| completedProjects | number (int, >=0) | Yes (default 0) | `18` | — |
| availability | "available"\|"busy" | Yes (default "available") | `available` | — |
| bio | string (max 500)\|null | No | `Delhi-based editor \| wedding & reels specialist` | — |
| portfolio | CreatorPortfolioItem[] | Yes (default []) | see below | — |
| verified | boolean | Yes (default false) | `false` | — |
| joinedAt | string (datetime) | Yes | `2025-01-10T09:00:00Z` | — |

### CreatorPlatform (nested in CreatorProfile.platforms)

| Field | Type | Required | Example |
|-------|------|----------|---------|
| platform | "instagram"\|"youtube"\|"shorts"\|"x" | Yes | `instagram` |
| handle | string (1-64) | Yes | `@arya_edits` |
| followers | number (int, >=0) | Yes | `125000` |
| avgViews | number (int, >=0) | Yes | `45000` |
| engagementRate | number (0-1) | Yes | `0.042` |

### CreatorPortfolioItem (nested in CreatorProfile.portfolio)

| Field | Type | Required | Example |
|-------|------|----------|---------|
| title | string (1-120) | Yes | `Wedding Reel — Sharma-Kapur` |
| thumbnailUrl | string (url) | Yes | `https://cdn.example.com/thumbs/1.jpg` |
| link | string (url) | Yes | `https://youtube.com/watch?v=abc123` |

Create input: `CreatorProfileCreateInput` (omits id, joinedAt, computed fields)
Update input: `CreatorProfileUpdateInput` (partial; omits id)

---

## 3. EditorProfile

| Field | Type | Required | Example | Referenced By |
|-------|------|----------|---------|---------------|
| id | string (edt_*) | Yes | `edt_abc123` | Assignment.editorId |
| userId | string | Yes | `usr_abc123` | User.id |
| tools | string[] (min 1) | Yes | `["premiere", "davinci-resolve"]` | — |
| specialties | string[] (min 1) | Yes | `["wedding", "reels", "corporate"]` | — |
| turnaroundHours | number (int, >0) | Yes | `48` | — |
| pricePerReelInr | number (int, >=0) | Yes | `15000` | — |
| ratingAvg | number (0-5) | Yes (default 0) | `4.9` | — |
| completedJobs | number (int, >=0) | Yes (default 0) | `32` | — |
| city | string | Yes | `Mumbai` | — |
| portfolio | EditorPortfolioItem[] | Yes (default []) | see below | — |

### EditorPortfolioItem

| Field | Type | Required | Example |
|-------|------|----------|---------|
| title | string (1-120) | Yes | `Fashion Reel — Lakmé FW24` |
| thumbnailUrl | string (url) | Yes | `https://cdn.example.com/thumbs/2.jpg` |
| link | string (url) | Yes | `https://youtube.com/watch?v=def456` |

Create input: `EditorProfileCreateInput` (omits id)
Update input: `EditorProfileUpdateInput` (partial; omits id)

---

## 4. BrandProfile

| Field | Type | Required | Example | Referenced By |
|-------|------|----------|---------|---------------|
| id | string (brd_*) | Yes | `brd_abc123` | Campaign.brandId |
| userId | string | Yes | `usr_abc123` | User.id |
| companyName | string (1-120) | Yes | `Example Foods Pvt. Ltd.` | — |
| industry | string (1-80) | Yes | `packaged-foods` | — |
| city | string | Yes | `Bengaluru` | — |
| companySize | "1-10"\|"11-50"\|"51-200"\|"201-500"\|"501+" | Yes | `51-200` | — |
| monthlyBudgetBandInr | {min, max} | Yes | `{min: 500000, max: 2000000}` | — |
| website | string (url)\|null | No | `https://examplefoods.in` | — |
| logoUrl | string (url)\|null | No | `https://cdn.example.com/logos/1.png` | — |
| verified | boolean | Yes (default false) | `false` | — |
| description | string (max 500)\|null | No | `Ready-to-eat meals with regional flavours` | — |

Create input: `BrandProfileCreateInput` (omits id)
Update input: `BrandProfileUpdateInput` (partial; omits id)

---

## 5. Campaign

| Field | Type | Required | Example | Referenced By |
|-------|------|----------|---------|---------------|
| id | string (cmp_*) | Yes | `cmp_abc123` | Assignment.campaignId |
| brandId | string | Yes | `brd_abc123` | BrandProfile.id |
| title | string (1-120) | Yes | `Summer Reels Campaign` | — |
| niche | string (1-80) | Yes | `fashion` | — |
| platforms | Platform[] (min 1) | Yes | `["instagram", "shorts"]` | — |
| objective | string (1-500) | Yes | `Drive awareness for new summer collection` | — |
| deliverables | CampaignDeliverable[] (min 1) | Yes | see below | — |
| budgetInr | number (int, >0) | Yes | `500000` | PayoutRecord |
| deadline | string (datetime) | Yes | `2025-07-15T18:00:00Z` | — |
| status | "draft"\|"open"\|"in_progress"\|"completed"\|"cancelled" | Yes (default "draft") | `open` | — |
| brief | CampaignBrief | Yes | see below | — |
| followerRange | {min, max} | Yes | `{min: 10000, max: 500000}` | — |
| applicantsCount | number (int, >=0) | Yes (default 0) | `12` | — |
| createdAt | string (datetime) | Yes | `2025-06-01T10:00:00Z` | — |

### CampaignDeliverable

| Field | Type | Required | Example |
|-------|------|----------|---------|
| type | string (1-64) | Yes | `reel` |
| count | number (int, >0) | Yes | `4` |

### CampaignBrief

| Field | Type | Required | Example |
|-------|------|----------|---------|
| objective | string (1-500) | Yes | `Launch awareness campaign` |
| deliverables | string[] (min 1) | Yes | `["4 reels", "2 stories"]` |
| hooks | string[] (min 1) | Yes | `["Summer vibes", "Beat the heat"]` |
| tone | string (1-64) | Yes | `energetic` |

### CampaignFollowerRange

| Field | Type | Required | Example |
|-------|------|----------|---------|
| min | number (int, >=0) | Yes | `10000` |
| max | number (int, >=0) | Yes | `500000` |

Create input: `CampaignCreateInput` (omits id, createdAt, applicantsCount, status default)
Update input: `CampaignUpdateInput` (partial; omits id)

---

## 6. Assignment

| Field | Type | Required | Example | Referenced By |
|-------|------|----------|---------|---------------|
| id | string (asg_*) | Yes | `asg_abc123` | ReviewComment.assignmentId, MediaAsset.assignmentId, PayoutRecord.assignmentId |
| campaignId | string | Yes | `cmp_abc123` | Campaign.id |
| creatorId | string | Yes | `crt_abc123` | CreatorProfile.id |
| editorId | string\|null | No | `edt_abc123` | EditorProfile.id |
| status | "invited"\|"accepted"\|"in_edit"\|"in_review"\|"approved"\|"paid" | Yes (default "invited") | `accepted` | — |
| agreedPriceInr | number (int, >=0) | Yes | `200000` | PayoutRecord |
| statusHistory | AssignmentStatusHistory[] | Yes (default []) | see below | — |
| createdAt | string (datetime) | Yes | `2025-06-05T09:00:00Z` | — |

### AssignmentStatusHistory

| Field | Type | Required | Example |
|-------|------|----------|---------|
| status | AssignmentStatus | Yes | `accepted` |
| at | string (datetime) | Yes | `2025-06-05T09:00:00Z` |

Create input: `AssignmentCreateInput` (omits id, status default, statusHistory default, createdAt)
Update input: `AssignmentUpdateInput` (partial; omits id)

---

## 7. ReviewComment

| Field | Type | Required | Example | Referenced By |
|-------|------|----------|---------|---------------|
| id | string (rev_*) | Yes | `rev_abc123` | — |
| assignmentId | string | Yes | `asg_abc123` | Assignment.id |
| authorId | string | Yes | `usr_abc123` | User.id |
| mediaAssetId | string\|null | No | `med_abc123` | MediaAsset.id |
| videoSecond | number (int, >=0)\|null | No | `45` | — |
| comment | string (1-1000) | Yes | `Fix the colour grade at 0:45` | — |
| state | "open"\|"resolved" | Yes (default "open") | `open` | — |
| createdAt | string (datetime) | Yes | `2025-06-10T11:00:00Z` | — |

Create input: `ReviewCommentCreateInput` (omits id, state default, createdAt)
Update input: `ReviewCommentUpdateInput` (partial; omits id)

---

## 8. MediaAsset

| Field | Type | Required | Example | Referenced By |
|-------|------|----------|---------|---------------|
| id | string (med_*) | Yes | `med_abc123` | ReviewComment.mediaAssetId |
| assignmentId | string | Yes | `asg_abc123` | Assignment.id |
| kind | "raw"\|"edit"\|"final"\|"thumbnail" | Yes | `edit` | — |
| filename | string (1-255) | Yes | `wedding_reel_v2.mp4` | — |
| url | string (url) | Yes | `https://cdn.example.com/assets/med_abc123.mp4` | — |
| durationSec | number (int, >=0)\|null | No | `60` | — |
| sizeMb | number (>=0)\|null | No | `45.5` | — |
| version | number (int, >0) | Yes (default 1) | `2` | — |
| uploadedBy | string | Yes | `usr_abc123` | User.id |
| createdAt | string (datetime) | Yes | `2025-06-12T08:00:00Z` | — |

Create input: `MediaAssetCreateInput` (omits id, version default, createdAt)
Update input: `MediaAssetUpdateInput` (partial; omits id)

---

## 9. PayoutRecord (SIMULATED — no payment gateway)

| Field | Type | Required | Example | Referenced By |
|-------|------|----------|---------|---------------|
| id | string (pay_*) | Yes | `pay_abc123` | — |
| assignmentId | string | Yes | `asg_abc123` | Assignment.id |
| creatorInr | number (int, >=0) | Yes | `120000` | — |
| editorInr | number (int, >=0) | Yes | `40000` | — |
| platformInr | number (int, >=0) | Yes | `40000` | — |
| status | "pending"\|"released" | Yes (default "pending") | `pending` | — |

`creatorInr + editorInr + platformInr` must equal `Campaign.budgetInr` for the related assignment.
Computed via `splitPayout(budgetInr)` in `src/lib/payout.ts` (60/20/20 split; platform takes rounding remainder).

Create input: `PayoutRecordCreateInput` (omits id, status default)
Update input: `PayoutRecordUpdateInput` (partial; omits id)

---

## 10. Notification

| Field | Type | Required | Example | Referenced By |
|-------|------|----------|---------|---------------|
| id | string (ntf_*) | Yes | `ntf_abc123` | — |
| userId | string | Yes | `usr_abc123` | User.id |
| type | string (1-64) | Yes | `assignment_invited` | — |
| title | string (1-120) | Yes | `New campaign invitation` | — |
| body | string (1-500) | Yes | `You've been invited to "Summer Reels Campaign"` | — |
| read | boolean | Yes (default false) | `false` | — |
| createdAt | string (datetime) | Yes | `2025-06-05T09:30:00Z` | — |

Create input: `NotificationCreateInput` (omits id, read default, createdAt)
Update input: `NotificationUpdateInput` (partial; omits id)

---

## 11. LoginEvent

| Field | Type | Required | Example | Referenced By |
|-------|------|----------|---------|---------------|
| id | string (log_*) | Yes | `log_abc123` | — |
| userId | string | Yes | `usr_abc123` | User.id |
| role | UserRole | Yes | `creator` | User.role |
| at | string (datetime) | Yes | `2025-06-01T08:00:00Z` | — |
| method | "password"\|"google"\|"facebook" | Yes | `password` | — |

Create input: `LoginEventCreateInput` (omits id)

---

## 12. Showcase Types

### PartnerBrand

| Field | Type | Required | Example |
|-------|------|----------|---------|
| id | string | Yes | `partner_1` |
| name | string (1-120) | Yes | `Example Foods` |
| logoUrl | string (url) | Yes | `https://cdn.example.com/logos/1.png` |
| website | string (url)\|null | No | `https://examplefoods.in` |
| tier | "platinum"\|"gold"\|"silver" | Yes | `gold` |

### FeaturedProject

| Field | Type | Required | Example |
|-------|------|----------|---------|
| id | string | Yes | `feat_1` |
| title | string (1-120) | Yes | `Summer Reels Campaign` |
| brandName | string (1-120) | Yes | `Example Foods` |
| creatorHandle | string (1-32) | Yes | `arya_edits` |
| niche | string (1-80) | Yes | `fashion` |
| budgetInr | number (int, >0) | Yes | `500000` |
| status | CampaignStatus | Yes | `completed` |

### SpotlightCreator

| Field | Type | Required | Example |
|-------|------|----------|---------|
| id | string | Yes | `spotlight_1` |
| handle | string (1-32) | Yes | `arya_edits` |
| displayName | string (1-64) | Yes | `Aryan Sharma` |
| niches | string[] | Yes | `["editing", "reels"]` |
| ratingAvg | number (0-5) | Yes | `4.8` |
| completedProjects | number (int, >=0) | Yes | `18` |
| portfolio | CreatorPortfolioItem[] | Yes | see CreatorProfile |

### GenZPrompt

| Field | Type | Required | Example |
|-------|------|----------|---------|
| id | string | Yes | `prompt_1` |
| prompt | string (1-500) | Yes | `Create a 15-second reel for a monsoon chai campaign` |
| category | string (1-64) | Yes | `food-beverage` |
| tone | string (1-64) | Yes | `cosy` |
| exampleOutput | string (1-1000) | Yes | `Steaming cup, rain on window, lo-fi beat…` |

---

## Shared Types / Enums

| Type | Values |
|------|--------|
| UserRole | freelancer, creator, brand, editor, admin |
| Platform | instagram, youtube, shorts, x |
| CreatorAvailability | available, busy |
| CampaignStatus | draft, open, in_progress, completed, cancelled |
| AssignmentStatus | invited, accepted, in_edit, in_review, approved, paid |
| ReviewCommentState | open, resolved |
| MediaAssetKind | raw, edit, final, thumbnail |
| PayoutStatus | pending, released |
| LoginMethod | password, google, facebook |

---

## Entity Relationship Overview (Mermaid)

```mermaid
erDiagram
    User ||--o{ CreatorProfile : owns
    User ||--o{ EditorProfile : owns
    User ||--o{ BrandProfile : owns
    User ||--o{ Notification : receives
    User ||--o{ LoginEvent : performs

    BrandProfile ||--o{ Campaign : creates
    Campaign ||--o{ Assignment : has
    CreatorProfile ||--o{ Assignment : assigned_to
    EditorProfile }o--|| Assignment : edits (optional)

    Assignment ||--o{ ReviewComment : has
    Assignment ||--o{ MediaAsset : produces
    Assignment ||--o{ PayoutRecord : pays

    MediaAsset }o--|| ReviewComment : referenced_by

    CampaignStatus ||--o{ FeaturedProject : shows
```

### Relationship Notes

- **User → CreatorProfile/EditorProfile/BrandProfile**: one-to-one via `userId` (enforced at application layer)
- **Campaign → Assignment**: one-to-many via `campaignId`
- **CreatorProfile → Assignment**: one-to-many via `creatorId`
- **EditorProfile → Assignment**: one-to-many, optional via `editorId` (nullable)
- **Assignment → ReviewComment/MediaAsset/PayoutRecord**: one-to-many
- **MediaAsset → ReviewComment**: many-to-one via `mediaAssetId` (nullable)
- **PayoutRecord**: 60/20/20 split of Campaign.budgetInr (creator/editor/platform), simulated

---

## Create / Update Variants

Every entity has three exported types:

| Suffix | Meaning |
|--------|---------|
| (none) | Full persisted record (all fields, including id and server timestamps) |
| `CreateInput` | Fields required to create; omits id, server defaults, and computed fields |
| `UpdateInput` | Partial; all fields optional except id (never included) |

Example:
```ts
type User = z.infer<typeof UserSchema>              // full record
type UserCreateInput = z.infer<typeof UserCreateSchema>  // creation payload
type UserUpdateInput = z.infer<typeof UserUpdateSchema>  // partial update payload
```

---

## 13. MetricsDaily (metrics-daily.json)

Simulated daily analytics for the 90-day login window, consumed by Yug's analytics widgets.

| Field | Type | Required | Example | Notes |
|-------|------|----------|---------|-------|
| date | string (YYYY-MM-DD) | Yes | `2026-03-15` | One row per day in the login window |
| activeUsers | number (int, >=0) | Yes | `24` | Distinct users with ≥1 login that day — derived exactly from login_events.json |
| signups | number (int, >=0) | Yes | `3` | Simulated, follows the same growth trend as logins |
| campaignsCreated | number (int, >=0) | Yes | `1` | Simulated campaign starts that day |
| gmvInr | number (int, >=0) | Yes | `95000` | Simulated GMV in INR, integer |

`activeUsers` is verified against login_events.json by `npm run validate:data`.

---

## 14. BriefFallback (brief-fallback.json)

A single `CampaignBrief` used when the AI brief-generation route (Yatharth's pipeline) fails. Validated via `CampaignBriefSchema`:

| Field | Type | Example |
|-------|------|---------|
| objective | string | `Launch awareness for a festive product line with regional creators across Instagram and YouTube Shorts` |
| deliverables | string[] | `["3 reels", "2 stories"]` |
| hooks | string[] | `["Festive ready in three clicks", "Desi quality, festive vibes"]` |
| tone | string | `festive` |

---

## How to regenerate

All demo data is deterministic and produced from a single fixed seed (`DEMO_SEED = 20261204`):

```sh
# Generate every file in src/data/demo/ (Zod-validated before write)
npm run generate:data   # tsx scripts/generate-demo-data.ts

# Validate everything and fail the build on any issue
npm run validate:data   # tsx scripts/validate-demo-data.ts
```

- `scripts/generate-demo-data.ts` seeds `@faker-js/faker` (en_IN) with the fixed seed, pins a fixed bcrypt salt, generates every row in a fixed order, validates through the Zod schemas in `src/lib/schemas.ts`, and writes 16 JSON files to `src/data/demo/` with stable 2-space indentation. Running it twice produces byte-identical files (verified via SHA-256).
- `scripts/validate-demo-data.ts` parses every file through Zod, verifies foreign keys, payout splits (`creatorInr + editorInr + platformInr === campaign.budgetInr`), assignment status quotas (every status ≥ 6), monotonic `statusHistory`, review `videoSecond ≤ asset` duration, fixed accounts (alex/jordan/sam/admin with bcrypt-verified `password123` hashes), duplicate IDs, and Indian-realism rules that fail the build: name-region match ≥ 90%, city tier mix within 5 points of 40/45/15, price non-decreasing with follower tier, `engagementRate` decreasing with followers, no blocklisted brands, emails only on example.com/.org, no phone/Aadhaar/PAN/GSTIN-like patterns anywhere, no duplicate names/handles or over-repeated review comments, IST-consistent timestamps, integer INR amounts. Exits non-zero on any failure.

Clean clone flow:

```sh
git clone <repo> influzworld
cd influzworld && npm install
npm run generate:data
npm run validate:data   # must print RESULT: PASS, exit 0
```

The generated `src/data/demo/` files are the shared fixture for Aaradhy (backend/repo layer), Yug (landing page + analytics widgets), and Yatharth (integration pipeline).