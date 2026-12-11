// Chat state lives here, above the route tree (wired into app/_layout.tsx),
// not as local useState in app/assistant.tsx - AppShell navigates via
// router.push (a real route push, not a hidden-tab switch, per §42's
// lightweight-wrapper choice over a true Tabs group), so a screen fully
// unmounts when you tab away. Local useState would reset on every return
// to the tab; this context survives it.
import { ProposedTeamEditSchema, type BattleRecord, type ProposedTeamEdit, type Team } from "@pokemon-champions/schemas";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { sendAssistantMessage, type AssistantToolCall } from "./assistantClient";

export type ProposedEditStatus = "pending" | "accepted" | "rejected";

export interface ProposedEditState {
  edit: ProposedTeamEdit;
  status: ProposedEditStatus;
}

export interface ChatMessage {
  role: "user" | "assistant" | "error";
  text: string;
  toolCalls?: AssistantToolCall[];
  proposedEdits?: ProposedEditState[];
}

interface AssistantContextValue {
  selectedTeamId: string | null;
  setSelectedTeamId: (id: string | null) => void;
  messages: ChatMessage[];
  input: string;
  setInput: (text: string) => void;
  isSending: boolean;
  sendMessage: (team: Team, message: string, battleRecords?: BattleRecord[]) => Promise<void>;
  resolveProposedEdit: (messageIndex: number, editIndex: number, status: "accepted" | "rejected") => void;
}

const AssistantContext = createContext<AssistantContextValue | undefined>(undefined);

export function AssistantProvider({ children }: { children: ReactNode }) {
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);

  const sendMessage = useCallback(async (team: Team, message: string, battleRecords: BattleRecord[] = []) => {
    setMessages((prev) => [...prev, { role: "user", text: message }]);
    setIsSending(true);
    try {
      const result = await sendAssistantMessage(team, message, battleRecords);
      // propose_team_edit calls never save anything server-side - the tool
      // call's own recorded input (summary + changes) IS the proposal; it's
      // parsed here (not trusted blindly) since it's still model output.
      const proposedEdits: ProposedEditState[] = result.toolCalls
        .filter((call) => call.name === "propose_team_edit")
        .map((call): ProposedEditState | null => {
          const parsed = ProposedTeamEditSchema.safeParse(call.input);
          return parsed.success ? { edit: parsed.data, status: "pending" } : null;
        })
        .filter((entry): entry is ProposedEditState => entry !== null);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: result.reply,
          toolCalls: result.toolCalls,
          proposedEdits: proposedEdits.length > 0 ? proposedEdits : undefined,
        },
      ]);
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Unknown error";
      setMessages((prev) => [...prev, { role: "error", text: `Couldn't reach the assistant: ${detail}` }]);
    } finally {
      setIsSending(false);
    }
  }, []);

  const resolveProposedEdit = useCallback(
    (messageIndex: number, editIndex: number, status: "accepted" | "rejected") => {
      setMessages((prev) =>
        prev.map((message, mIndex) => {
          if (mIndex !== messageIndex || !message.proposedEdits) return message;
          const proposedEdits = message.proposedEdits.map((entry, eIndex) =>
            eIndex === editIndex ? { ...entry, status } : entry,
          );
          return { ...message, proposedEdits };
        }),
      );
    },
    [],
  );

  const value = useMemo<AssistantContextValue>(
    () => ({
      selectedTeamId,
      setSelectedTeamId,
      messages,
      input,
      setInput,
      isSending,
      sendMessage,
      resolveProposedEdit,
    }),
    [selectedTeamId, messages, input, isSending, sendMessage, resolveProposedEdit],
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
