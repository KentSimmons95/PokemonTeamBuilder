import { z } from "zod";
import { SourceProvenanceSchema } from "./provenance.js";

export const BattleFormatSchema = z.enum(["singles", "doubles"]);

// Species/Item Clause can plausibly apply either to the full submitted
// roster or only to the Pokemon actually brought into a given battle.
// Secondary sources disagreed on this for Reg M-D at the time this was
// written (see packages/data provenance notes) - modeled explicitly rather
// than silently assumed, per "distinguish unknown from illegal".
export const ClauseScopeSchema = z.enum(["roster", "activeTeam"]);

export const RegulationSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  battleFormat: BattleFormatSchema,
  // This project's own product choice (see brief: "support six Pokemon per
  // team") rather than the game's minimum roster size, which can be lower.
  rosterSize: z.number().int().positive(),
  bringCount: z.number().int().positive(),
  levelCap: z.number().int().positive(),
  megaLimitPerBattle: z.number().int().nonnegative(),
  speciesClauseScope: ClauseScopeSchema,
  itemClauseScope: ClauseScopeSchema,
  startDate: z.string().date(),
  endDate: z.string().date().nullable(),
  provenance: SourceProvenanceSchema,
});

export type Regulation = z.infer<typeof RegulationSchema>;
export type BattleFormat = z.infer<typeof BattleFormatSchema>;
export type ClauseScope = z.infer<typeof ClauseScopeSchema>;
