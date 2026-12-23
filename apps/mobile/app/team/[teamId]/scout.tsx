import { parseShowdownTeamText, type MatchupMemberEntry } from "@pokemon-champions/rules-engine";
import type { TeamMember } from "@pokemon-champions/schemas";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Button } from "../../../src/components/Button";
import { ResponsiveScreen } from "../../../src/components/ResponsiveScreen";
import { elementalColors, fontFamily, radius, spacing } from "../../../src/constants/elementalTheme";
import { cellBackgroundColor, cellTextColor, offenseCellBackgroundColor, offenseCellTextColor } from "../../../src/constants/effectivenessDisplay";
import { useBottomSafePadding } from "../../../src/hooks/useBottomSafePadding";
import { getTeamMatchup } from "../../../src/state/analysis";
import { ABILITIES, FORMS, FORMS_BY_ID, ITEMS, MOVES, MOVES_BY_ID, STAT_ALIGNMENTS } from "../../../src/state/lookups";
import { useTeams } from "../../../src/state/teamsContext";

// How many of the opposing/your moves to surface per Pokémon - threats and
// coverage are both sorted worst/best-first, so this is "what actually
// matters," not an arbitrary truncation. A roster has at most 6 members x 4
// moves = 24 evaluated multipliers per entry; showing all of them would
// bury the real signal (your scariest incoming hit, your best answer).
const MAX_SHOWN_PER_MEMBER = 3;

const OPPONENT_ROSTER_SIZE = 6;

function formName(formId: string | null): string {
  return (formId && FORMS_BY_ID[formId]?.name) || "Empty slot";
}

function MatchupCard({
  title,
  entries,
  otherSideFormId,
  colorBackground,
  colorText,
}: {
  title: string;
  entries: MatchupMemberEntry[];
  otherSideFormId: (attackerMemberIndex: number) => string | null;
  colorBackground: (multiplier: number) => string;
  colorText: (multiplier: number) => string;
}) {
  const resolved = entries.filter((entry) => entry.formId !== null);
  if (resolved.length === 0) return null;

  return (
    <View>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.matchupList}>
        {resolved.map((entry) => (
          <View key={entry.memberIndex} style={styles.matchupCard}>
            <Text style={styles.matchupCardTitle}>{formName(entry.formId)}</Text>
            {entry.threats.length === 0 ? (
              <Text style={styles.matchupEmpty}>No damaging moves evaluated.</Text>
            ) : (
              entry.threats.slice(0, MAX_SHOWN_PER_MEMBER).map((threat, index) => (
                <View key={index} style={styles.threatRow}>
                  <Text
                    style={[
                      styles.threatMultiplier,
                      { backgroundColor: colorBackground(threat.multiplier), color: colorText(threat.multiplier) },
                    ]}
                  >
                    {threat.multiplier}×
                  </Text>
                  <Text style={styles.threatDetail} numberOfLines={1}>
                    {MOVES_BY_ID[threat.moveId]?.name ?? threat.moveId} ({formName(otherSideFormId(threat.attackerMemberIndex))})
                  </Text>
                </View>
              ))
            )}
          </View>
        ))}
      </View>
    </View>
  );
}

