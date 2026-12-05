/**
 * src/lib/demo-data.test.ts — Acceptance tests for the generated demo dataset.
 *
 * Validates that scripts/generate-demo-data.ts still produces deterministic,
 * Zod-validated, referentially-intact data after every change.
 */

import { describe, it, expect } from "vitest";
import {
  CampaignSchema,
  AssignmentSchema,
  MediaAssetSchema,
  ReviewCommentSchema,
  PayoutRecordSchema,
  NotificationSchema,
} from "../lib/schemas";
import { splitPayout } from "../lib/payout";
import campaigns from "../data/demo/campaigns.json";
import assignments from "../data/demo/assignments.json";
import mediaAssets from "../data/demo/media_assets.json";
import reviews from "../data/demo/reviews.json";
import payouts from "../data/demo/payouts.json";
import notifications from "../data/demo/notifications.json";
import users from "../data/demo/users.json";
import creators from "../data/demo/creators.json";
import editors from "../data/demo/editors.json";
import brands from "../data/demo/brands.json";

const CAMPAIGN_STATUS_COUNTS = { draft: 3, open: 10, in_progress: 9, completed: 6, cancelled: 2 };
const ASSIGNMENT_STATUS_QUOTA = { invited: 12, accepted: 13, in_edit: 13, in_review: 12, approved: 15, paid: 15 };

