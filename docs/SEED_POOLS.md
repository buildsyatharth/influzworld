# InfluzWorld Seed Pools — Documentation

Curated Indian synthetic data pools that guarantee demo data, UI formatting,
and validation all agree on what "realistic Indian" means. All data is
**SYNTHETIC** — no real people, brands, or contact details.

Source: `src/data/seeds/index.ts` (barrel export of all sub-modules).

---

## Module Overview

| Module | File | Purpose |
|--------|------|---------|
| cities | `src/data/seeds/cities.ts` | 28+ Indian cities with tier, PIN prefix, languages, name region |
| names | `src/data/seeds/names/` | First names (60+/gender/region) + surnames (40+/region) |
| niches | `src/data/seeds/niches.ts` | 14 India-specific niches with platforms & price multipliers |
| handles | `src/data/seeds/handles.ts` | Synthetic creator handle generator |
| brands | `src/data/seeds/brands.ts` | 60 fictional D2C brands + BRAND_BLOCKLIST |
| calendar | `src/data/seeds/calendar.ts` | Indian marketing calendar for demo year 2026 |
| copy | `src/data/seeds/copy.ts` | Bios, objectives, review comments, notifications (Hinglish) |
| pricing | `src/data/seeds/pricing.ts` | INR bands by follower tier, editor rates |

---

## 1. Cities (`cities.ts`)

28 cities across 3 tiers with weighted selection:

| Tier | Cities | Weight | % |
|------|--------|--------|---|
| Tier-1 | Mumbai, Delhi, Bengaluru, Hyderabad, Chennai, Kolkata, Pune | 40 each | ~40% |
| Tier-2 | Indore, Bhopal, Jaipur, Lucknow, Chandigarh, Nagpur, Surat, Ahmedabad, Kochi, Coimbatore, Vadodara, Bhubaneswar, Patna, Ranchi, Nashik | 45 each | ~45% |
| Tier-3 | Ujjain, Jabalpur, Gwalior, Udaipur, Mysuru, Guwahati, Thiruvananthapuram, Visakhapatnam | 15 each | ~15% |

Each city entry includes: `city`, `state`, `pinPrefix`, `tier`, `primaryLanguages[]`, `nameRegion`, `weight`.

**Creator boom outside metros:** Tier-2+Tier-3 = ~60% of the selection weight.

---

## 2. Names (`names.ts` + `names/*.ts`)

13 name regions, each with 60+ first names per gender and 40+ surnames:

| Region | First Names (M/F) | Surnames |
|--------|-------------------|----------|
| hindi-belt | 60+ / 60+ | 40+ |
| maharashtra | 60+ / 60+ | 40+ |
| gujarat | 60+ / 60+ | 40+ |
| punjab | 60+ / 60+ | 40+ |
| bengal | 60+ / 60+ | 40+ |
| tamil | 60+ / 60+ | 40+ |
| telugu | 60+ / 60+ | 40+ |
| kannada | 60+ / 60+ | 40+ |
| kerala | 60+ / 60+ | 40+ |
| rajasthan | 60+ / 60+ | 40+ |
| muslim | 60+ / 60+ | 40+ |
| christian | 60+ / 60+ | 40+ |
| northeast | 60+ / 60+ | 40+ |

**City drives name pool:** A Chennai creator draws from Tamil names. Region
mismatch only at low probability for plausible migrant mixes.

**Validation:** `validateRegionData()` throws at module load if any region has
fewer than 60 first names per gender or 40 surnames.

---

## 3. Niches (`niches.ts`)

14 India-specific niches with platforms, price multipliers, and dominant regions:

| Niche | Platforms | Price Multiplier |
|-------|-----------|-----------------|
| street food and regional cuisine | IG, Shorts, YT | 0.85 |
| cricket and IPL | IG, YT, X, Shorts | 1.35 |
| bollywood and OTT commentary | IG, YT, Shorts | 1.25 |
| desi fitness and yoga | IG, YT, Shorts | 1.10 |
| personal finance and stock market (Hinglish) | YT, IG, X, Shorts | 1.45 |
| UPSC/JEE/NEET education | YT, IG, Shorts | 1.15 |
| ethnic wear and wedding | IG, YT, Shorts | 1.30 |
| D2C beauty and skincare | IG, YT, Shorts | 1.20 |
| tech reviews | YT, IG, Shorts, X | 1.40 |
| startup and career | X, IG | 1.30 |
| regional comedy | IG, Shorts, YT | 0.95 |
| travel (Himachal, Rajasthan, Goa) | IG, YT, Shorts | 1.10 |
| gaming (BGMI, Free Fire) | YT, IG, Shorts | 0.90 |
| animation/UI-UX/graphic design | IG, X | 1.20 |

---

## 4. Handles (`handles.ts`)

Generator produces synthetic handles like:
- `priya.creates`, `thebhopalguy`, `rohan.shoots`, `desi_finance_nikhil`, `aarav_edits`

Patterns: `firstName.fragment`, `the.city.guy/girl`, `firstName.niche`, `desi.firstName.niche`, `fragment.firstName`

No real influencer handles are used.

---

## 5. Brands (`brands.ts`)

