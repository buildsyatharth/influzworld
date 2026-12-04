/**
 * src/data/seeds/calendar.ts — Indian marketing calendar (Rule #7).
 *
 * Festivals, seasons, and sale periods for the demo year 2026. Dates are
 * drawn from the Indian national / gazetted holiday calendar and major
 * festival dates for 2026. Source: Indian national holiday listings and
 * widely-observed festival dates for calendar year 2026.
 *
 * Campaign themes and notification timing derive from this calendar.
 */

export type Season =
  | "festive"
  | "sale"
  | "wedding"
  | "sports"
  | "monsoon"
  | "education"
  | "new-year"

export interface CalendarEvent {
  id: string
  name: string
  date: string
  season: Season
  regions: string[]
  campaignTheme: string
  notificationOffsetDays: number
  description: string
}

export const INDIAN_CALENDAR_2026: CalendarEvent[] = [
  {
    id: "new-year-2026",
    name: "New Year",
    date: "2026-01-01",
    season: "new-year",
    regions: ["hindi-belt", "maharashtra", "bengal", "tamil", "telugu", "kannada", "kerala", "punjab", "gujarat", "rajasthan", "muslim", "christian", "northeast"],
    campaignTheme: "new-year-resolutions",
    notificationOffsetDays: 3,
    description: "New Year resolutions and fresh start campaigns",
  },
  {
    id: "republic-day-2026",
    name: "Republic Day",
    date: "2026-01-26",
    season: "sale",
    regions: ["hindi-belt", "maharashtra", "punjab", "gujarat", "rajasthan"],
    campaignTheme: "republic-day-sale",
    notificationOffsetDays: 5,
    description: "Republic Day sales and patriotic-themed campaigns",
  },
  {
    id: "basant-panchami-2026",
    name: "Basant Panchami",
    date: "2026-01-26",
    season: "festive",
    regions: ["hindi-belt", "bengal", "rajasthan"],
    campaignTheme: "spring-collection",
    notificationOffsetDays: 3,
    description: "Spring welcome and yellow-themed campaigns",
  },
  {
    id: "valentine-2026",
    name: "Valentine's Day",
    date: "2026-02-14",
    season: "festive",
    regions: ["maharashtra", "karnataka", "tamil", "bengal", "punjab"],
    campaignTheme: "valentine-gifting",
    notificationOffsetDays: 7,
    description: "Valentine's Day gifting and couples campaigns",
  },
  {
    id: "maha-shivratri-2026",
    name: "Maha Shivratri",
    date: "2026-02-15",
    season: "festive",
    regions: ["hindi-belt", "maharashtra", "rajasthan", "gujarat"],
    campaignTheme: "shivratri-devotional",
    notificationOffsetDays: 3,
    description: "Maha Shivratri devotional and wellness campaigns",
  },
  {
    id: "holi-2026",
    name: "Holi",
    date: "2026-03-03",
    season: "festive",
    regions: ["hindi-belt", "maharashtra", "rajasthan", "gujarat", "bengal"],
    campaignTheme: "holi-colors",
    notificationOffsetDays: 7,
    description: "Holi colors, sweets, and festive wear campaigns",
  },
  {
    id: "ugadi-2026",
    name: "Ugadi / Gudi Padwa",
    date: "2026-03-20",
    season: "festive",
    regions: ["kannada", "maharashtra", "telugu"],
    campaignTheme: "new-year-regional",
    notificationOffsetDays: 5,
    description: "Regional New Year celebrations in South and West India",
  },
  {
    id: "ram-navami-2026",
    name: "Ram Navami",
    date: "2026-03-30",
    season: "festive",
    regions: ["hindi-belt", "bengal", "rajasthan"],
    campaignTheme: "ram-navami-devotional",
    notificationOffsetDays: 3,
    description: "Ram Navami devotional and cultural campaigns",
  },
  {
    id: "ipl-season-2026",
    name: "IPL Season",
    date: "2026-03-22",
    season: "sports",
    regions: ["hindi-belt", "maharashtra", "karnataka", "tamil", "telugu", "bengal", "punjab"],
    campaignTheme: "ipl-cricket",
    notificationOffsetDays: 7,
    description: "IPL cricket season and match-day campaigns",
  },
  {
    id: "back-to-college-2026",
    name: "Back to College",
    date: "2026-07-15",
    season: "education",
    regions: ["hindi-belt", "maharashtra", "karnataka", "tamil", "telugu", "bengal", "punjab"],
    campaignTheme: "student-essentials",
    notificationOffsetDays: 10,
    description: "Back to college essentials and student offers",
  },
  {
    id: "monsoon-2026",
    name: "Monsoon Season",
    date: "2026-06-01",
    season: "monsoon",
    regions: ["maharashtra", "karnataka", "kerala", "tamil", "gujarat", "bengal"],
    campaignTheme: "monsoon-ready",
    notificationOffsetDays: 5,
    description: "Monsoon season and rain-ready product campaigns",
  },
  {
    id: "raksha-bandhan-2026",
    name: "Raksha Bandhan",
    date: "2026-08-03",
    season: "festive",
    regions: ["hindi-belt", "maharashtra", "rajasthan", "gujarat", "punjab"],
    campaignTheme: "rakhi-gifting",
    notificationOffsetDays: 7,
    description: "Raksha Bandhan sibling gifting campaigns",
  },
  {
    id: "independence-day-2026",
    name: "Independence Day",
    date: "2026-08-15",
    season: "sale",
    regions: ["hindi-belt", "maharashtra", "punjab", "gujarat", "rajasthan"],
    campaignTheme: "independence-day-sale",
    notificationOffsetDays: 7,
    description: "Independence Day sales and patriotic campaigns",
  },
  {
    id: "ganesh-chaturthi-2026",
    name: "Ganesh Chaturthi",
    date: "2026-08-28",
    season: "festive",
    regions: ["maharashtra", "karnataka", "gujarat"],
    campaignTheme: "ganesh-festival",
    notificationOffsetDays: 7,
    description: "Ganesh Chaturthi celebrations and festive campaigns",
  },
  {
    id: "onam-2026",
    name: "Onam",
    date: "2026-08-28",
    season: "festive",
    regions: ["kerala"],
    campaignTheme: "onam-sadya",
    notificationOffsetDays: 7,
    description: "Onam festival and Kerala cultural campaigns",
  },
  {
    id: "eid-milad-2026",
    name: "Eid Milad-un-Nabi",
    date: "2026-09-05",
    season: "festive",
    regions: ["muslim", "hindi-belt", "kerala"],
    campaignTheme: "eid-celebration",
    notificationOffsetDays: 7,
    description: "Eid Milad-un-Nabi celebrations and festive wear",
  },
  {
    id: "navratri-2026",
    name: "Navratri / Dussehra",
    date: "2026-09-21",
    season: "festive",
    regions: ["gujarat", "maharashtra", "rajasthan", "hindi-belt"],
    campaignTheme: "navratri-dandiya",
    notificationOffsetDays: 10,
    description: "Navratri dandiya, Garba, and Dussehra campaigns",
  },
  {
    id: "dussehra-2026",
    name: "Dussehra / Vijayadashami",
    date: "2026-10-02",
    season: "festive",
    regions: ["hindi-belt", "rajasthan", "maharashtra"],
    campaignTheme: "dussehra-victory",
    notificationOffsetDays: 5,
    description: "Dussehra victory celebrations and festive offers",
  },
  {
    id: "karwa-chauth-2026",
    name: "Karwa Chauth",
    date: "2026-10-08",
    season: "festive",
    regions: ["hindi-belt", "punjab", "rajasthan"],
    campaignTheme: "karwa-chauth",
    notificationOffsetDays: 3,
    description: "Karwa Chauth fasting and gifting campaigns",
  },
  {
    id: "dhanteras-2026",
    name: "Dhanteras",
    date: "2026-10-18",
    season: "sale",
    regions: ["hindi-belt", "maharashtra", "gujarat", "rajasthan", "punjab"],
    campaignTheme: "dhanteras-shopping",
    notificationOffsetDays: 7,
    description: "Dhanteras gold, metal, and new purchases shopping",
  },
  {
    id: "diwali-2026",
    name: "Diwali",
    date: "2026-10-20",
    season: "festive",
    regions: ["hindi-belt", "maharashtra", "gujarat", "rajasthan", "punjab", "bengal"],
    campaignTheme: "diwali-festive",
    notificationOffsetDays: 10,
    description: "Diwali festival lights, sweets, and gifting campaigns",
  },
  {
    id: "bhai-duj-2026",
    name: "Bhai Dooj",
    date: "2026-10-23",
    season: "festive",
    regions: ["hindi-belt", "maharashtra", "gujarat"],
    campaignTheme: "sibling-gifting",
    notificationOffsetDays: 3,
    description: "Bhai Dooj sibling celebrations",
  },
  {
    id: "wedding-season-2026",
    name: "Wedding Season",
    date: "2026-11-01",
    season: "wedding",
    regions: ["hindi-belt", "maharashtra", "punjab", "rajasthan", "gujarat", "bengal"],
    campaignTheme: "wedding-festive",
    notificationOffsetDays: 14,
    description: "November-February wedding season and ethnic wear campaigns",
  },
  {
    id: "christmas-2026",
    name: "Christmas",
    date: "2026-12-25",
    season: "festive",
    regions: ["christian", "kerala", "northeast", "goa", "maharashtra", "tamil"],
    campaignTheme: "christmas-gifting",
    notificationOffsetDays: 10,
    description: "Christmas gifting and winter celebration campaigns",
  },
]

export const CALENDAR_COUNT = INDIAN_CALENDAR_2026.length

export function upcomingEvents(
  referenceDate: Date,
  daysAhead: number = 90,
): CalendarEvent[] {
  const ref = referenceDate.getTime()
  const limit = ref + daysAhead * 24 * 60 * 60 * 1000
  return INDIAN_CALENDAR_2026.filter((e) => {
    const eventTime = new Date(e.date).getTime()
    return eventTime >= ref && eventTime <= limit
  })
}

export function eventsBySeason(season: Season): CalendarEvent[] {
  return INDIAN_CALENDAR_2026.filter((e) => e.season === season)
}

export function eventsForRegion(region: string): CalendarEvent[] {
  return INDIAN_CALENDAR_2026.filter((e) => e.regions.includes(region))
}