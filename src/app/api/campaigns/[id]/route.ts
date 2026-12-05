/**
 * src/app/api/campaigns/[id]/route.ts — Campaign item route.
 *
 * GET    /api/campaigns/:id
 * PATCH  /api/campaigns/:id
 * DELETE /api/campaigns/:id
 */

import { handle, ok, fail, parseBody, HttpError } from "@/lib/http"
import { repos } from "@/lib/repo"
import {
  CampaignSchema,
  CampaignUpdateSchema,
  type Campaign,
} from "@/lib/schemas"

async function getCampaign(id: string): Promise<Campaign> {
  const campaign = await repos.campaigns.get(id)
  if (!campaign) throw new HttpError(404, "NOT_FOUND", "Campaign not found")
  return campaign
}

export const GET = handle(async (_request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  return ok(await getCampaign(params.id))
})

export const PATCH = handle(async (request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  const input = await parseBody(request, CampaignUpdateSchema)
  const campaign = await repos.campaigns.update(params.id, input)
  if (!campaign) throw new HttpError(404, "NOT_FOUND", "Campaign not found")
  return ok(campaign)
})

export const DELETE = handle(async (_request, context) => {
  const params = (await Promise.resolve(context?.params)) as { id: string }
  const removed = await repos.campaigns.remove(params.id)
  if (!removed) throw new HttpError(404, "NOT_FOUND", "Campaign not found")
  return ok({ removed: true })
})

