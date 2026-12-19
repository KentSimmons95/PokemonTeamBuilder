import Feather from "@expo/vector-icons/Feather";
import { parseShowdownTeamText, ROLE_TAG_LABELS, type OpponentContext } from "@pokemon-champions/rules-engine";
import { ALL_POKEMON_TYPES, type PokemonType, type StatAllocation, type TeamMember } from "@pokemon-champions/schemas";
import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Button } from "../../../src/components/Button";
import { ExpandableCard } from "../../../src/components/ExpandableCard";
import { ResponsiveScreen } from "../../../src/components/ResponsiveScreen";
import { SegmentedControl } from "../../../src/components/SegmentedControl";
import {
  OpponentRosterBuilder,
  emptyOpponentSlot,
  type OpponentSlot,
} from "../../../src/components/battleStrategy/OpponentRosterBuilder";
import { RecommendationList } from "../../../src/components/battleStrategy/RecommendationList";
import { StrategyIcon } from "../../../src/components/battleStrategy/StrategyIcon";
import { cellBackgroundColor, cellTextColor, TYPE_ABBREVIATION } from "../../../src/constants/effectivenessDisplay";
import { elementalColors, fontFamily, muteWithNavy, radius, spacing } from "../../../src/constants/elementalTheme";
import { TYPE_COLORS } from "../../../src/constants/typeColors";
import { getBattleStrategy, getTeamSynergy } from "../../../src/state/analysis";
import { ABILITIES, ARCHETYPES, FORMS, ITEMS, MOVES, STAT_ALIGNMENTS } from "../../../src/state/lookups";
import { useTeams } from "../../../src/state/teamsContext";

const OPPONENT_ROSTER_SIZE = 6;
const MAX_TYPE_CORE_TYPES = 2;

const ZERO_ALLOCATION: StatAllocation = {
  hp: 0,
  attack: 0,
  defense: 0,
  specialAttack: 0,
  specialDefense: 0,
  speed: 0,
};

type TopTab = "best-leads" | "matchups" | "scout";
type ScoutMode = "roster" | "paste" | "type-core";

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

