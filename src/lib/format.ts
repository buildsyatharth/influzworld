/**
 * src/lib/format.ts — Indian realism formatting helpers (Rule #7).
 *
 * All displayed values must look authentically Indian:
 * - INR with Indian digit grouping (lakhs/crores): ₹1,23,456
 * - IST timestamps (UTC+5:30)
 * - No Aadhaar/PAN/GSTIN/phone numbers stored; mask any contact in UI.
 */

function indianDigitGroup(value: number): string {
  const abs = Math.abs(value)
  const sign = value < 0 ? "-" : ""
  const intPart = Math.trunc(abs).toString()
  const decPart = value % 1 !== 0 ? "." + String(value).split(".")[1] : ""

  if (intPart.length <= 3) {
    return sign + intPart + decPart
  }

  const last3 = intPart.slice(-3)
  const rest = intPart.slice(0, -3)
  const groupedRest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",")

  return sign + groupedRest + "," + last3 + decPart
}

/** Format a monetary amount as INR with Indian digit grouping (₹1,23,456/hr). */
export function formatINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) {
    return "Rate on request"
  }
  return "₹" + indianDigitGroup(amount) + "/hr"
}

/** Format a monetary amount as INR compact (₹1,23,456). */
export function formatINRCompact(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) {
    return "Rate on request"
  }
  return "₹" + indianDigitGroup(amount)
}

/** Format an ISO timestamp to IST (Asia/Kolkata). */
export function formatIST(dateInput: string | Date): string {
  const d = new Date(dateInput)
  return d.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

/** Mask an email for display (only example.com/example.org allowed in seeds). */
export function maskEmail(email: string | null | undefined): string {
  if (!email) return "—"
  const [local, domain] = email.split("@")
  if (!local || !domain) return "—"
  const maskedLocal = local.length > 2 ? local[0] + "*".repeat(local.length - 2) + local.slice(-1) : local
  return maskedLocal + "@" + domain
}

/** Mask a phone number for display (should not be stored; mask if shown). */
export function maskPhone(phone: string | null | undefined): string {
  if (!phone) return "—"
  const digits = phone.replace(/\D/g, "")
  if (digits.length < 4) return "•••• ••••"
  return "•••• •••• " + digits.slice(-4)
}