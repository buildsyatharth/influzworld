/**
 * src/data/seeds/brands.ts — Fictional Indian D2C/startup brand pool + blocklist.
 *
 * All brand names are SYNTHETIC and fictitious. They must not match any real
 * Indian brand or personality. The BRAND_BLOCKLIST contains real brands and
 * personalities that the validator (assertNotBlocked) rejects.
 */

export interface BrandEntry {
  name: string
  industry: string
  city: string
  tier: "platinum" | "gold" | "silver"
  monthlyBudgetBandInr: { min: number; max: number }
  description: string
}

export const FICTIONAL_BRANDS: BrandEntry[] = [
  { name: "Chai Tapri Co.", industry: "beverage", city: "Mumbai", tier: "gold", monthlyBudgetBandInr: { min: 300000, max: 800000 }, description: "Bottled masala chai and regional tea blends" },
  { name: "Ayurva Wellness", industry: "ayurveda", city: "Pune", tier: "gold", monthlyBudgetBandInr: { min: 500000, max: 1200000 }, description: "Ayurvedic skincare and herbal supplements" },
  { name: "DesiWeave Threads", industry: "ethnic-wear", city: "Jaipur", tier: "gold", monthlyBudgetBandInr: { min: 400000, max: 900000 }, description: "Handcrafted sarees and festive ethnic wear" },
  { name: "PurePlant Protein", industry: "nutrition", city: "Bengaluru", tier: "gold", monthlyBudgetBandInr: { min: 600000, max: 1400000 }, description: "Plant-based protein powders and nutrition bars" },
  { name: "EVolt Accessories", industry: "ev-accessories", city: "Delhi", tier: "gold", monthlyBudgetBandInr: { min: 500000, max: 1100000 }, description: "EV charging accessories and scooter add-ons" },
  { name: "VidyaEdge Edtech", industry: "edtech", city: "Kota", tier: "silver", monthlyBudgetBandInr: { min: 800000, max: 2000000 }, description: "Competitive exam preparation platform" },
  { name: "RupeeWise Fintech", industry: "fintech", city: "Mumbai", tier: "platinum", monthlyBudgetBandInr: { min: 1000000, max: 2500000 }, description: "Personal finance and investment app" },
  { name: "HeritageJewels", industry: "jewellery", city: "Kolkata", tier: "gold", monthlyBudgetBandInr: { min: 700000, max: 1600000 }, description: "Traditional Bengali and Indian jewellery" },
  { name: "Monsoon Threads", industry: "fashion", city: "Goa", tier: "silver", monthlyBudgetBandInr: { min: 300000, max: 700000 }, description: "Sustainable cotton and linen apparel" },
  { name: "SpiceTrail Foods", industry: "food", city: "Kochi", tier: "gold", monthlyBudgetBandInr: { min: 400000, max: 900000 }, description: "Kerala spices and ready-to-cook masalas" },
  { name: "Lakshmi Organics", industry: "food", city: "Coimbatore", tier: "gold", monthlyBudgetBandInr: { min: 350000, max: 800000 }, description: "Organic millets and cold-pressed oils" },
  { name: "Zenith Mobile", industry: "electronics", city: "Hyderabad", tier: "platinum", monthlyBudgetBandInr: { min: 1500000, max: 3000000 }, description: "Smartphone accessories and mobile tech" },
  { name: "DesiFit Studio", industry: "fitness", city: "Delhi", tier: "silver", monthlyBudgetBandInr: { min: 250000, max: 600000 }, description: "Home fitness equipment and yoga mats" },
  { name: "Vividh Cosmetics", industry: "beauty", city: "Bengaluru", tier: "gold", monthlyBudgetBandInr: { min: 500000, max: 1100000 }, description: "Indian skin-tone cosmetics and skincare" },
  { name: "RoyalRajasthan Tours", industry: "travel", city: "Udaipur", tier: "silver", monthlyBudgetBandInr: { min: 400000, max: 900000 }, description: "Heritage stays and Rajasthan tour packages" },
  { name: "GlowUp D2C", industry: "beauty", city: "Pune", tier: "silver", monthlyBudgetBandInr: { min: 200000, max: 500000 }, description: "Acne care and serums for young adults" },
  { name: "StreetTaste Co.", industry: "food", city: "Indore", tier: "silver", monthlyBudgetBandInr: { min: 150000, max: 400000 }, description: "Packaged street food snacks and namkeen" },
  { name: "SilkRoute Sarees", industry: "ethnic-wear", city: "Varanasi", tier: "gold", monthlyBudgetBandInr: { min: 600000, max: 1300000 }, description: "Banarasi silk and handloom sarees" },
  { name: "NeemTree Personal Care", industry: "personal-care", city: "Ahmedabad", tier: "gold", monthlyBudgetBandInr: { min: 450000, max: 1000000 }, description: "Neem-based soaps, shampoos and lotions" },
  { name: "DesiPlay Sports", industry: "sports", city: "Chandigarh", tier: "silver", monthlyBudgetBandInr: { min: 300000, max: 700000 }, description: "Cricket and kabaddi equipment for schools" },
  { name: "CloudKitchen Brands", industry: "food", city: "Nagpur", tier: "silver", monthlyBudgetBandInr: { min: 250000, max: 600000 }, description: "Cloud kitchen brand for regional meals" },
  { name: "ThreadBare Apparel", industry: "fashion", city: "Surat", tier: "gold", monthlyBudgetBandInr: { min: 500000, max: 1100000 }, description: "Contemporary Indian fusion wear" },
  { name: "Vedantha Edtech", industry: "edtech", city: "Lucknow", tier: "silver", monthlyBudgetBandInr: { min: 400000, max: 900000 }, description: "Regional language learning app" },
  { name: "KisaanMart", industry: "agri", city: "Patna", tier: "silver", monthlyBudgetBandInr: { min: 200000, max: 500000 }, description: "Farm-to-table produce and agri-products" },
  { name: "ZenSpace Interiors", industry: "home-decor", city: "Bengaluru", tier: "gold", monthlyBudgetBandInr: { min: 500000, max: 1200000 }, description: "Small-space furniture and home decor" },
  { name: "TamilTaste Foods", industry: "food", city: "Chennai", tier: "gold", monthlyBudgetBandInr: { min: 400000, max: 900000 }, description: "South Indian ready-to-eat meals" },
  { name: "BengalBazaar", industry: "food", city: "Kolkata", tier: "gold", monthlyBudgetBandInr: { min: 350000, max: 800000 }, description: "Bengali sweets and packaged foods" },
  { name: "DesiNest Home", industry: "home-decor", city: "Jaipur", tier: "silver", monthlyBudgetBandInr: { min: 250000, max: 600000 }, description: "Handcrafted home decor and blue pottery" },
  { name: "EcoRide EV", industry: "ev-accessories", city: "Chennai", tier: "gold", monthlyBudgetBandInr: { min: 600000, max: 1300000 }, description: "Electric scooter accessories and batteries" },
  { name: "PunjabPop Snacks", industry: "food", city: "Amritsar", tier: "silver", monthlyBudgetBandInr: { min: 200000, max: 500000 }, description: "Punjabi snacks and traditional mithai" },
  { name: "Keralia Ayurveda", industry: "ayurveda", city: "Thiruvananthapuram", tier: "gold", monthlyBudgetBandInr: { min: 500000, max: 1100000 }, description: "Kerala Ayurvedic oils and therapies" },
  { name: "AssamLeaf Teas", industry: "beverage", city: "Guwahati", tier: "silver", monthlyBudgetBandInr: { min: 300000, max: 700000 }, description: "Assam tea and specialty blends" },
  { name: "NorthEast Weaves", industry: "ethnic-wear", city: "Shillong", tier: "silver", monthlyBudgetBandInr: { min: 250000, max: 600000 }, description: "Traditional Northeast tribal textiles" },
  { name: "Maratha Fitness", industry: "fitness", city: "Pune", tier: "silver", monthlyBudgetBandInr: { min: 200000, max: 500000 }, description: "Marathi fitness content and gym wear" },
  { name: "Saffron Skincare", industry: "beauty", city: "Srinagar", tier: "gold", monthlyBudgetBandInr: { min: 400000, max: 900000 }, description: "Kashmiri saffron skincare products" },
  { name: "Deccan Spices", industry: "food", city: "Hyderabad", tier: "gold", monthlyBudgetBandInr: { min: 350000, max: 800000 }, description: "Hyderabadi masalas and biryani kits" },
  { name: "CoastalCatch Foods", industry: "food", city: "Mangalore", tier: "silver", monthlyBudgetBandInr: { min: 200000, max: 500000 }, description: "Coastal seafood and fish products" },
  { name: "Heritage Arts", industry: "art-craft", city: "Mysuru", tier: "silver", monthlyBudgetBandInr: { min: 150000, max: 400000 }, description: "Mysore silk and sandalwood products" },
  { name: "GangaGhats Wellness", industry: "wellness", city: "Varanasi", tier: "silver", monthlyBudgetBandInr: { min: 200000, max: 500000 }, description: "Ganga ghat wellness products and incense" },
  { name: "Thar Desert Wear", industry: "ethnic-wear", city: "Jaisalmer", tier: "silver", monthlyBudgetBandInr: { min: 200000, max: 500000 }, description: "Desert-inspired clothing and accessories" },
  { name: "BlueCity Brews", industry: "beverage", city: "Jodhpur", tier: "silver", monthlyBudgetBandInr: { min: 200000, max: 500000 }, description: "Rajasthani beverages and sharbat" },
  { name: "Nilgiri Tea Co.", industry: "beverage", city: "Coonoor", tier: "silver", monthlyBudgetBandInr: { min: 300000, max: 700000 }, description: "Nilgiri tea and specialty brews" },
  { name: "Kashi Crafts", industry: "art-craft", city: "Varanasi", tier: "silver", monthlyBudgetBandInr: { min: 150000, max: 400000 }, description: "Brassware and wooden handicrafts" },
  { name: "Andhra Bites", industry: "food", city: "Vijayawada", tier: "silver", monthlyBudgetBandInr: { min: 200000, max: 500000 }, description: "Andhra pickles and spicy snacks" },
  { name: "Puducherry Essentials", industry: "personal-care", city: "Puducherry", tier: "silver", monthlyBudgetBandInr: { min: 150000, max: 400000 }, description: "French-inspired soaps and essential oils" },
  { name: "Shimla Hills Apples", industry: "food", city: "Shimla", tier: "silver", monthlyBudgetBandInr: { min: 250000, max: 600000 }, description: "Himachal apples and fruit products" },
  { name: "Darjeeling Dreams", industry: "beverage", city: "Darjeeling", tier: "silver", monthlyBudgetBandInr: { min: 300000, max: 700000 }, description: "Darjeeling tea and hill station products" },
  { name: "Goan Spice Co.", industry: "food", city: "Goa", tier: "silver", monthlyBudgetBandInr: { min: 250000, max: 600000 }, description: "Goan spices and vinegar products" },
  { name: "Silk City Sarees", industry: "ethnic-wear", city: "Bhagalpur", tier: "silver", monthlyBudgetBandInr: { min: 200000, max: 500000 }, description: "Bhagalpuri silk sarees and fabrics" },
  { name: "Desert Fox Adventures", industry: "travel", city: "Jaisalmer", tier: "silver", monthlyBudgetBandInr: { min: 200000, max: 500000 }, description: "Desert safari and camel tours" },
  { name: "Backwater Homestays", industry: "travel", city: "Alleppey", tier: "silver", monthlyBudgetBandInr: { min: 200000, max: 500000 }, description: "Kerala backwater homestay experiences" },
]

