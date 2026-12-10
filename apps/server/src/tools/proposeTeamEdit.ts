import { validateTeam } from "@pokemon-champions/rules-engine";
import { ProposedTeamEditSchema, TeamSchema } from "@pokemon-champions/schemas";
import type { z } from "zod";
import {
  DEFAULT_REGULATION,
  ELIGIBILITY_BY_FORM_ID,
  FORMS_BY_ID,
  ITEMS_BY_ID,
  LEARNSETS_BY_FORM_ID,
} from "../lookups.js";
import { defineTool } from "./types.js";

// Extends the shared ProposedTeamEditSchema (packages/schemas) with the
// current team - apps/mobile's reviewable-diff UI only needs summary/
// changes, parsed straight out of this same tool call's recorded input, so
// that shape is the single source of truth between the two sides.
//
// A plain object (not .superRefine) deliberately - AGENT_TOOLS' handlers are
// called directly with the model's raw tool-call input (see agent.ts's
// executeTool), never through inputSchema.parse(), same as every other tool
// here. The bounds/duplicate-index checks below live in the handler itself
// so they actually run; zodToJsonSchema still only needs the shape for the
// JSON Schema Claude sees.
const inputSchema = ProposedTeamEditSchema.extend({ team: TeamSchema });

// Proposes a reviewable roster change - never saves or mutates anything.
// The mobile client renders the returned changes as a diff the user must
// explicitly Accept (which both applies them locally and records a new
// TeamVersion) or Reject (no-op); apps/server stays stateless either way,
// consistent with this project's local-first storage model.
export const proposeTeamEditTool = defineTool({
  name: "propose_team_edit",
  description:
    "Propose a concrete, reviewable change to the team's roster - one or more whole-member replacements by index. This does NOT save or modify the team; it only returns the proposed change plus what validate_team would report if it were accepted, for the user to explicitly accept or reject in the app. Use this whenever the user asks for an actual roster change (a different item, move, ability, stat spread, or Pokemon in a slot) rather than just describing the change in prose - call validate_team on the current team first if you haven't already this turn, so the proposed newMember objects are built from real, current roster state.",
  inputSchema,
  handler: ({ team, summary, changes }: z.infer<typeof inputSchema>) => {
    const seenIndices = new Set<number>();
    for (const change of changes) {
      if (change.memberIndex >= team.members.length) {
        throw new Error(
          `memberIndex ${change.memberIndex} is out of range for a ${team.members.length}-member roster.`,
        );
      }
      if (seenIndices.has(change.memberIndex)) {
        throw new Error(`Duplicate memberIndex ${change.memberIndex} - each slot can only appear once per proposal.`);
      }
      seenIndices.add(change.memberIndex);
    }

    const resultingMembers = team.members.map((member, index) => {
      const change = changes.find((candidate) => candidate.memberIndex === index);
      return change ? change.newMember : member;
    });
    const resultingTeam = { ...team, members: resultingMembers };
    const resultingValidation = validateTeam(resultingTeam, {
      regulation: DEFAULT_REGULATION,
      formsById: FORMS_BY_ID,
      itemsById: ITEMS_BY_ID,
      eligibilityByFormId: ELIGIBILITY_BY_FORM_ID,
      learnsetsByFormId: LEARNSETS_BY_FORM_ID,
    });
    return { summary, changes, resultingValidation };
  },
});
