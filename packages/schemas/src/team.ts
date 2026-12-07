import { z } from "zod";
import { StatAllocationSchema } from "./statAllocation.js";

export const TeamMemberSchema = z.object({
  formId: z.string().min(1),
  itemId: z.string().min(1).nullable(),
  abilityId: z.string().min(1),
  statAlignmentId: z.string().min(1),
  statAllocation: StatAllocationSchema,
  moveIds: z.array(z.string().min(1)).min(1).max(4),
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
