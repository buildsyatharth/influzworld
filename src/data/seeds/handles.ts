/**
 * src/data/seeds/handles.ts — Natural Indian creator handle generators.
 *
 * All handles are SYNTHETIC — no real influencer handles are used.
 * Generators combine name fragments, city hints, and creative verbs to
 * produce plausible handles like: priya.creates, thebhopalguy,
 * rohan.shoots, desi_finance_nikhil, aarav_edits.
 */

export type NameRegion =
  | "hindi-belt"
  | "maharashtra"
  | "gujarat"
  | "punjab"
  | "bengal"
  | "tamil"
  | "telugu"
  | "kannada"
  | "kerala"
  | "rajasthan"
  | "muslim"
  | "christian"
  | "northeast"

export interface HandleFragment {
  fragment: string
  region: NameRegion | null
}

const PAN_INDIAN_FRAGMENTS: HandleFragment[] = [
  { fragment: "creates", region: null },
  { fragment: "shoots", region: null },
  { fragment: "edits", region: null },
  { fragment: "reels", region: null },
  { fragment: "frames", region: null },
  { fragment: "visuals", region: null },
  { fragment: "stories", region: null },
  { fragment: "lens", region: null },
  { fragment: "desi", region: null },
  { fragment: "vibes", region: null },
  { fragment: "hub", region: null },
  { fragment: "diaries", region: null },
  { fragment: "talks", region: null },
  { fragment: "cast", region: null },
  { fragment: "gram", region: null },
]

const REGION_FRAGMENTS: Record<NameRegion, HandleFragment[]> = {
  "hindi-belt": [
    { fragment: "dilli", region: "hindi-belt" },
    { fragment: "lucknowi", region: "hindi-belt" },
    { fragment: "banarasi", region: "hindi-belt" },
    { fragment: "prayag", region: "hindi-belt" },
    { fragment: "agra", region: "hindi-belt" },
  ],
  maharashtra: [
    { fragment: "pune", region: "maharashtra" },
    { fragment: "nashik", region: "maharashtra" },
    { fragment: "nagpuri", region: "maharashtra" },
    { fragment: "mumbaiker", region: "maharashtra" },
  ],
  gujarat: [
    { fragment: "gujju", region: "gujarat" },
    { fragment: "ahmedabad", region: "gujarat" },
    { fragment: "surat", region: "gujarat" },
    { fragment: "vadodara", region: "gujarat" },
  ],
  punjab: [
    { fragment: "punjabi", region: "punjab" },
    { fragment: "chandigarh", region: "punjab" },
    { fragment: "ludhiana", region: "punjab" },
    { fragment: "bhangra", region: "punjab" },
  ],
  bengal: [
    { fragment: "bangla", region: "bengal" },
    { fragment: "kolkata", region: "bengal" },
    { fragment: "bong", region: "bengal" },
    { fragment: "rabindra", region: "bengal" },
  ],
  tamil: [
    { fragment: "chennai", region: "tamil" },
    { fragment: "tamil", region: "tamil" },
    { fragment: "madras", region: "tamil" },
    { fragment: "coimbatore", region: "tamil" },
  ],
  telugu: [
    { fragment: "hyderabad", region: "telugu" },
    { fragment: "telugu", region: "telugu" },
    { fragment: "vizag", region: "telugu" },
    { fragment: "andhra", region: "telugu" },
  ],
  kannada: [
    { fragment: "bengaluru", region: "kannada" },
    { fragment: "kannada", region: "kannada" },
    { fragment: "mysuru", region: "kannada" },
    { fragment: "sandalwood", region: "kannada" },
  ],
  kerala: [
    { fragment: "kochi", region: "kerala" },
    { fragment: "malayali", region: "kerala" },
    { fragment: "trivandrum", region: "kerala" },
    { fragment: "backwater", region: "kerala" },
  ],
  rajasthan: [
    { fragment: "jaipur", region: "rajasthan" },
    { fragment: "rajasthani", region: "rajasthan" },
    { fragment: "udaipur", region: "rajasthan" },
    { fragment: "marwari", region: "rajasthan" },
  ],
  muslim: [
    { fragment: "namaz", region: "muslim" },
    { fragment: "qawwali", region: "muslim" },
    { fragment: "desi", region: "muslim" },
    { fragment: "lucknow", region: "muslim" },
  ],
  christian: [
    { fragment: "goan", region: "christian" },
    { fragment: "kerala", region: "christian" },
    { fragment: "mangalore", region: "christian" },
  ],
  northeast: [
    { fragment: "guwahati", region: "northeast" },
    { fragment: "shillong", region: "northeast" },
    { fragment: "northeast", region: "northeast" },
    { fragment: "assam", region: "northeast" },
  ],
}

const SEPARATORS = [".", "_", ""]

const NICHE_SUFFIXES = [
  "creates", "shoots", "edits", "reels", "talks", "cast", "hub", "diaries",
  "gram", "world", "studio", "lab", "fix", "vibe", "notes",
]

export function generateHandle(
  firstName: string,
  region: NameRegion,
  { nicheSuffix, rng }: { nicheSuffix?: string; rng: () => number },
): string {
  const cleanFirst = firstName.toLowerCase().replace(/[^a-z0-9]/g, "")
  const regionFrags = REGION_FRAGMENTS[region] ?? []
  const allFrags = [...PAN_INDIAN_FRAGMENTS, ...regionFrags]

  const pick = <T>(arr: T[]): T => arr[Math.floor(rng() * arr.length)]
  const sep = pick(SEPARATORS)

  const roll = rng()
  let handle: string

  if (roll < 0.25) {
    handle = cleanFirst + sep + pick(allFrags).fragment
  } else if (roll < 0.45) {
    const regionFrag = pick(
      regionFrags.length > 0 ? regionFrags : PAN_INDIAN_FRAGMENTS,
    )
    handle =
      "the" + sep + regionFrag.fragment + sep + (rng() < 0.5 ? "guy" : "girl")
  } else if (roll < 0.65) {
    handle = cleanFirst + sep + (nicheSuffix ?? pick(NICHE_SUFFIXES))
  } else if (roll < 0.8) {
    handle =
      "desi" + sep + cleanFirst + sep + (nicheSuffix ?? pick(NICHE_SUFFIXES))
  } else {
    handle = pick(allFrags).fragment + sep + cleanFirst
  }

  handle = handle.replace(/[^a-z0-9._-]/g, "")
  if (handle.length > 32) {
    handle = handle.slice(0, 32).replace(/[._-]$/, "")
  }
  return handle
}

export const EXAMPLE_HANDLES = [
  "priya.creates",
  "thebhopalguy",
  "rohan.shoots",
  "desi_finance_nikhil",
  "aarav_edits",
  "meera_visuals",
  "kavya_cinema",
  "dev_dilli",
  "siddharth_frame",
  "ananya_stories",
  "arjun_lens",
  "ziya_reels",
  "omkar_edits",
  "diya_visuals",
  "ravi_tech_talks",
  "neha_desi_beats",
]