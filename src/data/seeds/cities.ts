/**
 * src/data/seeds/cities.ts — Curated Indian city pool (Rule #7).
 *
 * Real Indian cities with tier weighting, PIN prefix, primary languages,
 * and name region. The tier distribution reflects India's creator boom being
 * heavily outside metros:
 *   Tier-1 (~40%): Mumbai, Delhi NCR, Bengaluru, Hyderabad, Chennai, Kolkata, Pune
 *   Tier-2 (~45%): Indore, Bhopal, Jaipur, Lucknow, Chandigarh, Nagpur, Surat,
 *                  Ahmedabad, Kochi, Coimbatore, Vadodara, Bhubaneswar, Patna,
 *                  Ranchi, Nashik
 *   Tier-3 (~15%): Ujjain, Jabalpur, Gwalior, Udaipur, Mysuru, Guwahati,
 *                  Thiruvananthapuram, Visakhapatnam
 *
 * pinPrefix is the first 3 digits of the PIN code (synthetic but plausible).
 * nameRegion drives which name pool a creator from this city should draw from.
 */

export type CityTier = "tier1" | "tier2" | "tier3"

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

export interface CityPoolEntry {
  city: string
  state: string
  pinPrefix: string
  tier: CityTier
  primaryLanguages: string[]
  nameRegion: NameRegion
  weight: number
}