export default function LeadsScreen() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  const { getTeam } = useTeams();
  const team = getTeam(teamId);

  const [activeTab, setActiveTab] = useState<TopTab>("best-leads");
  const [selectedArchetypeId, setSelectedArchetypeId] = useState<string | null>(null);

  const [scoutMode, setScoutMode] = useState<ScoutMode>("roster");
  const [opponentSlots, setOpponentSlots] = useState<OpponentSlot[]>(() =>
    Array.from({ length: OPPONENT_ROSTER_SIZE }, emptyOpponentSlot),
  );
  const [expandedSlotIndex, setExpandedSlotIndex] = useState<number | null>(null);
  const [pasteText, setPasteText] = useState("");
  const [pastedMembers, setPastedMembers] = useState<TeamMember[] | null>(null);
  const [pasteWarnings, setPasteWarnings] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<PokemonType[]>([]);
  const [scoutContext, setScoutContext] = useState<OpponentContext | null>(null);

  const synergy = useMemo(() => (team ? getTeamSynergy(team) : null), [team]);
  const bestLeads = useMemo(() => (team ? getBattleStrategy(team, { kind: "none" }) : []), [team]);

  const selectedArchetype = ARCHETYPES.find((a) => a.id === selectedArchetypeId) ?? null;
  const matchupRecs = useMemo(() => {
    if (!team || !selectedArchetype) return [];
    return getBattleStrategy(team, { kind: "archetype", archetype: selectedArchetype });
  }, [team, selectedArchetype]);

  const scoutRecs = useMemo(() => (team && scoutContext ? getBattleStrategy(team, scoutContext) : []), [team, scoutContext]);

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

  const handleParsePaste = () => {
    setPastedMembers(null);
    setPasteWarnings([]);
    const trimmed = pasteText.trim();
    if (!trimmed) return;
    const result = parseShowdownTeamText(
      trimmed,
      { forms: FORMS, abilities: ABILITIES, items: ITEMS, moves: MOVES, statAlignments: STAT_ALIGNMENTS },
      OPPONENT_ROSTER_SIZE,
    );
    setPastedMembers(result.members.filter((member) => member.formId !== null));
    setPasteWarnings(result.warnings);
  };

  const handleAnalyzeScout = () => {
    if (scoutMode === "type-core") {
      if (selectedTypes.length === 0) return;
      setScoutContext({ kind: "type-core", types: selectedTypes });
    } else if (scoutMode === "paste") {
      if (!pastedMembers || pastedMembers.length === 0) return;
      setScoutContext({ kind: "specific", members: pastedMembers });
    } else {
      const members: TeamMember[] = opponentSlots
        .filter((slot) => slot.formId !== null)
        .map((slot) => ({
          formId: slot.formId,
          abilityId: slot.abilityId,
          itemId: slot.itemId,
          statAlignmentId: null,
          statAllocation: ZERO_ALLOCATION,
          moveIds: slot.moveIds,
        }));
      if (members.length === 0) return;
      setScoutContext({ kind: "specific", members });
    }
  };

  return (
    <ResponsiveScreen maxWidth={880}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.pageSubtitle}>Suggested leads for your team</Text>

        <SegmentedControl
          options={[
            { id: "best-leads", label: "Best leads" },
            { id: "matchups", label: "Matchups" },
            { id: "scout", label: "Opponent Scout" },
          ]}
          selectedId={activeTab}
          onSelect={setActiveTab}
        />

        {activeTab === "best-leads" && (
          <View style={styles.tabBody}>
            <RecommendationList
              recommendations={bestLeads}
              team={team}
              emptyText="Fill in at least 2 roster slots (form + moves) to get lead suggestions."
            />
            {synergy && (
              <ExpandableCard header={<Text style={styles.expandableHeader}>Team weaknesses &amp; role coverage</Text>}>
                <Text style={styles.subsectionTitle}>Redundant weaknesses</Text>
                {synergy.redundantWeaknesses.length === 0 ? (
                  <Text style={styles.helper}>No attacking type is shared as a 4x/2x weakness by 2+ roster members.</Text>
                ) : (
                  synergy.redundantWeaknesses.map((entry, index) => (
                    <View key={index} style={styles.weaknessRow}>
                      <Text
                        style={[
                          styles.weaknessBadge,
                          { backgroundColor: cellBackgroundColor(entry.multiplier), color: cellTextColor(entry.multiplier) },
                        ]}
                      >
                        {entry.multiplier}× {TYPE_ABBREVIATION[entry.attackingType]}
                      </Text>
                      <Text style={styles.weaknessDetail}>{entry.affectedMemberIndexes.length} members share this weakness</Text>
                    </View>
                  ))
                )}
                <Text style={[styles.subsectionTitle, styles.roleCoverageSpacing]}>Role coverage</Text>
                {synergy.roleCoverage.map((entry) => (
                  <View key={entry.tag} style={styles.roleRow}>
                    <Text style={[styles.rolePresence, entry.present ? styles.rolePresent : styles.roleAbsent]}>
                      {entry.present ? "✓" : "—"}
                    </Text>
                    <Text style={styles.roleLabel}>{ROLE_TAG_LABELS[entry.tag]}</Text>
                  </View>
                ))}
              </ExpandableCard>
            )}
          </View>
        )}

        {activeTab === "matchups" && (
          <View style={styles.tabBody}>
            {!selectedArchetype ? (
              <View style={styles.archetypeList}>
                {ARCHETYPES.map((archetype) => (
                  <Pressable
                    key={archetype.id}
                    style={styles.archetypeRow}
                    onPress={() => setSelectedArchetypeId(archetype.id)}
                    accessibilityRole="button"
                  >
                    <View style={styles.archetypeIcon}>
                      <StrategyIcon archetypeId={archetype.id} color={elementalColors.primary} />
                    </View>
                    <View style={styles.archetypeTextCol}>
                      <Text style={styles.archetypeTitle}>{archetype.name}</Text>
                      <Text style={styles.archetypeSubtitle}>{archetype.shortDescription}</Text>
                    </View>
                    <Feather name="chevron-right" size={18} color={elementalColors.textMuted} />
                  </Pressable>
                ))}
                <Pressable
                  style={styles.shortcutRow}
                  onPress={() => setActiveTab("scout")}
                  accessibilityRole="button"
                >
                  <Feather name="clipboard" size={16} color={elementalColors.primary} />
                  <Text style={styles.shortcutText}>Analyse a specific opponent team</Text>
                  <Feather name="chevron-right" size={18} color={elementalColors.textMuted} />
                </Pressable>
              </View>
            ) : (
              <View style={styles.tabBody}>
                <Pressable
                  style={styles.backRow}
                  onPress={() => setSelectedArchetypeId(null)}
                  accessibilityRole="button"
                >
                  <Feather name="chevron-left" size={16} color={elementalColors.primary} />
                  <Text style={styles.backRowText}>All archetypes</Text>
                </Pressable>
                <View style={styles.archetypeHeaderRow}>
                  <StrategyIcon archetypeId={selectedArchetype.id} size={20} color={elementalColors.primary} />
                  <Text style={styles.archetypeHeading}>{selectedArchetype.name}</Text>
                </View>
                <RecommendationList
                  recommendations={matchupRecs}
                  team={team}
                  emptyText="Fill in at least 2 roster slots (form + moves) to get a plan against this archetype."
                />
                <ExpandableCard header={<Text style={styles.expandableHeader}>About this archetype</Text>}>
                  <Text style={styles.subsectionTitle}>Common roles</Text>
                  {selectedArchetype.commonRoles.map((line, i) => (
                    <Text key={i} style={styles.helper}>
                      • {line}
                    </Text>
                  ))}
                  <Text style={[styles.subsectionTitle, styles.roleCoverageSpacing]}>Typical objectives</Text>
                  {selectedArchetype.typicalObjectives.map((line, i) => (
                    <Text key={i} style={styles.helper}>
                      • {line}
                    </Text>
                  ))}
                  <Text style={[styles.subsectionTitle, styles.roleCoverageSpacing]}>Potential weaknesses</Text>
                  {selectedArchetype.potentialWeaknesses.map((line, i) => (
                    <Text key={i} style={styles.helper}>
                      • {line}
                    </Text>
                  ))}
                  <Text style={[styles.subsectionTitle, styles.roleCoverageSpacing]}>Representative builds</Text>
                  {selectedArchetype.representatives.map((rep, i) => (
                    <Text key={i} style={styles.helper}>
                      • {rep.role} ({rep.source === "verified-usage" ? "verified usage" : "curated"}): {rep.sourceDetail}
                    </Text>
                  ))}
                </ExpandableCard>
              </View>
            )}
          </View>
        )}

        {activeTab === "scout" && (
          <View style={styles.tabBody}>
            <SegmentedControl
              variant="subtle"
              options={[
                { id: "roster", label: "Pick Pokémon" },
                { id: "paste", label: "Paste team" },
                { id: "type-core", label: "Type core" },
              ]}
              selectedId={scoutMode}
              onSelect={setScoutMode}
            />

            {scoutMode === "roster" && (
              <OpponentRosterBuilder
                slots={opponentSlots}
                expandedIndex={expandedSlotIndex}
                onToggleExpanded={(index) => setExpandedSlotIndex((current) => (current === index ? null : index))}
                onChangeSlot={(index, next) =>
                  setOpponentSlots((current) => current.map((slot, i) => (i === index ? next : slot)))
                }
              />
            )}

            {scoutMode === "paste" && (
              <>
                <Text style={styles.helper}>
                  Paste a Showdown-format team for the opponent - a full export, or just what you've seen so far.
                </Text>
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
                <Button label="Parse opponent" onPress={handleParsePaste} variant="secondary" />
                {pastedMembers && (
                  <View style={styles.previewCard}>
                    <Text style={styles.previewTitle}>
                      {pastedMembers.length === 0 ? "No Pokémon resolved from this text" : `${pastedMembers.length} opponent Pokémon resolved`}
                    </Text>
                    {pastedMembers.map((member, index) => (
                      <Text key={index} style={styles.previewRow}>
                        {(member.formId && FORMS.find((f) => f.id === member.formId)?.name) || "Unresolved"}
                      </Text>
                    ))}
                    {pasteWarnings.map((warning, index) => (
                      <Text key={index} style={styles.warningText}>
                        ⚠ {warning}
                      </Text>
                    ))}
                  </View>
                )}
              </>
            )}

            {scoutMode === "type-core" && (
              <>
                <Text style={styles.helper}>
                  Pick up to {MAX_TYPE_CORE_TYPES} types representing the opponent (e.g. Water/Ground) - a simplified,
                  lower-confidence input when you don't know a specific roster.
                </Text>
                <View style={styles.typeGrid}>
                  {ALL_POKEMON_TYPES.map((type) => (
                    <TypeChip key={type} type={type} selected={selectedTypes.includes(type)} onPress={() => toggleType(type)} />
                  ))}
                </View>
              </>
            )}

            <Button label="Analyze matchup" onPress={handleAnalyzeScout} />

            <RecommendationList
              recommendations={scoutRecs}
              team={team}
              emptyText="Set up an opponent above, then tap Analyze matchup."
            />
          </View>
        )}

        <Text style={styles.caveat}>
          Heuristic compatibility scores for ranking lead pairs against each other - not predicted win rates. Built
          from your saved builds' real moves/abilities/items/stats; nothing not on a build is ever assumed.
        </Text>
      </ScrollView>
    </ResponsiveScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: elementalColors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  empty: { textAlign: "center", color: elementalColors.textMuted, marginTop: 40 },
  pageSubtitle: { fontSize: 13, color: elementalColors.textMuted, marginBottom: spacing.xs },
  tabBody: { gap: spacing.sm },
  helper: { fontSize: 13, color: elementalColors.textMuted, lineHeight: 18 },
  expandableHeader: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  subsectionTitle: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  roleCoverageSpacing: { marginTop: spacing.sm },
  weaknessRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
  weaknessBadge: {
    fontSize: 12,
    fontWeight: "700",
    fontFamily: fontFamily.bold,
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 6,
    minWidth: 64,
    textAlign: "center",
  },
  weaknessDetail: { fontSize: 12, color: elementalColors.textMuted },
  roleRow: { flexDirection: "row", alignItems: "flex-start", gap: 8, marginTop: 4 },
  rolePresence: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, width: 16 },
  rolePresent: { color: elementalColors.success },
  roleAbsent: { color: elementalColors.textFaint },
  roleLabel: { fontSize: 12, color: elementalColors.textMuted, flex: 1 },
  archetypeList: { gap: spacing.sm },
  archetypeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: elementalColors.raisedSurface,
    borderRadius: radius.md,
    padding: spacing.sm,
  },
  archetypeIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: elementalColors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  archetypeTextCol: { flex: 1, minWidth: 0 },
  archetypeTitle: { fontSize: 14, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  archetypeSubtitle: { fontSize: 12, color: elementalColors.textMuted },
  shortcutRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: elementalColors.border,
    marginTop: spacing.xs,
  },
  shortcutText: { flex: 1, fontSize: 13, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.primary },
  backRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  backRowText: { fontSize: 13, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.primary },
  archetypeHeaderRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  archetypeHeading: { fontSize: 17, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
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
  caveat: { fontSize: 11, color: elementalColors.textFaint, marginTop: spacing.sm, marginBottom: 20 },
});
