// Phase C: a real AI Assistant screen calling apps/server's existing
// read-only agent tools (validate_team, analyze_team, search_pokedex,
// get_learnset) over POST /api/chat. Phase D added propose_team_edit: the
// agent can suggest a roster change, rendered here as a reviewable diff
// card (ProposedEditCard) - nothing touches the saved team until the user
// taps Accept, see handleAcceptEdit below and ARCHITECTURE.md §48.
// UI_UX_Redesign.txt §8 (ARCHITECTURE.md §72) replaced the plain Dropdown +
// bare bubble list with a team-aware active-team card, a welcome state
// with real suggested prompts, and tool-result-specific display
// components (TeamAnalysisResultCard etc.) instead of leaving every tool
// result to be restated as prose.
import { useRouter } from "expo-router";
import { useEffect, useRef, type ElementRef } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { ProposedTeamEdit, Team, TeamVersion } from "@pokemon-champions/schemas";
import { AppShell } from "../src/components/AppShell";
import { AssistantTeamCard } from "../src/components/AssistantTeamCard";
import { Button } from "../src/components/Button";
import { LearnsetResultList } from "../src/components/LearnsetResultList";
import { MarkdownText } from "../src/components/MarkdownText";
import { PokedexResultList } from "../src/components/PokedexResultList";
import { ProposedEditCard } from "../src/components/ProposedEditCard";
import { ScreenHeader, SCREEN_HEADER_CONTENT_HEIGHT } from "../src/components/ScreenHeader";
import { SuggestedPromptGrid } from "../src/components/SuggestedPromptGrid";
import { TeamAnalysisResultCard } from "../src/components/TeamAnalysisResultCard";
import { ValidationResultCard } from "../src/components/ValidationResultCard";
import { elementalColors, fontFamily, radius, spacing } from "../src/constants/elementalTheme";
import { POKEMON_ARTWORK_SPRITES } from "../src/constants/sprites";
import type { AssistantToolCall } from "../src/state/assistantClient";
import { useAssistant } from "../src/state/assistantContext";
import { loadBattleRecords, loadTeamVersions, saveTeamVersion } from "../src/state/storage";
import { useTeams } from "../src/state/teamsContext";

const header = (
  <ScreenHeader
    title="AI Assistant"
    backgroundImage={require("../assets/headers/assistant-moonlight.webp")}
    pokemonOverlay={POKEMON_ARTWORK_SPRITES["gengar"]}
  />
);

function ToolResultCard({ call }: { call: AssistantToolCall }) {
  switch (call.name) {
    case "analyze_team":
      return <TeamAnalysisResultCard result={call.result} />;
    case "validate_team":
      return <ValidationResultCard result={call.result} />;
    case "search_pokedex":
      return <PokedexResultList result={call.result} />;
    case "get_learnset":
      return <LearnsetResultList result={call.result} />;
    case "propose_team_edit":
      return null;
    default:
      return <Text style={styles.toolCallsNote}>Used: {call.name}</Text>;
  }
}

