import { validateTeam } from "@pokemon-champions/rules-engine";
import type { Team, ValidationResult } from "@pokemon-champions/schemas";
import {
  DEFAULT_REGULATION,
  ELIGIBILITY_BY_FORM_ID,
  FORMS_BY_ID,
  ITEMS_BY_ID,
  LEARNSETS_BY_FORM_ID,
} from "./lookups";

export function validate(team: Team): ValidationResult {
  return validateTeam(team, {
    regulation: DEFAULT_REGULATION,
    formsById: FORMS_BY_ID,
    itemsById: ITEMS_BY_ID,
    eligibilityByFormId: ELIGIBILITY_BY_FORM_ID,
    learnsetsByFormId: LEARNSETS_BY_FORM_ID,
  });
}

export function countBySeverity(result: ValidationResult) {
  return {
    errors: result.issues.filter((issue) => issue.severity === "error").length,
    warnings: result.issues.filter((issue) => issue.severity === "warning").length,
    info: result.issues.filter((issue) => issue.severity === "info").length,
  };
}
