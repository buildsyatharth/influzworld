/**
 * scripts/generate-avatars.ts — Generates local SVG initials avatars and
 * gradient niche thumbnails into public/demo/.
 *
 * Does NOT hotlink stock photos of real people. All images are synthetic SVGs.
 */

import { writeFileSync, mkdirSync, existsSync } from "node:fs"
import { join } from "node:path"

const DEMO_DIR = join(process.cwd(), "public", "demo")
const AVATARS_DIR = join(DEMO_DIR, "avatars")
const THUMBS_DIR = join(DEMO_DIR, "thumbnails")

// Gradient color pairs for niche thumbnails
const NICHE_GRADIENTS: Record<string, [string, string]> = {
  "street food and regional cuisine": ["#FF6B35", "#F7931E"],
  "cricket and IPL": ["#1E90FF", "#0066CC"],
  "bollywood and OTT commentary": ["#FF1493", "#C71585"],
  "desi fitness and yoga": ["#2ECC71", "#27AE60"],
  "personal finance and stock market (Hinglish)": ["#FFD700", "#FFA500"],
  "UPSC/JEE/NEET education": ["#4169E1", "#4B0082"],
  "ethnic wear and wedding": ["#FF69B4", "#FF1493"],
  "D2C beauty and skincare": ["#FF69B4", "#FFB6C1"],
  "tech reviews": ["#00CED1", "#008B8B"],
  "startup and career": ["#20B2AA", "#008080"],
  "regional comedy": ["#FFD700", "#FFA500"],
  "travel (Himachal, Rajasthan, Goa)": ["#008000", "#228B22"],
  "gaming (BGMI, Free Fire)": ["#8A2BE2", "#9932CC"],
  "animation/UI-UX/graphic design (freelancer side)": ["#FF6347", "#FF4500"],
}

const INITIAL_COLORS = [
  ["#4F46E5", "#7C3AED"], // indigo/purple
  ["#059669", "#047857"], // emerald/green
  ["#DC2626", "#B91C1C"], // red
  ["#D97706", "#B45309"], // amber/orange
  ["#2563EB", "#1D4ED8"], // blue
  ["#7C2D12", "#451A03"], // brown
  ["#BE185D", "#9D174D"], // pink
  ["#0891B2", "#075985"], // cyan
  ["#6B7280", "#4B5563"], // gray
  ["#A21CAF", "#7C2D12"], // violet/brown
]

function svgAvatar(initials: string, index: number): string {
  const [c1, c2] = INITIAL_COLORS[index % INITIAL_COLORS.length]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
  <defs>
    <linearGradient id="g${index}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${c1};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${c2};stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="200" height="200" rx="40" fill="url(#g${index})" />
  <text x="50%" y="55%" font-family="Arial, sans-serif" font-size="64" font-weight="bold" fill="#ffffff" text-anchor="middle">${initials}</text>
</svg>`
}

function svgThumbnail(niche: string, index: number): string {
  const [c1, c2] = NICHE_GRADIENTS[niche] ?? ["#6B7280", "#4B5563"]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
  <defs>
    <linearGradient id="tg${index}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${c1};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${c2};stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="400" height="300" fill="url(#tg${index})" />
  <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="24" fill="#ffffff" text-anchor="middle" dominant-baseline="middle">${niche}</text>
</svg>`
}

function main(): void {
  mkdirSync(AVATARS_DIR, { recursive: true })
  mkdirSync(THUMBS_DIR, { recursive: true })

  // Generate initials avatars for common Indian names
  const avatarInitials = [
    "AS", "PP", "RG", "KR", "DS", "MN", "SI", "AD", "AV", "ZK",
    "OJ", "DM", "RT", "NV", "SK", "PK", "AK", "VK", "RK", "SK",
  ]
  avatarInitials.forEach((initials, i) => {
    const path = join(AVATARS_DIR, `${initials.toLowerCase()}.svg`)
    if (!existsSync(path)) {
      writeFileSync(path, svgAvatar(initials, i))
    }
  })

  // Generate niche thumbnails
  Object.keys(NICHE_GRADIENTS).forEach((niche, i) => {
    const safeName = niche.replace(/[^a-z0-9]/gi, "_").toLowerCase()
    const path = join(THUMBS_DIR, `${safeName}.svg`)
    if (!existsSync(path)) {
      writeFileSync(path, svgThumbnail(niche, i))
    }
  })

  console.log(`Generated ${avatarInitials.length} avatars in ${AVATARS_DIR}`)
  console.log(`Generated ${Object.keys(NICHE_GRADIENTS).length} thumbnails in ${THUMBS_DIR}`)
}

main()