export default function ScoutScreen() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  const { getTeam } = useTeams();
  const bottomSafePadding = useBottomSafePadding();
  const team = getTeam(teamId);

  const [text, setText] = useState("");
  const [opponentMembers, setOpponentMembers] = useState<TeamMember[] | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);

  if (!team) {
    return (
      <ResponsiveScreen maxWidth={880}>
        <View style={styles.container}>
          <Text style={styles.empty}>Team not found. It may have been deleted.</Text>
        </View>
      </ResponsiveScreen>
    );
  }

  const handleAnalyze = () => {
    setOpponentMembers(null);
    setWarnings([]);
    const trimmedText = text.trim();
    if (!trimmedText) return;

    const result = parseShowdownTeamText(
      trimmedText,
      { forms: FORMS, abilities: ABILITIES, items: ITEMS, moves: MOVES, statAlignments: STAT_ALIGNMENTS },
      OPPONENT_ROSTER_SIZE,
    );
    // Scouting an opponent isn't bound to this app's 6-roster rule the way
    // importing a team is - a partial paste (3 revealed Pokémon mid-battle)
    // is a normal input here, so trailing unresolved/blank padding is
    // dropped rather than kept as empty slots.
    setOpponentMembers(result.members.filter((member) => member.formId !== null));
    setWarnings(result.warnings);
  };

  const matchup = opponentMembers && opponentMembers.length > 0 ? getTeamMatchup(team.members, opponentMembers) : null;

  return (
    <ResponsiveScreen maxWidth={880}>
      <ScrollView style={styles.container} contentContainerStyle={[styles.content, { paddingBottom: bottomSafePadding }]}>
        <Text style={styles.helper}>
          Paste a Pokémon Showdown-format team for the opponent you're scouting (a full export, or just whatever
          Pokémon/moves you've actually seen so far). This isn't saved - it's analyzed once against {team.name}, right
          here.
        </Text>
        <TextInput
          style={styles.textArea}
          value={text}
          onChangeText={setText}
          placeholder={"Garchomp @ Choice Band\nAbility: Rough Skin\n- Earthquake\n- Dragon Claw"}
          placeholderTextColor={elementalColors.textFaint}
          multiline
          autoCorrect={false}
          autoCapitalize="none"
          textAlignVertical="top"
        />
        <Button label="Analyze matchup" onPress={handleAnalyze} variant="secondary" />

        {opponentMembers && (
          <View style={styles.previewCard}>
            <Text style={styles.previewTitle}>
              {opponentMembers.length === 0
                ? "No Pokémon resolved from this text"
                : `${opponentMembers.length} opponent Pokémon resolved`}
            </Text>
            {opponentMembers.map((member, index) => (
              <Text key={index} style={styles.previewRow}>
                {formName(member.formId)}
              </Text>
            ))}
            {warnings.length > 0 && (
              <View style={styles.warningBlock}>
                {warnings.map((warning, index) => (
                  <Text key={index} style={styles.warningText}>
                    ⚠ {warning}
                  </Text>
                ))}
              </View>
            )}
          </View>
        )}

        {matchup && (
          <>
            <MatchupCard
              title="Incoming threats (their moves vs. your team)"
              entries={matchup.incomingThreats}
              otherSideFormId={(index) => opponentMembers?.[index]?.formId ?? null}
              colorBackground={cellBackgroundColor}
              colorText={cellTextColor}
            />
            <MatchupCard
              title="Your coverage (your moves vs. their team)"
              entries={matchup.outgoingCoverage}
              otherSideFormId={(index) => team.members[index]?.formId ?? null}
              colorBackground={offenseCellBackgroundColor}
              colorText={offenseCellTextColor}
            />
          </>
        )}

        <Text style={styles.caveat}>
          Same type-chart/ability-effects model as the Analysis screen (no held-item modifiers, abilities applied
          where modeled) - no stat spreads or real damage numbers, just type-effectiveness multipliers per move.
        </Text>
      </ScrollView>
    </ResponsiveScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: elementalColors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  empty: { textAlign: "center", color: elementalColors.textMuted, marginTop: 40 },
  helper: { fontSize: 13, color: elementalColors.textMuted, lineHeight: 18 },
  textArea: {
    minHeight: 140,
    borderWidth: 1,
    borderColor: elementalColors.border,
    borderRadius: radius.md,
    backgroundColor: elementalColors.surface,
    color: elementalColors.text,
    padding: spacing.sm,
    fontSize: 13,
    fontFamily: "monospace",
  },
  previewCard: {
    backgroundColor: elementalColors.raisedSurface,
    borderWidth: 1,
    borderColor: elementalColors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  previewTitle: { fontSize: 14, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text, marginBottom: spacing.xs },
  previewRow: { fontSize: 13, color: elementalColors.text },
  warningBlock: { marginTop: spacing.sm, gap: 4 },
  warningText: { fontSize: 12, color: elementalColors.warning },
  sectionTitle: { fontSize: 15, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text, marginTop: spacing.sm },
  matchupList: { gap: spacing.sm, marginTop: spacing.xs },
  matchupCard: {
    backgroundColor: elementalColors.raisedSurface,
    borderRadius: radius.md,
    padding: spacing.sm,
    gap: 6,
  },
  matchupCardTitle: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  matchupEmpty: { fontSize: 12, color: elementalColors.textFaint },
  threatRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  threatMultiplier: { width: 36, fontSize: 12, fontWeight: "700", fontFamily: fontFamily.bold, textAlign: "center", borderRadius: 6, paddingVertical: 2 },
  threatDetail: { flex: 1, fontSize: 12, color: elementalColors.textMuted },
  caveat: { fontSize: 11, color: elementalColors.textFaint, marginTop: spacing.sm, marginBottom: 20 },
});
