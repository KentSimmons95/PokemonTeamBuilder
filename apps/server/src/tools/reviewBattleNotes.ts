import { summarizeBattleRecords } from "@pokemon-champions/rules-engine";
import { BattleRecordSchema } from "@pokemon-champions/schemas";
import { z } from "zod";
import { defineTool } from "./types.js";

const inputSchema = z.object({ battleRecords: z.array(BattleRecordSchema) });

// Deterministic aggregation only (counts, win rate, streak, grouped by
// version) - matches this app's "AI recommends, rules engine verifies"
// split (ARCHITECTURE.md's opening line). Finding *patterns* across the
// free-text notes themselves is left to the model's own reasoning over the
// notes this returns verbatim; the system prompt is responsible for telling
// it to flag small sample sizes rather than overinterpreting them, since
// that's a judgment call, not something a pure function can enforce.
export const reviewBattleNotesTool = defineTool({
  name: "review_battle_notes",
  description:
    "Summarize a team's logged battle results and notes: overall win/loss/draw totals and win rate, current streak, the same broken down per team version, and every note that was recorded. Call this when the user asks about performance, recurring problems, or how a change affected results. Distinguish solid evidence from speculation, and say explicitly when a sample is too small to draw a conclusion from.",
  inputSchema,
  handler: ({ battleRecords }: z.infer<typeof inputSchema>) => {
    const overall = summarizeBattleRecords(battleRecords);

    const versionIds = new Set(battleRecords.map((record) => record.versionId ?? "unversioned"));
    const byVersion: Record<string, ReturnType<typeof summarizeBattleRecords>> = {};
    for (const versionId of versionIds) {
      byVersion[versionId] = summarizeBattleRecords(
        battleRecords.filter((record) => (record.versionId ?? "unversioned") === versionId),
      );
    }

    const notes = battleRecords
      .filter((record) => record.notes && record.notes.length > 0)
      .map((record) => ({
        result: record.result,
        versionId: record.versionId,
        notes: record.notes,
        createdAt: record.createdAt,
      }));

    return { overall, byVersion, notes };
  },
});
