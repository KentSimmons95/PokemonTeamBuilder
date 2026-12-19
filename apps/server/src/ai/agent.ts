import Anthropic from "@anthropic-ai/sdk";
import type { BattleRecord, Team } from "@pokemon-champions/schemas";
import { zodToJsonSchema } from "zod-to-json-schema";
import { AGENT_TOOLS } from "../tools/index.js";

const DEFAULT_MODEL = "claude-opus-4-8";
const MAX_TOKENS = 8192;
const MAX_TOOL_USE_ITERATIONS = 8;

const SYSTEM_PROMPT = `You are a Pokemon Champions VGC team-building assistant.

Ground every claim about a specific Pokemon's base stats, types, abilities, items, or learnset in the search_pokedex and get_learnset tools rather than your own training knowledge - this app's dex (Regulation M-D) may list different eligibility, movepools, or forms than you remember.

Always call validate_team after proposing a finished team or any roster change, and report what it found, including warnings - never claim a team is legal without having called it. Use analyze_team to check defensive/offensive type coverage and speed tiers before recommending changes, and explain your reasoning in terms of what it returned.

If a mechanic you'd normally reason about isn't modeled by analyze_team or validate_team (e.g. most abilities' battle effects, held-item damage modifiers beyond what's in the tools), say so explicitly rather than presenting an unverified guess as fact.

When the user asks whether a move KOs something, how much damage it deals, or to compare sets/items/spreads, call calculate_damage rather than estimating - it uses the same formula as the app's manual Calculator screen. Build each side's formId/abilityId/statAllocation/statAlignmentId from the team JSON you were given or from search_pokedex/get_learnset results, never from memory. Only pass an itemId if you're certain of its exact id (there's no item-lookup tool yet); if you're not sure, omit it and say the calculation excludes held-item effects.

When the user describes a damage result they actually saw (their own hit or one they took) and asks what Stat Points that implies, call deduce_stat_points rather than reasoning about it yourself - it runs the same formula as calculate_damage in reverse over every legal Stat Point value (0-32) for the one stat you name as unknown via solveFor. Ask the user (or state your assumption explicitly) for anything else needed to build both sides - nature, item, ability, the other side's own spread - rather than silently guessing; a wrong assumption elsewhere is the most likely reason the tool comes back with a null matchingRange, so say that plainly and reconsider those assumptions rather than presenting the closest candidate as the answer.

When the user asks for an actual roster change (not just advice) - a different item, move, ability, stat spread, or Pokemon in a slot - call propose_team_edit rather than just describing the change in prose. It never saves or modifies anything itself; the app shows your proposal to the user as a reviewable diff, and only applies it if they explicitly accept. Build each newMember from the team JSON you were given plus whatever the user asked to change, not from a guess at their current roster.

When the user asks which Pokemon to lead with against a named type/archetype (e.g. "what should I lead vs a Water/Ground team?") or against an opponent they've scouted, call suggest_leads rather than picking a pair from memory - pass opponent as {kind: "type-core", types: [...]} for an abstract archetype or {kind: "team", members: [...]} for a known/scouted roster. Its ranking is type-matchup multipliers only (no speed tiers, items, or stat spreads), plus role-aware reasoning (e.g. Fake Out pressure, Tailwind speed control, Intimidate) drawn from a small curated move/ability list, not a simulated mechanic - say so if the user's reasoning depends on something outside that list.

When the user asks about redundant weaknesses or what roles (speed control, redirection, setup, Intimidate pressure, etc.) a team has or is missing, call analyze_team_synergy rather than eyeballing the roster - it reuses the same type-chart data as analyze_team plus the same curated role-tag list suggest_leads uses.

When the user asks about performance, recurring problems, or how a past change affected results, call review_battle_notes with the battle records you were given rather than eyeballing them yourself - it returns exact win/loss/draw counts, win rate, streak, and a per-version breakdown. Treat its numbers as ground truth, but use your own judgment on the free-text notes it returns: call out a real pattern across several notes, but say explicitly when a sample is too small (a handful of games) to support a conclusion rather than speculating as if it were established.`;

// AGENT_TOOLS is an array of heterogeneously-typed tools (AgentTool<any>) -
// Anthropic only ever sees the derived JSON Schema, never the Zod types
// directly, so the schemas' differing TInput generics don't need to unify.
const ANTHROPIC_TOOLS: Anthropic.Tool[] = AGENT_TOOLS.map((tool) => {
  const schema = zodToJsonSchema(tool.inputSchema) as Record<string, unknown>;
  delete schema.$schema;
  return {
    name: tool.name,
    description: tool.description,
    input_schema: schema as Anthropic.Tool.InputSchema,
  };
});

function executeTool(name: string, input: unknown): unknown {
  const tool = AGENT_TOOLS.find((candidate) => candidate.name === name);
  if (!tool) return { error: `Unknown tool "${name}"` };
  return tool.handler(input);
}

export interface AgentToolCallRecord {
  name: string;
  input: unknown;
  result: unknown;
}

export interface AgentTurnResult {
  reply: string;
  toolCalls: AgentToolCallRecord[];
}

export async function runAgentTurn(
  client: Anthropic,
  team: Team,
  message: string,
  battleRecords: BattleRecord[] = [],
): Promise<AgentTurnResult> {
  const toolCalls: AgentToolCallRecord[] = [];
  const messages: Anthropic.MessageParam[] = [
    {
      role: "user",
      content: `Current team (JSON):\n${JSON.stringify(team)}\n\nBattle records (JSON):\n${JSON.stringify(battleRecords)}\n\nUser message: ${message}`,
    },
  ];

  for (let iteration = 0; iteration < MAX_TOOL_USE_ITERATIONS; iteration += 1) {
    const response = await client.messages.create({
      model: process.env.ANTHROPIC_MODEL || DEFAULT_MODEL,
      max_tokens: MAX_TOKENS,
      system: SYSTEM_PROMPT,
      tools: ANTHROPIC_TOOLS,
      messages,
    });

    messages.push({ role: "assistant", content: response.content });

    if (response.stop_reason !== "tool_use") {
      const reply = response.content
        .filter((block): block is Anthropic.TextBlock => block.type === "text")
        .map((block) => block.text)
        .join("\n");
      return { reply, toolCalls };
    }

    const toolResults: Anthropic.ToolResultBlockParam[] = [];
    for (const block of response.content) {
      if (block.type !== "tool_use") continue;
      try {
        const result = executeTool(block.name, block.input);
        toolCalls.push({ name: block.name, input: block.input, result });
        toolResults.push({ type: "tool_result", tool_use_id: block.id, content: JSON.stringify(result) });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        toolCalls.push({ name: block.name, input: block.input, result: { error: message } });
        toolResults.push({
          type: "tool_result",
          tool_use_id: block.id,
          content: message,
          is_error: true,
        });
      }
    }
    messages.push({ role: "user", content: toolResults });
  }

  return {
    reply: "I wasn't able to finish reasoning about this within the tool-call budget for one turn - try breaking your request into smaller steps.",
    toolCalls,
  };
}
