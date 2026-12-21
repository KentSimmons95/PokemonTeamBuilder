import { z } from "zod";
import { StrategyContentSchema } from "./battleStrategyContent.js";

// The persisted, team-bound form of StrategyContent - one per team
// (enforced at the storage layer with team_id as the primary key, see
// apps/mobile/src/state/storage.ts). Every sub-entry id and every
// MemberReference.buildFingerprint, optional on the wire format, is
// required here: the import/edit pipeline always fills both in before
// anything is persisted.
export const BattleStrategyDocumentSchema = StrategyContentSchema.extend({
  teamId: z.string().min(1),
  generatedBy: z.enum(["external-ai", "manual"]),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type BattleStrategyDocument = z.infer<typeof BattleStrategyDocumentSchema>;