export const BRAND_COUNT = FICTIONAL_BRANDS.length

export function brandsByTier(tier: BrandEntry["tier"]): BrandEntry[] {
  return FICTIONAL_BRANDS.filter((b) => b.tier === tier)
}

export function brandsByIndustry(industry: string): BrandEntry[] {
  return FICTIONAL_BRANDS.filter((b) => b.industry === industry)
}

/**
 * Blocklist: real brands and personalities that must never appear in seeds/UI.
 * The validator (assertBrandNotBlocked) rejects any value containing these
 * strings (case-insensitive substring match).
 */
export const BRAND_BLOCKLIST = [
  // E-commerce / marketplaces
  "Flipkart", "Amazon", "Myntra", "Meesho", "Snapdeal",
  // Food delivery / quick commerce
  "Swiggy", "Zomato", "Zepto", "Blinkit", "Dunzo",
  // Fintech / payments
  "Paytm", "PhonePe", "Cred", "Google Pay", "GPay", "BHIM",
  // Mobility
  "Ola", "Uber", "Rapido", "Bounce",
  // Edtech
  "Byju's", "Byjus", "Unacademy", "PhysicsWallah", "PW", "Vedantu", "Toppr",
  // Consumer brands
  "Mamaearth", "boAt", "Nykaa", "Lenskart", "Licious", "Sugar", "Wow",
  "Bombay Shaving Company", "Forest Essentials", "Kama Ayurveda",
  // Conglomerates
  "Tata", "Reliance", "Ambani", "Adani", "Birla", "Mahindra",
  // FMCG / personal care
  "Hindustan Unilever", "HUL", "Dabur", "Patanjali", "Himalaya", "Emami",
  // Real celebrities / influencers
  "Shah Rukh Khan", "Salman Khan", "Aamir Khan", "Priyanka Chopra",
  "Deepika Padukone", "Alia Bhatt", "Ranveer Singh", "Akshay Kumar",
  "Virat Kohli", "Sachin Tendulkar", "MS Dhoni", "Rohit Sharma",
  "Amitabh Bachchan", "Hrithik Roshan", "Katrina Kaif", "Kareena Kapoor",
  // Additional real brands
  "Godrej", "Marico", "Dabur India", "Colgate", "Pepsi", "Coca-Cola",
  "Nestle", "Britannia", "ITC", "Asian Paints", "Berger", "Nerolac",
]

/** Assert a value is not on the brand blocklist. */
export function assertBrandNotBlocked(value: string): void {
  const lower = value.toLowerCase()
  for (const blocked of BRAND_BLOCKLIST) {
    if (lower.includes(blocked.toLowerCase())) {
      throw new Error(`Blocked brand/personality detected: "${value}"`)
    }
  }
}