export const INDIAN_CITIES: CityPoolEntry[] = [
  // Tier-1 (~40% combined weight)
  { city: "Mumbai", state: "Maharashtra", pinPrefix: "400", tier: "tier1", primaryLanguages: ["Marathi", "Hindi", "English"], nameRegion: "maharashtra", weight: 40 },
  { city: "Delhi", state: "Delhi", pinPrefix: "110", tier: "tier1", primaryLanguages: ["Hindi", "English"], nameRegion: "hindi-belt", weight: 40 },
  { city: "Bengaluru", state: "Karnataka", pinPrefix: "560", tier: "tier1", primaryLanguages: ["Kannada", "English", "Hindi"], nameRegion: "kannada", weight: 40 },
  { city: "Hyderabad", state: "Telangana", pinPrefix: "500", tier: "tier1", primaryLanguages: ["Telugu", "Urdu", "Hindi", "English"], nameRegion: "telugu", weight: 40 },
  { city: "Chennai", state: "Tamil Nadu", pinPrefix: "600", tier: "tier1", primaryLanguages: ["Tamil", "English"], nameRegion: "tamil", weight: 40 },
  { city: "Kolkata", state: "West Bengal", pinPrefix: "700", tier: "tier1", primaryLanguages: ["Bengali", "English", "Hindi"], nameRegion: "bengal", weight: 40 },
  { city: "Pune", state: "Maharashtra", pinPrefix: "411", tier: "tier1", primaryLanguages: ["Marathi", "Hindi", "English"], nameRegion: "maharashtra", weight: 40 },

  // Tier-2 (~45% combined weight)
  { city: "Indore", state: "Madhya Pradesh", pinPrefix: "452", tier: "tier2", primaryLanguages: ["Hindi", "English"], nameRegion: "hindi-belt", weight: 45 },
  { city: "Bhopal", state: "Madhya Pradesh", pinPrefix: "462", tier: "tier2", primaryLanguages: ["Hindi", "English"], nameRegion: "hindi-belt", weight: 45 },
  { city: "Jaipur", state: "Rajasthan", pinPrefix: "302", tier: "tier2", primaryLanguages: ["Hindi", "Rajasthani", "English"], nameRegion: "rajasthan", weight: 45 },
  { city: "Lucknow", state: "Uttar Pradesh", pinPrefix: "226", tier: "tier2", primaryLanguages: ["Hindi", "Urdu", "English"], nameRegion: "hindi-belt", weight: 45 },
  { city: "Chandigarh", state: "Chandigarh", pinPrefix: "160", tier: "tier2", primaryLanguages: ["Punjabi", "Hindi", "English"], nameRegion: "punjab", weight: 45 },
  { city: "Nagpur", state: "Maharashtra", pinPrefix: "440", tier: "tier2", primaryLanguages: ["Marathi", "Hindi", "English"], nameRegion: "maharashtra", weight: 45 },
  { city: "Surat", state: "Gujarat", pinPrefix: "395", tier: "tier2", primaryLanguages: ["Gujarati", "Hindi", "English"], nameRegion: "gujarat", weight: 45 },
  { city: "Ahmedabad", state: "Gujarat", pinPrefix: "380", tier: "tier2", primaryLanguages: ["Gujarati", "Hindi", "English"], nameRegion: "gujarat", weight: 45 },
  { city: "Kochi", state: "Kerala", pinPrefix: "682", tier: "tier2", primaryLanguages: ["Malayalam", "English"], nameRegion: "kerala", weight: 45 },
  { city: "Coimbatore", state: "Tamil Nadu", pinPrefix: "641", tier: "tier2", primaryLanguages: ["Tamil", "English"], nameRegion: "tamil", weight: 45 },
  { city: "Vadodara", state: "Gujarat", pinPrefix: "390", tier: "tier2", primaryLanguages: ["Gujarati", "Hindi", "English"], nameRegion: "gujarat", weight: 45 },
  { city: "Bhubaneswar", state: "Odisha", pinPrefix: "751", tier: "tier2", primaryLanguages: ["Odia", "Hindi", "English"], nameRegion: "christian", weight: 45 },
  { city: "Patna", state: "Bihar", pinPrefix: "800", tier: "tier2", primaryLanguages: ["Hindi", "Bhojpuri", "English"], nameRegion: "hindi-belt", weight: 45 },
  { city: "Ranchi", state: "Jharkhand", pinPrefix: "834", tier: "tier2", primaryLanguages: ["Hindi", "English"], nameRegion: "hindi-belt", weight: 45 },
  { city: "Nashik", state: "Maharashtra", pinPrefix: "422", tier: "tier2", primaryLanguages: ["Marathi", "Hindi", "English"], nameRegion: "maharashtra", weight: 45 },

  // Tier-3 / small towns (~15% combined weight)
  { city: "Ujjain", state: "Madhya Pradesh", pinPrefix: "456", tier: "tier3", primaryLanguages: ["Hindi", "English"], nameRegion: "hindi-belt", weight: 15 },
  { city: "Jabalpur", state: "Madhya Pradesh", pinPrefix: "482", tier: "tier3", primaryLanguages: ["Hindi", "English"], nameRegion: "hindi-belt", weight: 15 },
  { city: "Gwalior", state: "Madhya Pradesh", pinPrefix: "474", tier: "tier3", primaryLanguages: ["Hindi", "English"], nameRegion: "hindi-belt", weight: 15 },
  { city: "Udaipur", state: "Rajasthan", pinPrefix: "313", tier: "tier3", primaryLanguages: ["Hindi", "Rajasthani", "English"], nameRegion: "rajasthan", weight: 15 },
  { city: "Mysuru", state: "Karnataka", pinPrefix: "570", tier: "tier3", primaryLanguages: ["Kannada", "English"], nameRegion: "kannada", weight: 15 },
  { city: "Guwahati", state: "Assam", pinPrefix: "781", tier: "tier3", primaryLanguages: ["Assamese", "English", "Hindi"], nameRegion: "northeast", weight: 15 },
  { city: "Thiruvananthapuram", state: "Kerala", pinPrefix: "695", tier: "tier3", primaryLanguages: ["Malayalam", "English"], nameRegion: "kerala", weight: 15 },
  { city: "Visakhapatnam", state: "Andhra Pradesh", pinPrefix: "530", tier: "tier3", primaryLanguages: ["Telugu", "English"], nameRegion: "telugu", weight: 15 },
]
export const CITY_COUNT = INDIAN_CITIES.length

export function pickCity(rng: () => number): CityPoolEntry {
  const totalWeight = INDIAN_CITIES.reduce((sum, c) => sum + c.weight, 0)
  let threshold = rng() * totalWeight
  for (const city of INDIAN_CITIES) {
    threshold -= city.weight
    if (threshold <= 0) return city
  }
  return INDIAN_CITIES[INDIAN_CITIES.length - 1]
}

export function citiesByTier(tier: CityTier): CityPoolEntry[] {
  return INDIAN_CITIES.filter((c) => c.tier === tier)
}

export function citiesByRegion(region: NameRegion): CityPoolEntry[] {
  return INDIAN_CITIES.filter((c) => c.nameRegion === region)
}
