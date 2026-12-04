/**
 * src/services/creatorService.ts — Service layer.
 *
 * Layer rule: hooks -> services -> apiClient. This is where Yatharth plugs
 * the OpenAI / NVIDIA NIM pipeline (e.g. creator brief enrichment) later.
 */

import { http } from "@/lib/apiClient"
import type {
  CreatorListQuery,
  CreatorProfile,
  CreatorProfileCreateInput,
} from "@/lib/schemas"

const BASE = "/api/creators"

export const creatorService = {
  listCreators: (query: CreatorListQuery) => {
    const params = new URLSearchParams()
    if (query.page !== undefined) params.set("page", String(query.page))
    if (query.pageSize !== undefined) params.set("pageSize", String(query.pageSize))
    if (query.category) params.set("category", query.category)
    if (query.minRateUsd !== undefined)
      params.set("minRateUsd", String(query.minRateUsd))
    if (query.availableOnly !== undefined)
      params.set("availableOnly", String(query.availableOnly))
    return http.get<CreatorProfile[]>(`${BASE}?${params.toString()}`)
  },
  getCreator: (id: string) => http.get<CreatorProfile>(`${BASE}/${id}`),
  createCreator: (input: CreatorProfileCreateInput) =>
    http.post<CreatorProfile>(BASE, input),
}

// Placeholder for the OpenAI -> NVIDIA NIM pipeline (not wired yet).
// TODO(Yatharth): implement enrichCreatorBrief using openai SDK pointed at
// NVIDIA_NIM_BASE_URL once API keys are configured.
export const enrichCreatorBrief = async (_brief: string): Promise<string> => {
  throw new Error("enrichCreatorBrief not implemented yet")
}