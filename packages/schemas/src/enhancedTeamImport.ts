import { z } from "zod";
import { StrategyContentSchema } from "./battleStrategyContent.js";

// The wire format an external AI (ChatGPT/Claude, used manually) is asked
// to produce - see BattleStratDoc/doc.txt. Deliberately embeds a normal
// Showdown export block for the Pokemon builds rather than reinventing
// structured per-Pokemon JSON fields, so parseShowdownTeamText (the
// existing, already-tested parser) can be reused unchanged.
export const EnhancedTeamImportSchema = z.object({
  schemaVersion: z.literal(1),
  team: z.object({
    name: z.string().min(1),
    description: z.string().optional(),
    regulationId: z.string().min(1),
    playstyle: z.string().optional(),
  }),
  showdownText: z.string().min(1),
  strategy: StrategyContentSchema,
});

export type EnhancedTeamImport = z.infer<typeof EnhancedTeamImportSchema>;
