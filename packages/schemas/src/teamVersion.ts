import { z } from "zod";
import { TeamSchema } from "./team.js";

// One AI-accepted edit = one version. Manual UI edits are never versioned -
// this log exists only to make the AI's propose-edit tool reviewable/
// revertible (Phase D), not as general undo for the whole app. Stores a
// full team snapshot per version rather than a computed diff - these blobs
// are small, and it avoids needing a patch-apply algorithm just to
// reconstruct history; a "what changed" view can always be computed on the
// fly by comparing two snapshots' members arrays.
export const TeamVersionSchema = z.object({
  id: z.string().min(1),
  teamId: z.string().min(1),
  parentVersionId: z.string().min(1).nullable(),
  snapshot: TeamSchema,
  summary: z.string().min(1),
  createdAt: z.string().datetime(),
});

export type TeamVersion = z.infer<typeof TeamVersionSchema>;
