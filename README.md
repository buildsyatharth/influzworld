# InfluzWorld

Creator / Editor / Brand marketplace MVP. Next.js App Router, TypeScript strict, Tailwind 3, Zod, Framer Motion, Supabase (Phase 2), OpenAI SDK -> NVIDIA NIM, Vercel.

## Team & ownership

| Teammate | Scope | Key folders |
|----------|-------|-------------|
| Aaradhy | Backend & data | `src/app/api`, `src/lib`, `src/data`, `src/repo`, `supabase/` |
| Yug | Frontend UI | `src/components`, `src/app` pages |
| Yatharth | Integration & pipeline | `src/services`, `src/context`, `scripts/`, CI |

## Architecture rules (read before touching code)

1. **`src/lib/schemas.ts` is the single source of truth.** Domain types come only from `z.infer<typeof Schema>`. Never hand-write a duplicate domain type.
2. **Layers only call downward:** UI → hooks → services → apiClient → route handlers → repo → data. UI never imports JSON or calls `fetch`.
3. **Every API response** is `{ ok, data, meta }` or `{ ok:false, error:{code,message,fields} }`.
4. If you need to change someone else's folder, leave a `// TODO(owner):` comment and flag it in PR description.
5. Small, reviewable commits; run `npm run lint`, `npm run typecheck`, `npm run build` before finishing; no secrets in code; no new dependencies without stating why.
6. **Rule #7 — INDIAN REALISM:** every generated or displayed value must look authentically Indian and realistic, never generic or Western.
   - Use curated pools in `src/data/seeds.ts` (not raw Faker defaults).
   - INR with Indian digit grouping via `src/lib/format.ts` (e.g. ₹1,23,456).
   - IST timestamps (Asia/Kolkata), real Indian cities/states/languages, Hinglish where natural.
   - Synthetic only: no real people's contact details, no real brand names (see `BRAND_BLOCKLIST` in seeds), emails only on example.com/example.org.
   - No Aadhaar / PAN / GSTIN / phone numbers stored; mask any contact shown in UI.
7. At the end, report: files created, files changed, how another teammate plugs in, and open TODOs.

## Stack tokens (Tailwind 3)

Colors: obsidian `#0B0D10`, charcoal `#12161C`, sapphire `#0077B6`, cyan `#00B4D8`, champagne `#C5A880`, alabaster `#F8FAFC`. Fonts: Cinzel (display) + Plus Jakarta Sans (UI).

## Commands

```
npm install          # install deps (package-lock committed)
npm run dev          # localhost dev server
npm run typecheck    # tsc --noEmit
npm run lint         # next lint
npm run build        # next build (production verification)
npm run generate:data # tsx scripts/generate-demo-data.ts (deterministic demo data)
npm run validate:data # tsx scripts/validate-demo-data.ts (Zod + integrity + realism checks)
npm run test         # vitest run
```

Copy `.env.example` to `.env.local` and fill Supabase/OpenAI values when Phase 2 starts.

## Demo data (`src/data/demo/` — shared fixture for all three teammates)

Generated deterministically by `scripts/generate-demo-data.ts` (fixed seed `20261204`, fixed bcrypt salt — byte-identical across runs) and validated by `scripts/validate-demo-data.ts` (4620 checks, Zod schemas, FK integrity, Indian-realism rules that fail the build). Clean clone flow: `npm install && npm run generate:data && npm run validate:data`.

| File | Rows | Contents |
|------|------|----------|
| `users.json` | 45 | 3 fixed logins (alex/jordan/sam, bcrypt `password123`) + 1 admin + 41 across creator/editor/brand/freelancer |
| `creators.json` | 30 | Indian creators; city tier mix ~40/45/15; engagementRate falls with follower tier |
| `editors.json` | 15 | Tools, specialties, turnaroundHours, pricePerReelInr |
| `brands.json` | 15 | Fictional D2C/startup brands (BRAND_BLOCKLIST respected) |
| `campaigns.json` | 30 | draft 3 / open 10 / in_progress 9 / completed 6 / cancelled 2; Indian-calendar themes |
| `assignments.json` | 80 | every status ≥ 12; monotonic statusHistory; creator niche match |
| `media_assets.json` | 205 | raw/edit/final/thumbnail; cdn.example.com URLs; reel durations 15–90s |
| `reviews.json` | 252 | Hinglish copy; videoSecond within asset duration; no comment repeated >2× |
| `payouts.json` | 30 | one per approved/paid assignment; 60/20/20 split via `splitPayout()` (parts sum exactly to budget) |
| `notifications.json` | 319 | Derived from real events; payout notifications mention UPI |
| `login_events.json` | ~1,500 | 90 days (2026-03-02..2026-05-30); weekday-heavy, 20:00–23:00 IST peaks, Holi/Ugadi/Ram Navami/IPL spikes, growth trend, password/google/facebook |
| `metrics-daily.json` | 90 | date, activeUsers (derived exactly from login_events), signups, campaignsCreated, gmvInr |
| `showcase.json` | 12/8/9 | partnerBrands (seed pool), featuredProjects (real campaign+creator), spotlightCreators (real creators) |
| `genz-prompts.json` | 11 | Gen-Z onboarding prompts, Indian English + light Hinglish, role micro-copy |
| `brief-fallback.json` | 1 | Single CampaignBrief when the AI route fails |

