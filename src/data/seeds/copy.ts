/**
 * src/data/seeds/copy.ts — Natural Indian English & Hinglish copy pools.
 *
 * Templates for bios, campaign objectives, review comments, and notifications.
 * All copy is SYNTHETIC — no real people or brands referenced. Uses slots
 * ({name}, {city}, {niche}, etc.) so no sentence repeats more than twice.
 */

export type CopySlotValues = Record<string, string>

export interface CopyTemplate {
  id: string
  template: string
  slots: string[]
  maxReuse: number
}

export interface CopyPool {
  bios: CopyTemplate[]
  campaignObjectives: CopyTemplate[]
  reviewComments: CopyTemplate[]
  notifications: CopyTemplate[]
  payoutMessages: CopyTemplate[]
}

// ---------------------------------------------------------------------------
// Bios
// ---------------------------------------------------------------------------

const BIOS: CopyTemplate[] = [
  {
    id: "bio-01",
    template: "{city}-based {niche} creator | wedding & reels specialist",
    slots: ["city", "niche"],
    maxReuse: 2,
  },
  {
    id: "bio-02",
    template: "{city} creator | Bollywood-style short-form content",
    slots: ["city", "niche"],
    maxReuse: 2,
  },
  {
    id: "bio-03",
    template: "{city} photographer | street & event coverage",
    slots: ["city"],
    maxReuse: 2,
  },
  {
    id: "bio-04",
    template: "{city} creator | regional reels & brand ads",
    slots: ["city"],
    maxReuse: 2,
  },
  {
    id: "bio-05",
    template: "{city} videographer | South Indian brand campaigns",
    slots: ["city"],
    maxReuse: 2,
  },
  {
    id: "bio-06",
    template: "{city} editor | indie music videos & reels",
    slots: ["city"],
    maxReuse: 2,
  },
  {
    id: "bio-07",
    template: "{city} creator | Gujarati cultural content",
    slots: ["city"],
    maxReuse: 2,
  },
  {
    id: "bio-08",
    template: "{city} photographer | heritage & fashion shoots",
    slots: ["city"],
    maxReuse: 2,
  },
  {
    id: "bio-09",
    template: "{city} creator | Malayalam short-form content",
    slots: ["city"],
    maxReuse: 2,
  },
  {
    id: "bio-10",
    template: "{city} editor | Awadhi storytelling & reels",
    slots: ["city"],
    maxReuse: 2,
  },
  {
    id: "bio-11",
    template: "Desi content creator from {city} | {niche} enthusiast",
    slots: ["city", "niche"],
    maxReuse: 2,
  },
  {
    id: "bio-12",
    template: "{niche} content from the streets of {city}",
    slots: ["niche", "city"],
    maxReuse: 2,
  },
  {
    id: "bio-13",
    template: "Making {niche} reels in {city} since 2023",
    slots: ["niche", "city"],
    maxReuse: 2,
  },
  {
    id: "bio-14",
    template: "{city} | {niche} | collab for brand deals",
    slots: ["city", "niche"],
    maxReuse: 2,
  },
  {
    id: "bio-15",
    template: "Hinglish content creator | {city} | {niche}",
    slots: ["city", "niche"],
    maxReuse: 2,
  },
]

