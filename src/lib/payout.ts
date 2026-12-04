/**
 * src/lib/payout.ts — Simulated payout split (no payment gateway).
 *
 * Split rule (60/20/20):
 *   creatorInr  = floor(budgetInr * 0.60)
 *   editorInr   = floor(budgetInr * 0.20)
 *   platformInr = budgetInr - creatorInr - editorInr   (always makes sum exact)
 *
 * Platform takes the rounding remainder so creator + editor + platform
 * always equals budgetInr exactly.
 */

export interface PayoutSplit {
  creatorInr: number
  editorInr: number
  platformInr: number
}

/**
 * Split a campaign budget into creator / editor / platform shares.
 *
 * @param budgetInr - total campaign budget in INR (positive integer)
 * @returns PayoutSplit where creatorInr + editorInr + platformInr === budgetInr
 */
export function splitPayout(budgetInr: number): PayoutSplit {
  if (!Number.isInteger(budgetInr) || budgetInr <= 0) {
    throw new Error("budgetInr must be a positive integer")
  }

  const creatorInr = Math.floor(budgetInr * 0.60)
  const editorInr = Math.floor(budgetInr * 0.20)
  const platformInr = budgetInr - creatorInr - editorInr

  return { creatorInr, editorInr, platformInr }
}