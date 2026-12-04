/**
 * src/lib/supabase.ts — Supabase client (Phase 2).
 *
 * Aaradhy owns this. Currently wire up env vars only; the repo layer still
 * uses the in-memory data layer until the Supabase migration lands.
 * TODO(Aaradhy): createClient + server client helpers once Supabase project exists.
 */

import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)