import { z } from "zod";
import { StatAllocationSchema } from "./statAllocation.js";

// All four of formId/abilityId/statAlignmentId/moveIds can be "empty" at
// once (null/[]), representing a roster slot that's been reset blank by the
// user rather than deleted outright - roster size is this app's own fixed
// scope (see validateTeam's roster-size-mismatch check), so "removing" a
// Pokemon can't shrink the members array. There's no in-between state (e.g.
// formId set but abilityId null) produced by the app today, but the schema
// doesn't forbid one either, same as itemId already allowed null for "no
// item held" before this.
export const TeamMemberSchema = z.object({
  formId: z.string().min(1).nullable(),
  itemId: z.string().min(1).nullable(),
  abilityId: z.string().min(1).nullable(),
  statAlignmentId: z.string().min(1).nullable(),
  statAllocation: StatAllocationSchema,
  moveIds: z.array(z.string().min(1)).max(4),
});

export const TeamSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  regulationId: z.string().min(1),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional(),
  members: z.array(TeamMemberSchema),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type TeamMember = z.infer<typeof TeamMemberSchema>;
export type Team = z.infer<typeof TeamSchema>;
