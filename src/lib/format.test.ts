/**
 * src/lib/format.test.ts — Unit tests for Indian realism formatting helpers.
 */

import { describe, it, expect } from "vitest"
import {
  formatINR,
  formatINRCompact,
  formatCompactInr,
  formatFollowers,
  formatIST,
  formatIst,
  maskEmail,
  maskPhone,
  maskUpi,
} from "./format"

describe("formatINR", () => {
  it("formats with Indian digit grouping", () => {
    expect(formatINR(123456)).toBe("₹1,23,456/hr")
  })
  it("formats small amounts without grouping", () => {
    expect(formatINR(500)).toBe("₹500/hr")
  })
  it("handles null and undefined", () => {
    expect(formatINR(null)).toBe("Rate on request")
    expect(formatINR(undefined)).toBe("Rate on request")
  })
})

describe("formatINRCompact / formatCompactInr", () => {
  it("formats with Indian digit grouping without /hr", () => {
    expect(formatINRCompact(123456)).toBe("₹1,23,456")
  })
  it("formatCompactInr is an alias", () => {
    expect(formatCompactInr(123456)).toBe(formatINRCompact(123456))
  })
  it("handles null", () => {
    expect(formatINRCompact(null)).toBe("Rate on request")
  })
})

describe("formatFollowers", () => {
  it("formats crores", () => {
    expect(formatFollowers(15000000)).toBe("1.5Cr")
  })
  it("formats millions", () => {
    expect(formatFollowers(1250000)).toBe("1.3M")
  })
  it("formats thousands", () => {
    expect(formatFollowers(12500)).toBe("12.5K")
  })
  it("returns raw for small numbers", () => {
    expect(formatFollowers(450)).toBe("450")
  })
  it("handles null", () => {
    expect(formatFollowers(null)).toBe("—")
  })
})

describe("formatIST / formatIst", () => {
  it("formats to IST", () => {
    const result = formatIST("2025-06-01T10:00:00Z")
    expect(result).toMatch(/\d{1,2} \w{3} \d{4}, \d{2}:\d{2}/)
  })
  it("formatIst is an alias with IST suffix", () => {
    const a = formatIST("2025-06-01T10:00:00Z")
    const b = formatIst("2025-06-01T10:00:00Z")
    expect(b).toBe(a + " IST")
  })
})

describe("maskEmail", () => {
  it("masks email local part", () => {
    expect(maskEmail("priya.sharma@example.com")).toBe("p**********a@example.com")
  })
  it("handles null", () => {
    expect(maskEmail(null)).toBe("—")
  })
})

describe("maskPhone", () => {
  it("masks phone showing last 4 digits", () => {
    expect(maskPhone("9876543210")).toBe("•••• •••• 3210")
  })
  it("handles short numbers", () => {
    expect(maskPhone("123")).toBe("•••• ••••")
  })
  it("handles null", () => {
    expect(maskPhone(null)).toBe("—")
  })
})

describe("maskUpi", () => {
  it("masks UPI handle part", () => {
    expect(maskUpi("rahul.upi@ybl")).toBe("r*******i@ybl")
  })
  it("handles null", () => {
    expect(maskUpi(null)).toBe("—")
  })
})