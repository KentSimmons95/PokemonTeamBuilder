import { TeamSchema, type Team } from "@pokemon-champions/schemas";

export function exportTeamToJson(team: Team): string {
  return JSON.stringify(team, null, 2);
}

export type ImportTeamJsonResult = { team: Team; error?: undefined } | { team?: undefined; error: string };

export function importTeamFromJson(text: string): ImportTeamJsonResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { error: "That doesn't look like valid JSON." };
  }
  const result = TeamSchema.safeParse(parsed);
  if (!result.success) {
    return { error: `JSON didn't match the expected team shape: ${result.error.issues[0]?.message ?? "unknown error"}` };
  }
  return { team: result.data };
}
