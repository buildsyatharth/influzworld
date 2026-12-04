/**
 * src/data/seeds.ts — Curated pools for Indian realism (Rule #7).
 *
 * All values are SYNTHETIC:
 * - No real people's contact details
 * - No real brand names (see BRAND_BLOCKLIST)
 * - Emails only on example.com / example.org
 * - No Aadhaar / PAN / GSTIN / phone numbers stored
 * - INR currency, Indian cities/states/languages, Hinglish where natural
 */

export const INDIAN_CITIES = [
  "Mumbai",
  "Delhi",
  "Bengaluru",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Pune",
  "Ahmedabad",
  "Jaipur",
  "Lucknow",
  "Kochi",
  "Coimbatore",
  "Indore",
  "Bhopal",
  "Visakhapatnam",
  "Nagpur",
  "Chandigarh",
  "Mysuru",
  "Thiruvananthapuram",
  "Guwahati",
] as const

export const INDIAN_STATES = [
  "Maharashtra",
  "Delhi",
  "Karnataka",
  "Telangana",
  "Tamil Nadu",
  "West Bengal",
  "Gujarat",
  "Rajasthan",
  "Uttar Pradesh",
  "Kerala",
  "Madhya Pradesh",
  "Andhra Pradesh",
  "Punjab",
  "Assam",
] as const

export const INDIAN_LANGUAGES = [
  "Hindi",
  "English",
  "Tamil",
  "Telugu",
  "Bengali",
  "Marathi",
  "Gujarati",
  "Kannada",
  "Malayalam",
  "Punjabi",
  "Odia",
  "Assamese",
] as const

export const INDIAN_CATEGORIES = [
  "editing",
  "reels",
  "bollywood",
  "wedding",
  "street-photography",
  "regional-content",
  "fashion",
  "events",
  "commercial",
  "short-film",
] as const

// Synthetic Indian-sounding creator handles (not real people)
export const SYNTHETIC_CREATOR_HANDLES = [
  "arya_edits",
  "priya_reels",
  "rohan_captures",
  "kavya_cinema",
  "dev_dilli",
  "meera_visuals",
  "siddharth_frame",
  "ananya_stories",
  "arjun_lens",
  "ziya_reels",
  "omkar_edits",
  "diya_visuals",
] as const

// Synthetic Indian-sounding display names (not real people)
export const SYNTHETIC_CREATOR_DISPLAY_NAMES = [
  "Aryan Sharma",
  "Priya Patel",
  "Rohan Gupta",
  "Kavya Reddy",
  "Dev Singh",
  "Meera Nair",
  "Siddharth Iyer",
  "Ananya Das",
  "Arjun Verma",
  "Ziya Khan",
  "Omkar Joshi",
  "Diya Menon",
] as const

// Indian-flavored synthetic bios (not real people)
export const INDIAN_BIO_FRAGMENTS = [
  "Delhi-based editor | wedding & reels specialist",
  "Mumbai creator | Bollywood-style short-form content",
  "Bengaluru photographer | street & event coverage",
  "Hyderabad creator | regional reels & brand ads",
  "Chennai videographer | South Indian brand campaigns",
  "Pune editor | indie music videos & reels",
  "Ahmedabad creator | Gujarati cultural content",
  "Jaipur photographer | heritage & fashion shoots",
  "Kochi creator | Malayalam short-form content",
  "Lucknow editor | Awadhi storytelling & reels",
] as const

// Blocklist: real brand names and personalities that must never appear in seeds/UI
export const BRAND_BLOCKLIST = [
  "Tata",
  "Reliance",
  "Ambani",
  "Adani",
  "Flipkart",
  "Amazon",
  "Myntra",
  "Swiggy",
  "Zomato",
  "Paytm",
  "PhonePe",
  "Ola",
  "Uber",
  "Shah Rukh Khan",
  "Salman Khan",
  "Priyanka Chopra",
  "Virat Kohli",
  "Sachin Tendulkar",
  "Amitabh Bachchan",
  "Deepika Padukone",
  "Alia Bhatt",
  "Ranveer Singh",
  "Akshay Kumar",
] as const

// Allowed email domains for synthetic data only
export const SYNTHETIC_EMAIL_DOMAINS = ["example.com", "example.org"] as const

/**
 * Assert a value is not on the brand blocklist. Call before seeding/displaying.
 */
export function assertNotBlocked(value: string): void {
  const lower = value.toLowerCase()
  for (const blocked of BRAND_BLOCKLIST) {
    if (lower.includes(blocked.toLowerCase())) {
      throw new Error(`Blocked brand/personality detected: "${value}"`)
    }
  }
}