export default function AssistantScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { teams, isLoading, updateMember } = useTeams();
  const { selectedTeamId, setSelectedTeamId, messages, input, setInput, isSending, sendMessage, resolveProposedEdit } =
    useAssistant();
  const scrollRef = useRef<ElementRef<typeof ScrollView>>(null);

  const selectedTeam: Team | undefined = teams.find((team) => team.id === selectedTeamId) ?? teams[0];
  const hasStartedConversation = messages.length > 0;

  // Keep the latest response in view as messages arrive or a reply streams
  // in, per the brief's "scroll messages to the latest response".
  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [messages.length, isSending]);

  if (isLoading) {
    return (
      <AppShell active="assistant" header={header}>
        <View style={styles.centered}>
          <ActivityIndicator color={elementalColors.primary} />
        </View>
      </AppShell>
    );
  }

  if (!selectedTeam) {
    return (
      <AppShell active="assistant" header={header}>
        <View style={styles.centered}>
          <Text style={styles.emptyText}>Create a team first - the assistant discusses one team at a time.</Text>
          <Button label="Go to My Teams" onPress={() => router.push("/")} />
        </View>
      </AppShell>
    );
  }

  const handleSendText = async (message: string) => {
    const trimmed = message.trim();
    if (!trimmed || isSending) return;
    setInput("");
    const battleRecords = await loadBattleRecords(selectedTeam.id);
    await sendMessage(selectedTeam, trimmed, battleRecords);
  };

  const handleAcceptEdit = async (messageIndex: number, editIndex: number, edit: ProposedTeamEdit) => {
    for (const change of edit.changes) {
      updateMember(selectedTeam.id, change.memberIndex, () => change.newMember);
    }
    const resultingMembers = selectedTeam.members.map((member, index) => {
      const change = edit.changes.find((candidate) => candidate.memberIndex === index);
      return change ? change.newMember : member;
    });
    const existingVersions = await loadTeamVersions(selectedTeam.id);
    const parentVersionId = existingVersions.length > 0 ? existingVersions[existingVersions.length - 1].id : null;
    const version: TeamVersion = {
      id: `version-${Date.now()}`,
      teamId: selectedTeam.id,
      parentVersionId,
      snapshot: { ...selectedTeam, members: resultingMembers, updatedAt: new Date().toISOString() },
      summary: edit.summary,
      createdAt: new Date().toISOString(),
    };
    await saveTeamVersion(version);
    resolveProposedEdit(messageIndex, editIndex, "accepted");
  };

  const handleRejectEdit = (messageIndex: number, editIndex: number) => {
    resolveProposedEdit(messageIndex, editIndex, "rejected");
  };

  return (
    <AppShell active="assistant" header={header}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        // This view's top edge sits below the illustrated header (an
        // AppShell sibling, not a child here), not at the screen's true
        // top - without this offset, iOS's "padding" behavior overshoots
        // by that header height when the keyboard opens.
        keyboardVerticalOffset={insets.top + SCREEN_HEADER_CONTENT_HEIGHT}
      >
        <AssistantTeamCard
          teams={teams}
          selectedTeam={selectedTeam}
          onSelectTeam={setSelectedTeamId}
          compact={hasStartedConversation}
        />

        <ScrollView ref={scrollRef} style={styles.messageList} contentContainerStyle={styles.messageListContent}>
          {!hasStartedConversation && (
            <View style={styles.welcome}>
              <Text style={styles.welcomeText}>
                Ask about {selectedTeam.name}'s type coverage, speed tiers, legality, or any Pokémon's learnset - or
                try one of these:
              </Text>
              <SuggestedPromptGrid onSelect={handleSendText} />
            </View>
          )}
          {messages.map((message, index) => (
            <View
              key={index}
              style={[
                styles.bubble,
                message.role === "user" && styles.bubbleUser,
                message.role === "error" && styles.bubbleError,
              ]}
            >
              <MarkdownText
                text={message.text}
                style={[styles.bubbleText, message.role === "user" && styles.bubbleTextUser]}
              />
              {message.toolCalls?.map((call, callIndex) => <ToolResultCard key={callIndex} call={call} />)}
              {message.proposedEdits?.map((proposal, editIndex) => (
                <ProposedEditCard
                  key={editIndex}
                  team={selectedTeam}
                  edit={proposal.edit}
                  status={proposal.status}
                  onAccept={() => handleAcceptEdit(index, editIndex, proposal.edit)}
                  onReject={() => handleRejectEdit(index, editIndex)}
                />
              ))}
            </View>
          ))}
          {isSending && (
            <View style={styles.bubble}>
              <ActivityIndicator color={elementalColors.primary} />
            </View>
          )}
        </ScrollView>

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Ask the assistant..."
            placeholderTextColor={elementalColors.textMuted}
            multiline
            editable={!isSending}
          />
          <Pressable
            style={[styles.sendButton, (isSending || !input.trim()) && styles.sendButtonDisabled]}
            onPress={() => handleSendText(input)}
            disabled={isSending || !input.trim()}
            accessibilityRole="button"
            accessibilityLabel="Send message"
          >
            <Text style={styles.sendButtonText}>Send</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: elementalColors.background },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg, gap: spacing.md },
  messageList: { flex: 1 },
  messageListContent: { padding: spacing.lg, gap: spacing.md },
  welcome: { gap: spacing.md, marginBottom: spacing.sm },
  welcomeText: { fontSize: 14, color: elementalColors.textMuted, lineHeight: 20 },
  emptyText: { fontSize: 14, color: elementalColors.textMuted, textAlign: "center", lineHeight: 20 },
  bubble: {
    backgroundColor: elementalColors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    maxWidth: "100%",
    marginBottom: spacing.sm,
  },
  bubbleUser: {
    backgroundColor: elementalColors.primarySoft,
    alignSelf: "flex-end",
    borderWidth: 1,
    borderColor: elementalColors.primary,
  },
  bubbleError: { backgroundColor: elementalColors.dangerSoft },
  bubbleText: { fontSize: 14, color: elementalColors.text, lineHeight: 20 },
  bubbleTextUser: { color: elementalColors.text },
  toolCallsNote: { fontSize: 11, color: elementalColors.textMuted, marginTop: spacing.xs },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacing.sm,
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: elementalColors.border,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: elementalColors.border,
    borderRadius: radius.md,
    backgroundColor: elementalColors.raisedSurface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 14,
    color: elementalColors.text,
    maxHeight: 120,
  },
  sendButton: {
    backgroundColor: elementalColors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  sendButtonDisabled: { backgroundColor: elementalColors.raisedSurface },
  sendButtonText: { color: elementalColors.onPrimary, fontWeight: "700", fontFamily: fontFamily.bold, fontSize: 14 },
});
