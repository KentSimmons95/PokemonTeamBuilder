import { z } from "zod";

// Phase E. "Every tap creates a record" (decided with the user over
// TeamVersion's precedent): a quick +1 Win/Loss/Draw tap creates one of
// these with notes omitted; a "detailed" entry is the same record with
// notes filled in later. There's no separate running counter to keep in
// sync - win rate/history/streaks are always derived from the record list
// (see rules-engine's summarizeBattleRecords).
export const BattleResultSchema = z.enum(["win", "loss", "draw"]);

// versionId is nullable, not required: a team with no AI-accepted edits yet
// has no TeamVersion to tag a battle to (see teamVersion.ts), but the spec
// still wants battles trackable before that first version exists.
export const BattleRecordSchema = z.object({
  id: z.string().min(1),
  teamId: z.string().min(1),
  versionId: z.string().min(1).nullable(),
  result: BattleResultSchema,
  notes: z.string().optional(),
  createdAt: z.string().datetime(),
});

export type BattleResult = z.infer<typeof BattleResultSchema>;
export type BattleRecord = z.infer<typeof BattleRecordSchema>;
