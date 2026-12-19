import { parseShowdownTeamText, ROLE_TAG_LABELS, type LeadCandidate, type RedundantWeakness, type RoleCoverageEntry } from "@pokemon-champions/rules-engine";
import { ALL_POKEMON_TYPES, type PokemonType, type TeamMember } from "@pokemon-champions/schemas";
import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Button } from "../../../src/components/Button";
import { ResponsiveScreen } from "../../../src/components/ResponsiveScreen";
import { muteWithNavy, elementalColors, fontFamily, radius, spacing } from "../../../src/constants/elementalTheme";
import { TYPE_ABBREVIATION, cellBackgroundColor, cellTextColor, offenseCellBackgroundColor, offenseCellTextColor } from "../../../src/constants/effectivenessDisplay";
import { TYPE_COLORS } from "../../../src/constants/typeColors";
import { getLeadSuggestions, getTeamSynergy } from "../../../src/state/analysis";
import { ABILITIES, FORMS, FORMS_BY_ID, ITEMS, MOVES, STAT_ALIGNMENTS } from "../../../src/state/lookups";
import { useTeams } from "../../../src/state/teamsContext";

const OPPONENT_ROSTER_SIZE = 6;
const MAX_TYPE_CORE_TYPES = 2;

function formName(formId: string | null): string {
  return (formId && FORMS_BY_ID[formId]?.name) || "Empty slot";
}

function TypeChip({ type, selected, onPress }: { type: PokemonType; selected: boolean; onPress: () => void }) {
  const tint = TYPE_COLORS[type];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={type}
      style={[
        styles.typeChip,
        {
          backgroundColor: selected ? tint : muteWithNavy(tint, 0.3),
          borderColor: selected ? tint : muteWithNavy(tint, 0.55),
        },
      ]}
    >
      <Text style={[styles.typeChipText, selected && styles.typeChipTextSelected]}>{TYPE_ABBREVIATION[type]}</Text>
    </Pressable>
  );
}

function LeadCandidateCard({ candidate }: { candidate: LeadCandidate }) {
  return (
    <View style={styles.candidateCard}>
      <View style={styles.candidateHeaderRow}>
        <Text style={styles.candidateTitle}>
          {formName(candidate.formIds[0])} + {formName(candidate.formIds[1])}
        </Text>
      </View>
      <View style={styles.scoreRow}>
        <Text style={[styles.scoreBadge, { backgroundColor: cellBackgroundColor(candidate.incomingScore), color: cellTextColor(candidate.incomingScore) }]}>
          Incoming {candidate.incomingScore.toFixed(1)}×
        </Text>
        <Text style={[styles.scoreBadge, { backgroundColor: offenseCellBackgroundColor(candidate.outgoingScore), color: offenseCellTextColor(candidate.outgoingScore) }]}>
          Outgoing {candidate.outgoingScore.toFixed(1)}×
        </Text>
      </View>
      {candidate.reasoning.map((line, index) => (
        <Text key={index} style={styles.reasoningLine}>
          • {line}
        </Text>
      ))}
      {candidate.backline.formIds.length > 0 && (
        <Text style={styles.backlineLine}>Backline: {candidate.backline.formIds.map((id) => formName(id)).join(", ")}</Text>
      )}
    </View>
  );
}

function RedundantWeaknessRow({ entry }: { entry: RedundantWeakness }) {
  return (
    <View style={styles.weaknessRow}>
      <Text style={[styles.weaknessBadge, { backgroundColor: cellBackgroundColor(entry.multiplier), color: cellTextColor(entry.multiplier) }]}>
        {entry.multiplier}× {TYPE_ABBREVIATION[entry.attackingType]}
      </Text>
      <Text style={styles.weaknessDetail}>{entry.affectedMemberIndexes.length} members share this weakness</Text>
    </View>
  );
}

