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

## Stack tokens (Tailwind 3)

Colors: obsidian `#0B0D10`, charcoal `#12161C`, sapphire `#0077B6`, cyan `#00B4D8`, champagne `#C5A880`, alabaster `#F8FAFC`. Fonts: Cinzel (display) + Plus Jakarta Sans (UI).

## Commands

```
npm install          # install deps (package-lock committed)
npm run dev          # localhost dev server
npm run typecheck    # tsc --noEmit
npm run lint         # next lint
npm run build        # next build (production verification)
```

Copy `.env.example` to `.env.local` and fill Supabase/OpenAI values when Phase 2 starts.

## Folder map

- `src/lib/schemas.ts` — Zod schemas + inferred types (Aaradhy)
- `src/lib/apiClient.ts` — typed fetch wrapper; throws `ApiError` on error envelopes (shared)
- `src/lib/supabase.ts` — Supabase client stub (Phase 2, Aaradhy)
- `src/data/` — temporary in-memory data layer until Supabase (Aaradhy)
- `src/repo/` — repository layer, route handlers call this (Aaradhy)
- `src/app/api/*` — Next.js route handlers returning standard envelopes (Aaradhy)
- `src/services/*` — service layer; hooks call this; Yatharth plugs OpenAI/NIM here
- `src/hooks/*` — React hooks; UI calls this (Yug/Yatharth)
- `src/components/` — UI primitives + feature components (Yug)
- `src/app/` — App Router pages + layout (Yug)
- `src/context/` — Auth context stub (Phase 2, Yatharth)
- `scripts/` — dev/seed scripts (Yatharth)
- `supabase/schema.sql` — Phase 2 DDL (Aaradhy)

## How another teammate plugs in

- **Yug (UI):** Build pages/components that consume `src/hooks/*` and `src/components/ui/*`. Never `fetch` — call a service. If a hook/service doesn't exist yet, add `// TODO(Yatharth):` and stub it.
- **Aaradhy (data):** Replace `src/data/creators.ts` + `src/repo/creators.ts` with Supabase queries via `src/lib/supabase.ts`. Route handlers in `src/app/api/` stay unchanged.
- **Yatharth (pipeline):** Implement `enrichCreatorBrief` in `src/services/creatorService.ts` using the openai SDK pointed at `NVIDIA_NIM_BASE_URL`, wire `src/context/AuthContext.tsx` to Supabase Auth, and add CI (Vercel) that runs lint + typecheck + build on PRs.

## Open TODOs

- `src/lib/supabase.ts`: create Supabase clients once project exists (Aaradhy)
- `src/repo/creators.ts`: swap in-memory delegation for Supabase repo (Aaradhy)
- `supabase/schema.sql`: apply DDL + RLS policies in Supabase (Aaradhy)
- `src/app/api/creators/route.ts`: POST resolves `userId` from session, not hardcoded (Yatharth)
- `src/services/creatorService.ts`: `enrichCreatorBrief` OpenAI -> NVIDIA NIM implementation (Yatharth)
- `src/context/AuthContext.tsx`: real Supabase Auth session (Yatharth)
- `scripts/seed.ts`: real seed implementation (Yatharth)
- ESLint flat config uses `eslint-config-next`; verify `npm run lint` passes in CI.

## License

ISC