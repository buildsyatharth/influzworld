/**
 * scripts/seed.ts — Dev seed script (placeholder).
 *
 * TODO(Yatharth): implement seeding against Supabase (Phase 2) or against the
 * in-memory data layer. Run with `npx tsx scripts/seed.ts` after adding tsx.
 */
import { data } from "@/data/creators"

async function main() {
  const creators = data.listCreators()
  console.log(`Seeded ${creators.length} creators (in-memory stand-in)`)
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})