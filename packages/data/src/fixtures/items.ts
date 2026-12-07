import type { Item } from "@pokemon-champions/schemas";
import type { SourceProvenance } from "@pokemon-champions/schemas";

const ITEMS_SOURCE: SourceProvenance = {
  sourceUrl: "https://metavgc.com/regulations/regulationm-d",
  retrievedAt: "2026-12-07",
  effectiveVersion: "Regulation M-D",
  verified: true,
  notes:
    "Choice Band/Specs and Assault Vest confirmed as returning items for " +
    "Reg M-D via search corroboration. Leftovers and Focus Sash are " +
    "long-standing competitive staples, included for fixture variety but " +
    "not independently re-confirmed for this specific regulation.",
};

// No Mega Stones included yet since no Mega forms are seeded (see
// pokemonForms.ts).
export const ITEM_FIXTURE: Item[] = [
  { id: "choice-band", name: "Choice Band", isMegaStone: false, megaFormId: null, provenance: ITEMS_SOURCE },
  { id: "choice-specs", name: "Choice Specs", isMegaStone: false, megaFormId: null, provenance: ITEMS_SOURCE },
  { id: "assault-vest", name: "Assault Vest", isMegaStone: false, megaFormId: null, provenance: ITEMS_SOURCE },
  { id: "leftovers", name: "Leftovers", isMegaStone: false, megaFormId: null, provenance: ITEMS_SOURCE },
  { id: "focus-sash", name: "Focus Sash", isMegaStone: false, megaFormId: null, provenance: ITEMS_SOURCE },
];
