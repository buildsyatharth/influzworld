/**
 * src/repo/creators.ts — Repository layer (writes go here, then to data).
 *
 * Layer rule: route handlers -> repo -> data. Today repo delegates to the
 * in-memory data layer.
 * TODO(Aaradhy): swap listCreators/createCreator for Supabase queries
 * using src/lib/supabase.ts once Phase 2 lands.
 */

import type {
  CreatorProfile,
  CreatorProfileCreateInput,
  Campaign,
} from "@/lib/schemas"
import { data } from "@/data/creators"

export const creatorsRepo = {
  listCreators(): CreatorProfile[] {
    return data.listCreators()
  },
  getCreator(id: string): CreatorProfile | undefined {
    return data.getCreator(id)
  },
  createCreator(input: CreatorProfileCreateInput, userId: string): CreatorProfile {
    return data.createCreator(input, userId)
  },
  listCampaigns(): Campaign[] {
    return data.listCampaigns()
  },
}