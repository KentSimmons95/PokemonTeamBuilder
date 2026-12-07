import type { Regulation, SourceProvenance } from "@pokemon-champions/schemas";
import { CLAUSE_SCOPE_UNCONFIRMED_NOTE } from "./provenanceSources.js";

const REGULATION_M_D_PROVENANCE: SourceProvenance = {
  sourceUrl: "https://champdex.com/guides/format-rules",
  retrievedAt: "2026-12-07",
  effectiveVersion: "Regulation M-D",
  verified: true,
  notes:
    "bringCount=4 and levelCap=50 confirmed directly from this page. " +
    "rosterSize=6 is this project's own fixed product scope (the game " +
    "itself allows 4-6). megaLimitPerBattle=1 confirmed via Serebii and " +
    "other sources (see MEGA_LIMIT_SOURCE), not this page. " +
    CLAUSE_SCOPE_UNCONFIRMED_NOTE,
};

export const REGULATION_FIXTURE: Regulation[] = [
  {
    id: "regulation-m-d",
    name: "Regulation M-D",
    battleFormat: "doubles",
    rosterSize: 6,
    bringCount: 4,
    levelCap: 50,
    megaLimitPerBattle: 1,
    speciesClauseScope: "roster",
    itemClauseScope: "roster",
    startDate: "2026-12-02",
    endDate: "2027-03-03",
    provenance: REGULATION_M_D_PROVENANCE,
  },
];
