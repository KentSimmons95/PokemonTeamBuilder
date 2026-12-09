import type { z } from "zod";

// A tool the AI assistant can call, grounded in the same rules-engine/data
// packages the mobile app uses - the model proposes, these handlers verify
// or look up real data, matching the brief's "AI recommends, rules engine
// verifies" model (see ARCHITECTURE.md's opening line).
export interface AgentTool<TInput> {
  name: string;
  description: string;
  inputSchema: z.ZodType<TInput>;
  handler: (input: TInput) => unknown;
}

export function defineTool<TInput>(tool: AgentTool<TInput>): AgentTool<TInput> {
  return tool;
}
