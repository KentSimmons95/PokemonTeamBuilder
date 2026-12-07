import type { RegulationEligibility } from "@pokemon-champions/schemas";
import { FORMAT_RULES_SOURCE } from "./provenanceSources.js";
import { POKEMON_FORM_FIXTURE } from "./pokemonForms.js";

// None of this fixture's species are box legendaries, Paradox Pokemon, or
// Treasures of Ruin, so all are eligible under Reg M-D's banlist as
// described by FORMAT_RULES_SOURCE. This is also mechanically enforced by
// how the scraped species were sourced: Serebii does not serve Champions
// dex pages at all for banned species (see scripts/scrapeChampionsDex.ts),
// so every species that successfully scraped is already regulation-legal.
export const REGULATION_ELIGIBILITY_FIXTURE: RegulationEligibility[] =
  POKEMON_FORM_FIXTURE.map((form) => ({
    regulationId: "regulation-m-d",
    formId: form.id,
    eligible: true,
    provenance: FORMAT_RULES_SOURCE,
  }));
