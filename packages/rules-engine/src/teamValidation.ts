import type {
  Item,
  Learnset,
  PokemonForm,
  Regulation,
  RegulationEligibility,
  Team,
  ValidationIssue,
  ValidationResult,
} from "@pokemon-champions/schemas";
import { validateStatAllocation } from "./statAllocation.js";

export interface TeamValidationContext {
  regulation: Regulation;
  formsById: Record<string, PokemonForm>;
  itemsById: Record<string, Item>;
  /** Eligibility records already filtered to this regulation. */
  eligibilityByFormId: Record<string, RegulationEligibility>;
  learnsetsByFormId: Record<string, Learnset>;
}

// Exported for battleStrategyValidation.ts, which needs the same
// mega-capability check to validate a LeadCombination's plannedMegaMember.
export function isMegaCapable(form: PokemonForm, itemId: string | null, itemsById: Record<string, Item>): boolean {
  if (form.isMega) return true;
  if (itemId === null) return false;
  return itemsById[itemId]?.isMegaStone === true;
}

export function validateTeam(team: Team, context: TeamValidationContext): ValidationResult {
  const { regulation, formsById, itemsById, eligibilityByFormId, learnsetsByFormId } = context;
  const issues: ValidationIssue[] = [];

  if (team.members.length !== regulation.rosterSize) {
    issues.push({
      code: "roster-size-mismatch",
      severity: "error",
      message: `Team has ${team.members.length} members; ${regulation.name} requires exactly ${regulation.rosterSize}`,
      path: ["members"],
    });
  }

  const membersByPokemon = new Map<string, number[]>();
  const membersByItem = new Map<string, number[]>();
  let megaCapableCount = 0;

  team.members.forEach((member, index) => {
    const memberPath = ["members", index] as Array<string | number>;

    if (member.formId === null) {
      issues.push({
        code: "incomplete-member",
        severity: "error",
        message: `Roster slot ${index + 1} is empty - pick a Pokemon to fill it`,
        path: [...memberPath, "formId"],
      });
      return;
    }

    const form = formsById[member.formId];

    if (!form) {
      issues.push({
        code: "unknown-form",
        severity: "error",
        message: `No known Pokemon form for id "${member.formId}"`,
        path: [...memberPath, "formId"],
      });
      return;
    }

    if (member.moveIds.length === 0) {
      issues.push({
        code: "no-moves",
        severity: "error",
        message: `"${form.name}" has no moves selected`,
        path: [...memberPath, "moveIds"],
      });
    }

    const existingForPokemon = membersByPokemon.get(form.pokemonId) ?? [];
    membersByPokemon.set(form.pokemonId, [...existingForPokemon, index]);

    if (member.itemId !== null) {
      const existingForItem = membersByItem.get(member.itemId) ?? [];
      membersByItem.set(member.itemId, [...existingForItem, index]);
    }

    const uniqueMoves = new Set(member.moveIds);
    if (uniqueMoves.size !== member.moveIds.length) {
      issues.push({
        code: "duplicate-move",
        severity: "error",
        message: "A Pokemon cannot have the same move more than once",
        path: [...memberPath, "moveIds"],
      });
    }

    const learnset = learnsetsByFormId[member.formId];
    if (learnset) {
      for (const moveId of member.moveIds) {
        if (!learnset.moveIds.includes(moveId)) {
          issues.push({
            code: "move-not-in-learnset",
            severity: "error",
            message: `"${moveId}" is not in "${form.name}"'s learnset`,
            path: [...memberPath, "moveIds"],
          });
        }
      }
    }

    const statAllocationResult = validateStatAllocation(member.statAllocation, [
      ...memberPath,
      "statAllocation",
    ]);
    issues.push(...statAllocationResult.issues);

    const eligibility = eligibilityByFormId[member.formId];
    if (!eligibility) {
      issues.push({
        code: "eligibility-unknown",
        severity: "warning",
        message: `No eligibility data for "${form.name}" under ${regulation.name} - legality unconfirmed`,
        path: [...memberPath, "formId"],
      });
    } else if (!eligibility.eligible) {
      issues.push({
        code: "form-not-eligible",
        severity: "error",
        message:
          eligibility.reason ?? `"${form.name}" is not eligible under ${regulation.name}`,
        path: [...memberPath, "formId"],
      });
    }

    if (isMegaCapable(form, member.itemId, itemsById)) {
      megaCapableCount += 1;
    }
  });

  for (const [pokemonId, indices] of membersByPokemon) {
    if (indices.length > 1) {
      issues.push({
        code: "species-clause",
        severity: "error",
        message: `Species Clause: "${pokemonId}" appears on ${regulation.speciesClauseScope} more than once (members ${indices.join(", ")})`,
        path: ["members"],
      });
    }
  }

  for (const [itemId, indices] of membersByItem) {
    if (indices.length > 1) {
      issues.push({
        code: "item-clause",
        severity: "error",
        message: `Item Clause: "${itemId}" is held more than once on the ${regulation.itemClauseScope} (members ${indices.join(", ")})`,
        path: ["members"],
      });
    }
  }

  if (megaCapableCount > regulation.megaLimitPerBattle) {
    issues.push({
      code: "mega-availability",
      severity: "info",
      message: `${megaCapableCount} of ${team.members.length} roster members can Mega Evolve; only ${regulation.megaLimitPerBattle} may do so in a single battle`,
      path: ["members"],
    });
  }

  return {
    valid: issues.every((issue) => issue.severity !== "error"),
    issues,
  };
}
