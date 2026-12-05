# InfluzWorld API Reference

Base URL: `http://localhost:3000` (dev) or your deployed origin.

## Response envelope

Every route returns one of:

```ts
// Success
{ ok: true, data: T, meta?: { page, pageSize, total } }

// Error
{ ok: false, error: { code: string, message: string, fields?: Record<string, string[]> } }
```

Invalid input returns HTTP `400` with `code: "VALIDATION"` and field-level
errors in `error.fields`. Missing resources return `404`. Invalid assignment
status transitions return `409`.

All bodies are validated with Zod schemas from `src/lib/schemas.ts`. No route
reads files directly — everything goes through `src/lib/repo` (JSON-backed by
default, `DATA_MODE=supabase` reserved for Phase 2).

---

## Campaigns

### GET /api/campaigns
List campaigns with pagination + filters.

| Query | Type | Description |
|-------|------|-------------|
| page | int | Page number (default 1) |
| limit | int | Page size, max 100 (default 50) |
| niche | string | Exact niche match |
| status | string | Exact campaign status |
| platform | string | Exact platform match (searched in platforms array) |

### GET /api/campaigns/:id
Get a single campaign.

### POST /api/campaigns
Body: `CampaignCreateInput`. Returns `201`.

### PATCH /api/campaigns/:id
Body: `CampaignUpdateInput` (partial).

### DELETE /api/campaigns/:id
Returns `{ ok: true, data: { removed: true } }`.

---

## Creators

### GET /api/creators
List creators. `minFollowers`, `maxPrice` and `q` are filtered in-memory so
`total` stays correct.

| Query | Type | Description |
|-------|------|-------------|
| page, limit | int | Pagination |
| niche | string | Exact niche match |
| city | string | Exact city match |
| minFollowers | int | Creator's max platform followers >= value |
| maxPrice | int | Creator's priceBandInr.min <= value |
| q | string | Substring search across handle, city, niches, skills, languages |

### GET /api/creators/:id
### POST /api/creators
Body: `CreatorProfileCreateInput`. Returns `201`.
### PATCH /api/creators/:id
Body: `CreatorProfileUpdateInput`.
### DELETE /api/creators/:id

---

## Editors

### GET /api/editors
| Query | Type | Description |
|-------|------|-------------|
| page, limit | int | Pagination |
| city | string | Exact city match |
| maxPrice | int | editor pricePerReelInr <= value |
| q | string | Substring search across city, tools, specialties |

### GET /api/editors/:id
### POST /api/editors
Body: `EditorProfileCreateInput`. Returns `201`.
### PATCH /api/editors/:id
### DELETE /api/editors/:id

---

## Brands

### GET /api/brands
| Query | Type | Description |
|-------|------|-------------|
| page, limit | int | Pagination |
| city | string | Exact city match |
| industry | string | Exact industry match |

### GET /api/brands/:id
### POST /api/brands
Body: `BrandProfileCreateInput`. Returns `201`.
### PATCH /api/brands/:id
### DELETE /api/brands/:id

---

## Assignments

### GET /api/assignments
| Query | Type | Description |
|-------|------|-------------|
| page, limit | int | Pagination |
| status | string | Exact assignment status |
| campaignId | string | Exact campaign match |
| creatorId | string | Exact creator match |

### GET /api/assignments/:id
### POST /api/assignments
Body: `AssignmentCreateInput`. Returns `201`.

### PATCH /api/assignments/:id — status state machine
Body: `AssignmentUpdateInput`. Status transitions are forward-only:

```
invited -> accepted -> in_edit -> in_review -> approved -> paid
```

Any other jump (e.g. `invited -> approved`) returns HTTP `409`
`{ code: "INVALID_TRANSITION" }`. Setting the same status is a no-op.

### DELETE /api/assignments/:id

---

## Reviews

### GET /api/reviews
| Query | Type | Description |
|-------|------|-------------|
| page, limit | int | Pagination |
| assignmentId | string | Exact assignment match |

### GET /api/reviews/:id
### POST /api/reviews
Body: `ReviewCommentCreateInput`. Returns `201`.
### PATCH /api/reviews/:id
Body: `ReviewCommentUpdateInput`.
### DELETE /api/reviews/:id

---

## Media

### GET /api/media
| Query | Type | Description |
|-------|------|-------------|
| page, limit | int | Pagination |
| assignmentId | string | Exact assignment match |
| kind | string | Exact kind (`raw` \| `edit` \| `final` \| `thumbnail`) |

### GET /api/media/:id
### POST /api/media
Body: `MediaAssetCreateInput`. Returns `201`.
### PATCH /api/media/:id
### DELETE /api/media/:id

---

## Payouts

### GET /api/payouts
| Query | Type | Description |
|-------|------|-------------|
| page, limit | int | Pagination |
| assignmentId | string | Exact assignment match |
| status | string | `pending` \| `released` |

### GET /api/payouts/:id
### POST /api/payouts
Body: `{ "assignmentId": "asg_..." }`. Computes the 60/20/20 split from the
related campaign's `budgetInr` via `splitPayout()`, so
`creatorInr + editorInr + platformInr === budgetInr` exactly. Status is
`released` when the assignment is `paid`, otherwise `pending`. Returns `201`.
One payout per assignment (duplicate returns `409`).

### PATCH /api/payouts/:id
Body: `PayoutRecordUpdateInput`.
### DELETE /api/payouts/:id

---

## Notifications

### GET /api/notifications
| Query | Type | Description |
|-------|------|-------------|
| page, limit | int | Pagination |
| userId | string | Exact user match |
| read | boolean | `true`/`false` |

### GET /api/notifications/:id
### PATCH /api/notifications/:id
Body: `NotificationUpdateInput`. Typical use: `{ "read": true }` to mark read.
### DELETE /api/notifications/:id

---

## Analytics

### GET /api/analytics/logins
List login events. Filters: `userId`, `method` (`password`\|`google`\|`facebook`), `role`.

### GET /api/analytics/metrics
List `metrics-daily` rows (`date`, `activeUsers`, `signups`, `campaignsCreated`, `gmvInr`).

Both support `page` / `limit` pagination.

---

## Showcase

### GET /api/showcase
Returns the landing-page showcase document:

```json
{ "ok": true, "data": {
  "partnerBrands": [ { "id": "partner_1", "name": "...", "tier": "gold", ... }, ... ],
  "featuredProjects": [ { "id": "feat_1", "title": "...", "budgetInr": ..., "status": "...", ... }, ... ],
  "spotlightCreators": [ { "id": "spotlight_1", "handle": "...", "displayName": "...", ... }, ... ]
} }
```

---

## Envelope / error examples

Success:
```json
{ "ok": true, "data": { "id": "cmp_00000001", ... }, "meta": { "page": 1, "pageSize": 50, "total": 30 } }
```

Validation error (400):
```json
{ "ok": false, "error": { "code": "VALIDATION", "message": "Invalid input", "fields": { "title": ["Required"], "budgetInr": ["Invalid number"] } } }
```

Not found (404):
```json
{ "ok": false, "error": { "code": "NOT_FOUND", "message": "Campaign not found" } }
```

Invalid transition (409):
```json
{ "ok": false, "error": { "code": "INVALID_TRANSITION", "message": "Cannot transition assignment from \"invited\" to \"approved\"" } }
```