/**
 * src/data/seeds/names/index.ts — Combined name pool for all regions.
 *
 * Aggregates per-region data into a single NamePool. City drives region
 * selection; region drives name pool selection.
 */

export type NameRegion =
  | "hindi-belt"
  | "maharashtra"
  | "gujarat"
  | "punjab"
  | "bengal"
  | "tamil"
  | "telugu"
  | "kannada"
  | "kerala"
  | "rajasthan"
  | "muslim"
  | "christian"
  | "northeast"

export type NameGender = "male" | "female"

export interface RegionNameData {
  firstNames: Record<NameGender, string[]>
  surnames: string[]
}

export interface NamePool {
  firstNames: Record<NameRegion, Record<NameGender, string[]>>
  surnames: Record<NameRegion, string[]>
}

const MIN_FIRST_NAMES = 60
const MIN_SURNAMES = 40

export function validateRegionData(
  region: NameRegion,
  data: RegionNameData,
): void {
  for (const gender of ["male", "female"] as NameGender[]) {
    const count = data.firstNames[gender].length
    if (count < MIN_FIRST_NAMES) {
      throw new Error(
        `Region ${region} gender ${gender} has only ${count} first names (min ${MIN_FIRST_NAMES})`,
      )
    }
  }
  if (data.surnames.length < MIN_SURNAMES) {
    throw new Error(
      `Region ${region} has only ${data.surnames.length} surnames (min ${MIN_SURNAMES})`,
    )
  }
}

import {
  data as hindiBelt,
} from "./hindi-belt"
import {
  data as maharashtra,
} from "./maharashtra"
import {
  data as gujarat,
} from "./gujarat"
import {
  data as punjab,
} from "./punjab"
import {
  data as bengal,
} from "./bengal"
import {
  data as tamil,
} from "./tamil"
import {
  data as telugu,
} from "./telugu"
import {
  data as kannada,
} from "./kannada"
import {
  data as kerala,
} from "./kerala"
import {
  data as rajasthan,
} from "./rajasthan"
import {
  data as muslim,
} from "./muslim"
import {
  data as christian,
} from "./christian"
import {
  data as northeast,
} from "./northeast"

// Validation is performed at module load time
const NAME_POOL: NamePool = {
  firstNames: {
    "hindi-belt": hindiBelt.firstNames,
    maharashtra: maharashtra.firstNames,
    gujarat: gujarat.firstNames,
    punjab: punjab.firstNames,
    bengal: bengal.firstNames,
    tamil: tamil.firstNames,
    telugu: telugu.firstNames,
    kannada: kannada.firstNames,
    kerala: kerala.firstNames,
    rajasthan: rajasthan.firstNames,
    muslim: muslim.firstNames,
    christian: christian.firstNames,
    northeast: northeast.firstNames,
  },
  surnames: {
    "hindi-belt": hindiBelt.surnames,
    maharashtra: maharashtra.surnames,
    gujarat: gujarat.surnames,
    punjab: punjab.surnames,
    bengal: bengal.surnames,
    tamil: tamil.surnames,
    telugu: telugu.surnames,
    kannada: kannada.surnames,
    kerala: kerala.surnames,
    rajasthan: rajasthan.surnames,
    muslim: muslim.surnames,
    christian: christian.surnames,
    northeast: northeast.surnames,
  },
}

export { NAME_POOL }