60 fictional D2C/startup brands across industries: chai, ayurveda, ethnic wear,
protein, EV accessories, edtech, fintech, jewellery, food, travel, beauty, sports,
agri, home-decor, beverage, art-craft, wellness.

**BRAND_BLOCKLIST** (validator rejects these):
- E-commerce: Flipkart, Amazon, Myntra, Meesho, Snapdeal
- Food: Swiggy, Zomato, Zepto, Blinkit, Dunzo
- Fintech: Paytm, PhonePe, Cred, Google Pay, BHIM
- Mobility: Ola, Uber, Rapido, Bounce
- Edtech: Byju's, Unacademy, PhysicsWallah, Vedantu, Toppr
- Consumer: Mamaearth, boAt, Nykaa, Lenskart, Licious, Sugar, Wow, Bombay Shaving Company
- Conglomerates: Tata, Reliance, Ambani, Adani, Birla, Mahindra
- FMCG: HUL, Dabur, Patanjali, Himalaya, Emami, Godrej, Marico, Colgate, Pepsi, Coca-Cola, Nestle, Britannia, ITC, Asian Paints
- Celebrities: Shah Rukh Khan, Salman Khan, Virat Kohli, Sachin Tendulkar, Amitabh Bachchan, Deepika Padukone, Alia Bhatt, Ranveer Singh, Akshay Kumar, etc.

`assertBrandNotBlocked(value)` throws if any blocklisted string is found.

---

## 6. Calendar (`calendar.ts`)

Demo year 2026 marketing calendar with 22 events across 7 seasons:

**Festive:** New Year, Basant Panchami, Valentine's Day, Maha Shivratri, Holi, Ugadi, Ram Navami, Raksha Bandhan, Ganesh Chaturthi, Onam, Navratri/Dussehra, Dussehra, Karwa Chauth, Dhanteras, Diwali, Bhai Dooj, Eid Milad-un-Nabi, Christmas

**Sale:** Republic Day, Independence Day, Dhanteras

**Wedding:** Wedding Season (Nov-Feb)

**Sports:** IPL Season

**Monsoon:** Monsoon Season

**Education:** Back to College

**New Year:** New Year

Each event has: `id`, `name`, `date` (ISO 2026), `season`, `regions[]`, `campaignTheme`, `notificationOffsetDays`, `description`.

**Source:** Indian national holiday listings and widely-observed festival dates for calendar year 2026.

---

## 7. Copy (`copy.ts`)

15+ templates per type with slots (`{city}`, `{niche}`, `{brandName}`, `{amount}`, etc.).
No sentence repeats more than twice (maxReuse: 2).

| Type | Count | Example |
|------|-------|---------|
| Bios | 15 | "{city}-based {niche} creator \| wedding & reels specialist" |
| Campaign Objectives | 15 | "Drive awareness for {brandName} new {product} launch in {city}" |
| Review Comments | 15 | "hook thoda slow hai, pehle 2 sec mein product dikhao" |
| Notifications | 15 | "Your payout of {amount} has been released to your UPI" |
| Payout Messages | 5 | "₹{amount} credited to your account for {campaignTitle}" |

Natural Indian English + Hinglish (Roman script).

---

## 8. Pricing (`pricing.ts`)

INR bands by follower tier:

| Tier | Followers | Base Price (₹/reel) | Engagement Rate | avgViews % |
|------|-----------|---------------------|-----------------|------------|
| nano | <10k | 2,000–8,000 | 5–10% | 40–60% |
| micro | 10k–50k | 8,000–25,000 | 4–8% | 30–50% |
| mid | 50k–250k | 25,000–75,000 | 3–6% | 20–40% |
| macro | 250k–1M | 75,000–2,00,000 | 2–4% | 15–30% |
| mega | 1M+ | 2,00,000–10,00,000 | 1–3% | 10–20% |

Editor pricing: ₹500–6,000 per reel.

---

## 9. Safety Rules

Enforced by validators:

- Emails only `@example.com` or `@example.org` with Indian-style local parts
- **No phone numbers, Aadhaar, PAN or GSTIN stored anywhere**
- UPI IDs only as masked display strings
- No real brand or real influencer names (BRAND_BLOCKLIST enforced)

---

## 10. Avatars & Images

Generated by `scripts/generate-avatars.ts` into `public/demo/`:

- SVG initials avatars (no photos of real people)
- Gradient niche thumbnails (SVG, no stock photos)

Run: `npx tsx scripts/generate-avatars.ts`

---

## Usage Example

```ts
import { pickCity, NAME_POOL, generateHandle, assertBrandNotBlocked } from "@/data/seeds"

// Pick a city (weighted by tier distribution)
const city = pickCity(() => Math.random())

// Get names for that city's region
const regionData = NAME_POOL.firstNames[city.nameRegion]
const firstName = regionData.male[Math.floor(Math.random() * regionData.male.length)]

// Generate a handle
const handle = generateHandle(firstName, city.nameRegion, { rng: Math.random })

// Validate a brand name
assertBrandNotBlocked("Chai Tapri Co.") // OK
assertBrandNotBlocked("Tata") // throws
```