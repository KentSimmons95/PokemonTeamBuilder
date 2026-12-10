import { z } from "zod";
import { TeamMemberSchema } from "./team.js";

// Shared shape for apps/server's propose_team_edit tool call and apps/
// mobile's reviewable-diff UI - a single source of truth so the two sides
// can't drift. A change is a whole-member replacement by index, not a
// field-level patch (simpler to validate against TeamMemberSchema and
// simpler to diff for display than a partial-patch format).
export const ProposedMemberChangeSchema = z.object({
  memberIndex: z.number().int().min(0),
  newMember: TeamMemberSchema,
});

export const ProposedTeamEditSchema = z.object({
  summary: z.string().min(1),
  changes: z.array(ProposedMemberChangeSchema).min(1),
});

export type ProposedMemberChange = z.infer<typeof ProposedMemberChangeSchema>;
export type ProposedTeamEdit = z.infer<typeof ProposedTeamEditSchema>;