const CAMPAIGN_OBJECTIVES: CopyTemplate[] = [
  {
    id: "obj-01",
    template: "Drive awareness for {brandName} new {product} launch in {city}",
    slots: ["brandName", "product", "city"],
    maxReuse: 2,
  },
  {
    id: "obj-02",
    template: "Promote {brandName} festive collection ahead of Diwali",
    slots: ["brandName"],
    maxReuse: 2,
  },
  {
    id: "obj-03",
    template: "Generate leads for {brandName} edtech courses in Tier-2 cities",
    slots: ["brandName"],
    maxReuse: 2,
  },
  {
    id: "obj-04",
    template: "Launch {brandName} skincare line with regional influencers",
    slots: ["brandName"],
    maxReuse: 2,
  },
  {
    id: "obj-05",
    template: "Boost {brandName} app installs through creator referrals",
    slots: ["brandName"],
    maxReuse: 2,
  },
  {
    id: "obj-06",
    template: "Create buzz around {brandName} IPL season campaign",
    slots: ["brandName"],
    maxReuse: 2,
  },
  {
    id: "obj-07",
    template: "Showcase {brandName} ethnic wear for wedding season",
    slots: ["brandName"],
    maxReuse: 2,
  },
  {
    id: "obj-08",
    template: "Drive footfall to {brandName} new store opening in {city}",
    slots: ["brandName", "city"],
    maxReuse: 2,
  },
  {
    id: "obj-09",
    template: "Promote {brandName} protein range to fitness community",
    slots: ["brandName"],
    maxReuse: 2,
  },
  {
    id: "obj-10",
    template: "Launch {brandName} chai brand with desi content creators",
    slots: ["brandName"],
    maxReuse: 2,
  },
  {
    id: "obj-11",
    template: "Increase engagement for {brandName} during Navratri",
    slots: ["brandName"],
    maxReuse: 2,
  },
  {
    id: "obj-12",
    template: "Promote {brandName} travel packages for Himachal trips",
    slots: ["brandName"],
    maxReuse: 2,
  },
  {
    id: "obj-13",
    template: "Create Hinglish content for {brandName} fintech app",
    slots: ["brandName"],
    maxReuse: 2,
  },
  {
    id: "obj-14",
    template: "Drive pre-orders for {brandName} smartphone launch",
    slots: ["brandName"],
    maxReuse: 2,
  },
  {
    id: "obj-15",
    template: "Promote {brandName} ayurvedic products through wellness creators",
    slots: ["brandName"],
    maxReuse: 2,
  },
]

const REVIEW_COMMENTS: CopyTemplate[] = [
  {
    id: "rev-01",
    template: "hook thoda slow hai, pehle 2 sec mein product dikhao",
    slots: [],
    maxReuse: 2,
  },
  {
    id: "rev-02",
    template: "logo 0:12 pe bahut chhota hai, badhao",
    slots: [],
    maxReuse: 2,
  },
  {
    id: "rev-03",
    template: "festive vibe aur strong chahiye, thoda energy kam hai",
    slots: [],
    maxReuse: 2,
  },
  {
    id: "rev-04",
    template: "audio thoda unclear hai, voice-over re-record karo",
    slots: [],
    maxReuse: 2,
  },
  {
    id: "rev-05",
    template: "color grading thoda flat hai, vibrancy badhao",
    slots: [],
    maxReuse: 2,
  },
  {
    id: "rev-06",
    template: "transition 0:45 pe smooth nahi hai, fix karo",
    slots: [],
    maxReuse: 2,
  },
  {
    id: "rev-07",
    template: "brand name pehle 3 sec mein aana chahiye",
    slots: [],
    maxReuse: 2,
  },
  {
    id: "rev-08",
    template: "text overlay padhne mein mushkil hai, font size badhao",
    slots: [],
    maxReuse: 2,
  },
  {
    id: "rev-09",
    template: "end screen par call-to-action thoda late aata hai",
    slots: [],
    maxReuse: 2,
  },
  {
    id: "rev-10",
    template: "lighting thoda dark hai, brighten karo",
    slots: [],
    maxReuse: 2,
  },
  {
    id: "rev-11",
    template: "background music thoda loud hai, voice pe baith raha hai",
    slots: [],
    maxReuse: 2,
  },
  {
    id: "rev-12",
    template: "product shot clear nahi hai, close-up chahiye",
    slots: [],
    maxReuse: 2,
  },
  {
    id: "rev-13",
    template: "overall accha hai, sirf thoda editing chahiye",
    slots: [],
    maxReuse: 2,
  },
  {
    id: "rev-14",
    template: "caption thoda formal hai, desi tone mein likho",
    slots: [],
    maxReuse: 2,
  },
  {
    id: "rev-15",
    template: "video thoda lamba hai, 30 sec tak trim karo",
    slots: [],
    maxReuse: 2,
  },
]

