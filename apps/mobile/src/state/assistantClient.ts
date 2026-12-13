import type { BattleRecord, Team } from "@pokemon-champions/schemas";
import { ASSISTANT_SHARED_SECRET, BACKEND_URL } from "../constants/backendConfig";

const REQUEST_TIMEOUT_MS = 60_000;

export interface AssistantToolCall {
  name: string;
  input: unknown;
  result: unknown;
}

export interface AssistantReply {
  reply: string;
  toolCalls: AssistantToolCall[];
}

export async function sendAssistantMessage(
  team: Team,
  message: string,
  battleRecords: BattleRecord[] = [],
): Promise<AssistantReply> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`${BACKEND_URL}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${ASSISTANT_SHARED_SECRET}`,
      },
      body: JSON.stringify({ team, message, battleRecords }),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Assistant request failed (${response.status})`);
    }
    return (await response.json()) as AssistantReply;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("Assistant request timed out. Check that the backend tunnel is still running.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
