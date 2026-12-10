// Chat state lives here, above the route tree (wired into app/_layout.tsx),
// not as local useState in app/assistant.tsx - AppShell navigates via
// router.push (a real route push, not a hidden-tab switch, per §42's
// lightweight-wrapper choice over a true Tabs group), so a screen fully
// unmounts when you tab away. Local useState would reset on every return
// to the tab; this context survives it.
import type { Team } from "@pokemon-champions/schemas";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { sendAssistantMessage, type AssistantToolCall } from "./assistantClient";

export interface ChatMessage {
  role: "user" | "assistant" | "error";
  text: string;
  toolCalls?: AssistantToolCall[];
}

interface AssistantContextValue {
  selectedTeamId: string | null;
  setSelectedTeamId: (id: string | null) => void;
  messages: ChatMessage[];
  input: string;
  setInput: (text: string) => void;
  isSending: boolean;
  sendMessage: (team: Team, message: string) => Promise<void>;
}

const AssistantContext = createContext<AssistantContextValue | undefined>(undefined);

export function AssistantProvider({ children }: { children: ReactNode }) {
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);

  const sendMessage = useCallback(async (team: Team, message: string) => {
    setMessages((prev) => [...prev, { role: "user", text: message }]);
    setIsSending(true);
    try {
      const result = await sendAssistantMessage(team, message);
      setMessages((prev) => [...prev, { role: "assistant", text: result.reply, toolCalls: result.toolCalls }]);
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Unknown error";
      setMessages((prev) => [...prev, { role: "error", text: `Couldn't reach the assistant: ${detail}` }]);
    } finally {
      setIsSending(false);
    }
  }, []);

  const value = useMemo<AssistantContextValue>(
    () => ({ selectedTeamId, setSelectedTeamId, messages, input, setInput, isSending, sendMessage }),
    [selectedTeamId, messages, input, isSending, sendMessage],
  );

  return <AssistantContext.Provider value={value}>{children}</AssistantContext.Provider>;
}

export function useAssistant(): AssistantContextValue {
  const context = useContext(AssistantContext);
  if (!context) {
    throw new Error("useAssistant must be used within an AssistantProvider");
  }
  return context;
}