describe("generated demo data", () => {
  it("parses every file through its Zod schema", () => {
    CampaignSchema.array().parse(campaigns);
    AssignmentSchema.array().parse(assignments);
    MediaAssetSchema.array().parse(mediaAssets);
    ReviewCommentSchema.array().parse(reviews);
    PayoutRecordSchema.array().parse(payouts);
    NotificationSchema.array().parse(notifications);
  });

  it("campaigns: 30 rows, exact status distribution", () => {
    expect(campaigns).toHaveLength(30);
    const counts: Record<string, number> = {};
    for (const c of campaigns) counts[c.status] = (counts[c.status] ?? 0) + 1;
    expect(counts).toEqual(CAMPAIGN_STATUS_COUNTS);
  });

  it("assignments: 80 rows, every status >= 6, no orphans", () => {
    expect(assignments).toHaveLength(80);
    const campaignIds = new Set(campaigns.map((c) => c.id));
    const creatorIds = new Set(creators.map((c) => c.id));
    const editorIds = new Set(editors.map((e) => e.id));
    const counts: Record<string, number> = {};
    for (const a of assignments) {
      expect(campaignIds.has(a.campaignId)).toBe(true);
      expect(creatorIds.has(a.creatorId)).toBe(true);
      if (a.editorId) expect(editorIds.has(a.editorId)).toBe(true);
      counts[a.status] = (counts[a.status] ?? 0) + 1;
    }
    for (const [status, min] of Object.entries(ASSIGNMENT_STATUS_QUOTA)) {
      expect((counts[status] ?? 0)).toBeGreaterThanOrEqual(min);
    }
    const historyOrder = ["invited", "accepted", "in_edit", "in_review", "approved", "paid"];
    for (const a of assignments) {
      expect(a.statusHistory.length).toBeGreaterThan(0);
      expect(a.statusHistory[0].status).toBe("invited");
      expect(a.statusHistory[0].at).toBe(a.createdAt);
      expect(a.statusHistory.at(-1)!.status).toBe(a.status);
      let prev = new Date(a.statusHistory[0].at).getTime();
      for (const h of a.statusHistory.slice(1)) {
        const at = new Date(h.at).getTime();
        expect(at).toBeGreaterThan(prev);
        prev = at;
      }
      const creator = creators.find((c) => c.id === a.creatorId)!;
      const campaign = campaigns.find((c) => c.id === a.campaignId)!;
      expect(creator.niches.includes(campaign.niche)).toBe(true);
      expect(a.agreedPriceInr).toBeGreaterThanOrEqual(creator.priceBandInr.min);
      expect(a.agreedPriceInr).toBeLessThanOrEqual(creator.priceBandInr.max);
      const editing = ["in_edit", "in_review", "approved", "paid"].includes(a.status);
      expect((a.editorId != null) === editing).toBe(true);
    }
  });
  it("applicantsCount matches assignment rows per campaign", () => {
    for (const c of campaigns) {
      const actual = assignments.filter((a) => a.campaignId === c.id).length;
      expect(c.applicantsCount).toBe(actual);
    }
  });

  it("media assets: ~200 rows, stage-appropriate kinds, reel durations 15-90s", () => {
    expect(mediaAssets.length).toBeGreaterThanOrEqual(180);
    expect(mediaAssets.length).toBeLessThanOrEqual(230);
    const assignmentIds = new Set(assignments.map((a) => a.id));
    const userIds = new Set(users.map((u) => u.id));
    const kindsByStatus: Record<string, string[]> = {
      invited: [],
      accepted: ["raw"],
      in_edit: ["raw", "edit"],
      in_review: ["raw", "edit", "final"],
      approved: ["raw", "edit", "final", "thumbnail"],
      paid: ["raw", "edit", "final", "thumbnail"],
    };
    for (const m of mediaAssets) {
      expect(assignmentIds.has(m.assignmentId)).toBe(true);
      expect(userIds.has(m.uploadedBy)).toBe(true);
      expect(m.version).toBeGreaterThanOrEqual(1);
      expect(new URL(m.url).hostname).toBe("cdn.example.com");
      const a = assignments.find((x) => x.id === m.assignmentId)!;
      expect(kindsByStatus[a.status].includes(m.kind)).toBe(true);
      if (m.kind !== "thumbnail") {
        expect(m.durationSec != null && m.durationSec >= 15 && m.durationSec <= 90).toBe(true);
      }
    }
    for (const a of assignments) {
      const assets = mediaAssets.filter((m) => m.assignmentId === a.id);
      for (const kind of kindsByStatus[a.status]) {
        expect(assets.some((m) => m.kind === kind)).toBe(true);
      }
    }
  });

  it("reviews: ~250 rows, videoSecond within asset duration", () => {
    expect(reviews.length).toBeGreaterThanOrEqual(230);
    expect(reviews.length).toBeLessThanOrEqual(270);
    const mediaById = new Map(mediaAssets.map((m) => [m.id, m]));
    for (const r of reviews) {
      expect(assignments.some((a) => a.id === r.assignmentId)).toBe(true);
      expect(users.some((u) => u.id === r.authorId)).toBe(true);
      if (r.mediaAssetId) {
        const asset = mediaById.get(r.mediaAssetId);
        expect(asset).toBeDefined();
        expect(asset!.assignmentId).toBe(r.assignmentId);
        if (asset?.durationSec != null) {
          expect(r.videoSecond != null && r.videoSecond <= asset.durationSec).toBe(true);
        }
      }
      expect(r.videoSecond != null).toBe(true);
    }
  });

  it("payouts: one per approved/paid assignment, splitPayout-only, status rule", () => {
    const expected = assignments.filter((a) => a.status === "approved" || a.status === "paid");
    expect(payouts).toHaveLength(expected.length);
    for (const p of payouts) {
      const a = assignments.find((x) => x.id === p.assignmentId)!;
      const c = campaigns.find((x) => x.id === a.campaignId)!;
      expect(p.creatorInr + p.editorInr + p.platformInr).toBe(c.budgetInr);
      const split = splitPayout(c.budgetInr);
      expect(p.creatorInr).toBe(split.creatorInr);
      expect(p.editorInr).toBe(split.editorInr);
      expect(p.platformInr).toBe(split.platformInr);
      expect(p.status).toBe(a.status === "paid" ? "released" : "pending");
    }
  });

  it("notifications: ~300 rows, no orphan users, payout notifications mention UPI", () => {
    expect(notifications.length).toBeGreaterThanOrEqual(280);
    expect(notifications.length).toBeLessThanOrEqual(340);
    const userIds = new Set(users.map((u) => u.id));
    for (const n of notifications) {
      expect(userIds.has(n.userId)).toBe(true);
    }
    for (const n of notifications.filter((x) => x.type === "payout_released")) {
      expect(/UPI/i.test(n.body)).toBe(true);
    }
  });

  it("fixed login accounts: Jordan/Alex/Sam coverage", () => {
    const jordanAssignments = assignments.filter((a) => a.creatorId === creators[0].id);
    expect(jordanAssignments.length).toBeGreaterThanOrEqual(8);
    expect(new Set(jordanAssignments.map((a) => a.status)).size).toBe(6);

    const alexAssignments = assignments.filter((a) => a.editorId === editors[0].id);
    expect(alexAssignments.length).toBeGreaterThanOrEqual(8);

    const samCampaignIds = new Set(campaigns.filter((c) => c.brandId === brands[0].id).map((c) => c.id));
    const samAssignments = assignments.filter((a) => samCampaignIds.has(a.campaignId));
    expect(samAssignments.length).toBeGreaterThanOrEqual(8);
    expect(new Set(samAssignments.map((a) => a.status)).size).toBe(6);
  });
});