function RoleCoverageRow({ entry }: { entry: RoleCoverageEntry }) {
  return (
    <View style={styles.roleRow}>
      <Text style={[styles.rolePresence, entry.present ? styles.rolePresent : styles.roleAbsent]}>{entry.present ? "✓" : "—"}</Text>
      <Text style={styles.roleLabel}>{ROLE_TAG_LABELS[entry.tag]}</Text>
    </View>
  );
}

export default function LeadsScreen() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  const { getTeam } = useTeams();
  const team = getTeam(teamId);

  const [mode, setMode] = useState<"type-core" | "paste">("type-core");
  const [selectedTypes, setSelectedTypes] = useState<PokemonType[]>([]);
  const [pasteText, setPasteText] = useState("");
  const [opponentMembers, setOpponentMembers] = useState<TeamMember[] | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [leads, setLeads] = useState<LeadCandidate[] | null>(null);

  const synergy = useMemo(() => (team ? getTeamSynergy(team) : null), [team]);

  if (!team) {
    return (
      <ResponsiveScreen maxWidth={880}>
        <View style={styles.container}>
          <Text style={styles.empty}>Team not found. It may have been deleted.</Text>
        </View>
      </ResponsiveScreen>
    );
  }

  const toggleType = (type: PokemonType) => {
    setSelectedTypes((current) => {
      if (current.includes(type)) return current.filter((t) => t !== type);
      if (current.length >= MAX_TYPE_CORE_TYPES) return current;
      return [...current, type];
    });
  };

  const handleParseOpponent = () => {
    setOpponentMembers(null);
    setWarnings([]);
    const trimmed = pasteText.trim();
    if (!trimmed) return;
    const result = parseShowdownTeamText(
      trimmed,
      { forms: FORMS, abilities: ABILITIES, items: ITEMS, moves: MOVES, statAlignments: STAT_ALIGNMENTS },
      OPPONENT_ROSTER_SIZE,
    );
    setOpponentMembers(result.members.filter((member) => member.formId !== null));
    setWarnings(result.warnings);
  };

  const handleSuggestLeads = () => {
    if (mode === "type-core") {
      if (selectedTypes.length === 0) return;
      setLeads(getLeadSuggestions(team, { kind: "type-core", types: selectedTypes }));
    } else {
      if (!opponentMembers || opponentMembers.length === 0) return;
      setLeads(getLeadSuggestions(team, { kind: "team", members: opponentMembers }));
    }
  };

  return (
    <ResponsiveScreen maxWidth={880}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>Lead suggestions</Text>
        <View style={styles.modeToggleRow}>
          <Button label="Type core" onPress={() => setMode("type-core")} variant={mode === "type-core" ? "primary" : "secondary"} />
          <Button label="Paste team" onPress={() => setMode("paste")} variant={mode === "paste" ? "primary" : "secondary"} />
        </View>

        {mode === "type-core" ? (
          <>
            <Text style={styles.helper}>Pick up to {MAX_TYPE_CORE_TYPES} types representing the opponent archetype (e.g. Water/Ground).</Text>
            <View style={styles.typeGrid}>
              {ALL_POKEMON_TYPES.map((type) => (
                <TypeChip key={type} type={type} selected={selectedTypes.includes(type)} onPress={() => toggleType(type)} />
              ))}
            </View>
          </>
        ) : (
          <>
            <Text style={styles.helper}>Paste a Showdown-format team for the opponent - a full export, or just what you've seen so far.</Text>
            <TextInput
              style={styles.textArea}
              value={pasteText}
              onChangeText={setPasteText}
              placeholder={"Garchomp @ Choice Band\nAbility: Rough Skin\n- Earthquake\n- Dragon Claw"}
              placeholderTextColor={elementalColors.textFaint}
              multiline
              autoCorrect={false}
              autoCapitalize="none"
              textAlignVertical="top"
            />
            <Button label="Parse opponent" onPress={handleParseOpponent} variant="secondary" />
            {opponentMembers && (
              <View style={styles.previewCard}>
                <Text style={styles.previewTitle}>
                  {opponentMembers.length === 0 ? "No Pokémon resolved from this text" : `${opponentMembers.length} opponent Pokémon resolved`}
                </Text>
                {opponentMembers.map((member, index) => (
                  <Text key={index} style={styles.previewRow}>
                    {formName(member.formId)}
                  </Text>
                ))}
                {warnings.map((warning, index) => (
                  <Text key={index} style={styles.warningText}>
                    ⚠ {warning}
                  </Text>
                ))}
              </View>
            )}
          </>
        )}

        <Button label="Suggest leads" onPress={handleSuggestLeads} />

        {leads && (
          <View style={styles.candidateList}>
            {leads.length === 0 ? (
              <Text style={styles.empty}>Not enough resolved roster slots to suggest a lead pair.</Text>
            ) : (
              leads.map((candidate, index) => <LeadCandidateCard key={index} candidate={candidate} />)
            )}
          </View>
        )}

        <Text style={styles.sectionTitle}>Team synergy</Text>
        <Text style={styles.subsectionTitle}>Redundant weaknesses</Text>
        {synergy && synergy.redundantWeaknesses.length === 0 ? (
          <Text style={styles.helper}>No attacking type is shared as a 4x/2x weakness by 2+ roster members.</Text>
        ) : (
          synergy?.redundantWeaknesses.map((entry, index) => <RedundantWeaknessRow key={index} entry={entry} />)
        )}

        <Text style={styles.subsectionTitle}>Role coverage</Text>
        {synergy?.roleCoverage.map((entry) => (
          <RoleCoverageRow key={entry.tag} entry={entry} />
        ))}

        <Text style={styles.caveat}>
          Lead ranking uses type-matchup multipliers only (no speed tiers, items, or stat spreads). Role-aware notes (speed
          control, redirection, setup, Intimidate, etc.) come from a small curated move/ability list, not a simulated
          mechanic - most abilities' real battle effects still aren't modeled.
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
  sectionTitle: { fontSize: 18, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text, marginTop: spacing.sm },
  subsectionTitle: { fontSize: 14, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text, marginTop: spacing.xs },
  modeToggleRow: { flexDirection: "row", gap: spacing.sm },
  typeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  typeChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.sm, borderWidth: 1 },
  typeChipText: { fontSize: 12, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  typeChipTextSelected: { color: elementalColors.background },
  textArea: {
    minHeight: 120,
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
  warningText: { fontSize: 12, color: elementalColors.warning },
  candidateList: { gap: spacing.sm },
  candidateCard: {
    backgroundColor: elementalColors.raisedSurface,
    borderRadius: radius.md,
    padding: spacing.sm,
    gap: 6,
  },
  candidateHeaderRow: { flexDirection: "row", justifyContent: "space-between" },
  candidateTitle: { fontSize: 14, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  scoreRow: { flexDirection: "row", gap: 8 },
  scoreBadge: { fontSize: 11, fontWeight: "700", fontFamily: fontFamily.bold, borderRadius: 6, paddingVertical: 2, paddingHorizontal: 6 },
  reasoningLine: { fontSize: 12, color: elementalColors.textMuted },
  backlineLine: { fontSize: 12, color: elementalColors.textFaint, marginTop: 4 },
  weaknessRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  weaknessBadge: { fontSize: 12, fontWeight: "700", fontFamily: fontFamily.bold, borderRadius: 6, paddingVertical: 2, paddingHorizontal: 6, minWidth: 64, textAlign: "center" },
  weaknessDetail: { fontSize: 12, color: elementalColors.textMuted },
  roleRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  rolePresence: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, width: 16 },
  rolePresent: { color: elementalColors.success },
  roleAbsent: { color: elementalColors.textFaint },
  roleLabel: { fontSize: 12, color: elementalColors.textMuted, flex: 1 },
  caveat: { fontSize: 11, color: elementalColors.textFaint, marginTop: spacing.sm, marginBottom: 20 },
});