const NOTIFICATIONS: CopyTemplate[] = [
  {
    id: "ntf-01",
    template: "New campaign invitation from {brandName}",
    slots: ["brandName"],
    maxReuse: 2,
  },
  {
    id: "ntf-02",
    template: "Your assignment for {campaignTitle} has been approved",
    slots: ["campaignTitle"],
    maxReuse: 2,
  },
  {
    id: "ntf-03",
    template: "Review comment added on your media asset",
    slots: [],
    maxReuse: 2,
  },
  {
    id: "ntf-04",
    template: "Your payout of {amount} has been released to your UPI",
    slots: ["amount"],
    maxReuse: 2,
  },
  {
    id: "ntf-05",
    template: "Campaign {campaignTitle} deadline is approaching",
    slots: ["campaignTitle"],
    maxReuse: 2,
  },
  {
    id: "ntf-06",
    template: "New brand match: {brandName} wants to collaborate",
    slots: ["brandName"],
    maxReuse: 2,
  },
  {
    id: "ntf-07",
    template: "Your payout of {amount} is pending release",
    slots: ["amount"],
    maxReuse: 2,
  },
  {
    id: "ntf-08",
    template: "Review resolved: {comment}",
    slots: ["comment"],
    maxReuse: 2,
  },
  {
    id: "ntf-09",
    template: "Campaign {campaignTitle} is now live",
    slots: ["campaignTitle"],
    maxReuse: 2,
  },
  {
    id: "ntf-10",
    template: "New message from {brandName} regarding your application",
    slots: ["brandName"],
    maxReuse: 2,
  },
  {
    id: "ntf-11",
    template: "Your assignment status changed to {status}",
    slots: ["status"],
    maxReuse: 2,
  },
  {
    id: "ntf-12",
    template: "Festive campaign alert: {campaignTheme} starting soon",
    slots: ["campaignTheme"],
    maxReuse: 2,
  },
  {
    id: "ntf-13",
    template: "Your portfolio got {count} new views this week",
    slots: ["count"],
    maxReuse: 2,
  },
  {
    id: "ntf-14",
    template: "Brand {brandName} viewed your profile",
    slots: ["brandName"],
    maxReuse: 2,
  },
  {
    id: "ntf-15",
    template: "New review comment on your submission",
    slots: [],
    maxReuse: 2,
  },
]

const PAYOUT_MESSAGES: CopyTemplate[] = [
  {
    id: "pay-01",
    template: "Your payout of {amount} has been released to your UPI",
    slots: ["amount"],
    maxReuse: 2,
  },
  {
    id: "pay-02",
    template: "₹{amount} credited to your account for {campaignTitle}",
    slots: ["amount", "campaignTitle"],
    maxReuse: 2,
  },
  {
    id: "pay-03",
    template: "Payout pending: ₹{amount} will be released soon",
    slots: ["amount"],
    maxReuse: 2,
  },
  {
    id: "pay-04",
    template: "Editor payout of ₹{amount} released for {campaignTitle}",
    slots: ["amount", "campaignTitle"],
    maxReuse: 2,
  },
  {
    id: "pay-05",
    template: "Platform fee of ₹{amount} deducted from payout",
    slots: ["amount"],
    maxReuse: 2,
  },
]

export const COPY_POOL: CopyPool = {
  bios: BIOS,
  campaignObjectives: CAMPAIGN_OBJECTIVES,
  reviewComments: REVIEW_COMMENTS,
  notifications: NOTIFICATIONS,
  payoutMessages: PAYOUT_MESSAGES,
}

export { BIOS, CAMPAIGN_OBJECTIVES, REVIEW_COMMENTS, NOTIFICATIONS, PAYOUT_MESSAGES }