Yug consumes these for the landing page and analytics widgets; Aaradhy wires them into the repo layer; Yatharth uses `brief-fallback.json` when the OpenAI→NVIDIA NIM brief route fails.

## Folder map

- `src/lib/schemas.ts` — Zod schemas + inferred types (Aaradhy)
- `src/lib/apiClient.ts` — typed fetch wrapper; throws `ApiError` on error envelopes (shared)
- `src/lib/format.ts` — INR + IST formatting helpers (shared, Rule #7)
- `src/lib/supabase.ts` — Supabase client stub (Phase 2, Aaradhy)
- `src/data/` — temporary in-memory data layer until Supabase (Aaradhy)
- `src/data/seeds.ts` — curated Indian pools + BRAND_BLOCKLIST (Aaradhy, Rule #7)
- `src/repo/` — repository layer, route handlers call this (Aaradhy)
- `src/app/api/*` — Next.js route handlers returning standard envelopes (Aaradhy)
- `src/services/*` — service layer; hooks call this; Yatharth plugs OpenAI/NIM here
- `src/hooks/*` — React hooks; UI calls this (Yug/Yatharth)
- `src/components/` — UI primitives + feature components (Yug)
- `src/app/` — App Router pages + layout (Yug)
- `src/context/` — Auth context stub (Phase 2, Yatharth)
- `scripts/generate-demo-data.ts` — deterministic demo data generator (Aaradhy, Part A+B+C)
- `scripts/validate-demo-data.ts` — Zod + integrity + realism validator (`npm run validate:data`, Yatharth)
- `scripts/seed.ts` — legacy seed script (superseded by generate-demo-data.ts)
- `supabase/schema.sql` — Phase 2 DDL (Aaradhy)

## How another teammate plugs in

- **Yug (UI):** Build pages/components that consume `src/hooks/*` and `src/components/ui/*`. Never `fetch` — call a service. Consume `src/data/demo/` JSON (users, creators, brands, campaigns, assignments, showcase, genz-prompts, metrics-daily, login_events) for the landing page and analytics widgets. If a hook/service doesn't exist yet, add `// TODO(Yatharth):` and stub it.
- **Aaradhy (data):** Replace `src/data/creators.ts` + `src/repo/creators.ts` with Supabase queries via `src/lib/supabase.ts`. Keep `src/data/seeds.ts` pools and `src/lib/format.ts` helpers as the Indian-realism source of truth. Regenerate fixtures with `npm run generate:data` and keep them green with `npm run validate:data`. Route handlers in `src/app/api/` stay unchanged.
- **Yatharth (pipeline):** Implement `enrichCreatorBrief` in `src/services/creatorService.ts` using the openai SDK pointed at `NVIDIA_NIM_BASE_URL`; fall back to `src/data/demo/brief-fallback.json` when the AI route fails. Wire `src/context/AuthContext.tsx` to Supabase Auth, and add CI (Vercel) that runs lint + typecheck + build + `npm run validate:data` on PRs.

## Open TODOs

- `src/lib/supabase.ts`: create Supabase clients once project exists (Aaradhy)
- `src/repo/creators.ts`: swap in-memory delegation for Supabase repo (Aaradhy)
- `src/data/seeds.ts`: expand curated Indian pools / add brand blocklist tests (Aaradhy, Rule #7)
- `src/lib/format.ts`: add more INR/IST helpers as needed (shared, Rule #7)
- `supabase/schema.sql`: apply DDL + RLS policies in Supabase (Aaradhy)
- `src/app/api/creators/route.ts`: POST resolves `userId` from session, not hardcoded (Yatharth)
- `src/services/creatorService.ts`: `enrichCreatorBrief` OpenAI -> NVIDIA NIM implementation (Yatharth)
- `src/context/AuthContext.tsx`: real Supabase Auth session (Yatharth)
- `scripts/generate-demo-data.ts` + `scripts/validate-demo-data.ts`: demo data generated and validated (`npm run validate:data` passes 4620/4620) — done (Aaradhy/Yatharth)
- ESLint flat config uses `eslint-config-next`; verify `npm run lint` passes in CI.

## License

ISC
