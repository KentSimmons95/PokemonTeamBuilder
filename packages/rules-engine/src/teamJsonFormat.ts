import { TeamSchema, type Team } from "@pokemon-champions/schemas";

export function exportTeamToJson(team: Team): string {
  return JSON.stringify(team, null, 2);
}

// Strips a single leading/trailing markdown code fence (```json ... ``` or
// ``` ... ```) so pasting a raw ChatGPT/Claude reply - which almost always
// fences its JSON - works without the user manually trimming it first. A
// no-op when there's no fence, so it's safe to always apply before
// JSON.parse.
export function stripJsonCodeFence(text: string): string {
  const match = /^\s*```(?:json)?\s*\n([\s\S]*?)\n\s*```\s*$/i.exec(text.trim());
  return match ? match[1]!.trim() : text;
}

export type ImportTeamJsonResult = { team: Team; error?: undefined } | { team?: undefined; error: string };

export function importTeamFromJson(text: string): ImportTeamJsonResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(stripJsonCodeFence(text));
  } catch {
    return { error: "That doesn't look like valid JSON." };
  }
  const result = TeamSchema.safeParse(parsed);
  if (!result.success) {
    return { error: `JSON didn't match the expected team shape: ${result.error.issues[0]?.message ?? "unknown error"}` };
  }
  return { team: result.data };
}
