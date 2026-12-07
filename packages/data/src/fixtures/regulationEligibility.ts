import type { RegulationEligibility } from "@pokemon-champions/schemas";
import { FORMAT_RULES_SOURCE } from "./provenanceSources.js";
import { POKEMON_FORM_FIXTURE } from "./pokemonForms.js";

// None of this fixture's 6 species are box legendaries, Paradox Pokemon, or
// Treasures of Ruin, so all are eligible under Reg M-D's banlist as
// described by FORMAT_RULES_SOURCE.
export const REGULATION_ELIGIBILITY_FIXTURE: RegulationEligibility[] =
  POKEMON_FORM_FIXTURE.map((form) => ({
    regulationId: "regulation-m-d",
    formId: form.id,
    eligible: true,
    provenance: FORMAT_RULES_SOURCE,
  }));
