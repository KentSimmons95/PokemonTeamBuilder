// Phase C: a real AI Assistant screen calling apps/server's existing
// read-only agent tools (validate_team, analyze_team, search_pokedex,
// get_learnset) over POST /api/chat. Phase D added propose_team_edit: the
// agent can suggest a roster change, rendered here as a reviewable diff
// card (ProposedEditCard) - nothing touches the saved team until the user
// taps Accept, see handleAcceptEdit below and ARCHITECTURE.md §48.
import { useRouter } from "expo-router";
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
import type { ProposedTeamEdit, Team, TeamVersion } from "@pokemon-champions/schemas";
import { AppShell } from "../src/components/AppShell";
import { Dropdown } from "../src/components/Dropdown";
import { MarkdownText } from "../src/components/MarkdownText";
import { ProposedEditCard } from "../src/components/ProposedEditCard";
import { colors, radius, spacing } from "../src/constants/theme";
import { useAssistant } from "../src/state/assistantContext";
import { loadBattleRecords, loadTeamVersions, saveTeamVersion } from "../src/state/storage";
import { useTeams } from "../src/state/teamsContext";

export default function AssistantScreen() {
  const router = useRouter();
  const { teams, isLoading, updateMember } = useTeams();
  const { selectedTeamId, setSelectedTeamId, messages, input, setInput, isSending, sendMessage, resolveProposedEdit } =
    useAssistant();

  const selectedTeam: Team | undefined = teams.find((team) => team.id === selectedTeamId) ?? teams[0];

  if (isLoading) {
    return (
      <AppShell active="assistant">
        <View style={styles.centered}>
          <ActivityIndicator />
        </View>
      </AppShell>
    );
  }

  if (!selectedTeam) {
    return (
      <AppShell active="assistant">
        <View style={styles.centered}>
          <Text style={styles.emptyText}>Create a team first - the assistant discusses one team at a time.</Text>
          <Pressable style={styles.primaryButton} onPress={() => router.push("/")}>
            <Text style={styles.primaryButtonText}>Go to My Teams</Text>
          </Pressable>
        </View>
      </AppShell>
    );
  }

  const handleSend = async () => {
    const message = input.trim();
    if (!message || isSending) return;
    setInput("");
    const battleRecords = await loadBattleRecords(selectedTeam.id);
    await sendMessage(selectedTeam, message, battleRecords);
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
    <AppShell active="assistant">
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={styles.teamPickerRow}>
          <Dropdown
            label="Discussing"
            options={teams}
            selectedId={selectedTeam.id}
            getId={(team) => team.id}
            getLabel={(team) => team.name}
            onSelect={(id) => setSelectedTeamId(id)}
            searchable={false}
          />
        </View>

        <ScrollView style={styles.messageList} contentContainerStyle={styles.messageListContent}>
          {messages.length === 0 && (
            <Text style={styles.emptyText}>
              Ask about {selectedTeam.name}'s type coverage, speed tiers, legality, or any Pokémon's learnset.
            </Text>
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
              {message.toolCalls && message.toolCalls.length > 0 && (
                <Text style={styles.toolCallsNote}>
                  Used: {message.toolCalls.map((call) => call.name).join(", ")}
                </Text>
              )}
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
              <ActivityIndicator />
            </View>
          )}
        </ScrollView>

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Ask the assistant..."
            placeholderTextColor={colors.textMuted}
            multiline
            editable={!isSending}
          />
          <Pressable
            style={[styles.sendButton, (isSending || !input.trim()) && styles.sendButtonDisabled]}
            onPress={handleSend}
            disabled={isSending || !input.trim()}
          >
            <Text style={styles.sendButtonText}>Send</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg, gap: spacing.md },
  teamPickerRow: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
  messageList: { flex: 1 },
  messageListContent: { padding: spacing.lg, gap: spacing.md },
  emptyText: { fontSize: 14, color: colors.textSecondary, textAlign: "center", lineHeight: 20 },
  bubble: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    maxWidth: "100%",
    marginBottom: spacing.sm,
  },
  bubbleUser: { backgroundColor: colors.primarySoft, alignSelf: "flex-end" },
  bubbleError: { backgroundColor: colors.dangerSoft },
  bubbleText: { fontSize: 14, color: colors.textPrimary, lineHeight: 20 },
  bubbleTextUser: { color: colors.textPrimary },
  toolCallsNote: { fontSize: 11, color: colors.textMuted, marginTop: spacing.xs },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacing.sm,
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 14,
    color: colors.textPrimary,
    maxHeight: 120,
  },
  sendButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  sendButtonDisabled: { backgroundColor: colors.surfaceAlt },
  sendButtonText: { color: colors.onPrimary, fontWeight: "700", fontSize: 14 },
  primaryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  primaryButtonText: { color: colors.onPrimary, fontWeight: "700", fontSize: 14 },
});
