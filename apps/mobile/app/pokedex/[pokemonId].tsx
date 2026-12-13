import { useLocalSearchParams, useRouter } from "expo-router";
import { getEffectiveness } from "@pokemon-champions/rules-engine";
import { ALL_POKEMON_TYPES, type MoveCategory, type PokemonType, type StatKey } from "@pokemon-champions/schemas";
import { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View, type NativeSyntheticEvent, type NativeScrollEvent } from "react-native";
import { AbilityInfoButton } from "../../src/components/AbilityInfoButton";
import { CategoryBadge } from "../../src/components/CategoryBadge";
import { ChipRow } from "../../src/components/ChipRow";
import { CommonBuildsCard } from "../../src/components/CommonBuildsCard";
import { Dropdown } from "../../src/components/Dropdown";
import { ResponsiveScreen } from "../../src/components/ResponsiveScreen";
import { SearchField } from "../../src/components/SearchField";
import { SegmentedControl } from "../../src/components/SegmentedControl";
import { TypeBadgeRow } from "../../src/components/TypeBadge";
import { elementalColors, fontFamily, radius, spacing } from "../../src/constants/elementalTheme";
import { MEGA_FORM_ARTWORK_SPRITES, POKEMON_ARTWORK_SPRITES } from "../../src/constants/sprites";
import { effectivenessColors } from "../../src/constants/theme";
import { TYPE_COLORS } from "../../src/constants/typeColors";
import { TYPE_ICON_SPRITES } from "../../src/constants/typeIcons";
import { showAlert } from "../../src/state/confirm";
import {
  ABILITIES_BY_ID,
  FORMS_BY_ID,
  FORMS_BY_POKEMON_ID,
  LEARNSETS_BY_FORM_ID,
  MOVES_BY_ID,
  POKEMON_BY_ID,
  TYPE_CHART,
} from "../../src/state/lookups";
import { useTeams } from "../../src/state/teamsContext";

const STAT_FIELDS: Array<{ key: StatKey; label: string }> = [
  { key: "hp", label: "HP" },
  { key: "attack", label: "Attack" },
  { key: "defense", label: "Defense" },
  { key: "specialAttack", label: "Sp. Atk" },
  { key: "specialDefense", label: "Sp. Def" },
  { key: "speed", label: "Speed" },
];

// Loose visual ceiling for the stat bars (Blissey's 255 HP is the real-game
// max) - not a game rule, just keeps every bar on-screen proportionally.
const STAT_BAR_MAX = 200;

// Once the ScrollView has moved past roughly the identity card's height,
// show a condensed name+types bar pinned above the content (brief: "a
// small identity summary on scrolled sections").
const STICKY_IDENTITY_THRESHOLD = 260;

const CATEGORY_OPTIONS: Array<{ id: MoveCategory; label: string }> = [
  { id: "physical", label: "Physical" },
  { id: "special", label: "Special" },
  { id: "status", label: "Status" },
];

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

const TYPE_ABBREVIATION: Record<PokemonType, string> = Object.fromEntries(
  ALL_POKEMON_TYPES.map((t) => [t, capitalize(t)]),
) as Record<PokemonType, string>;

export default function PokedexDetailScreen() {
  const { pokemonId } = useLocalSearchParams<{ pokemonId: string }>();
  const router = useRouter();
  const { teams, updateMember } = useTeams();
  const pokemon = POKEMON_BY_ID[pokemonId];
  const forms = FORMS_BY_POKEMON_ID[pokemonId] ?? [];
  const [selectedFormId, setSelectedFormId] = useState<string | undefined>(forms[0]?.id);
  const form = FORMS_BY_ID[selectedFormId ?? ""] ?? forms[0];

  const [activeTab, setActiveTab] = useState<"overview" | "abilities" | "learnset">("overview");
  const [showStickyIdentity, setShowStickyIdentity] = useState(false);
  const [moveSearch, setMoveSearch] = useState("");
  const [moveTypeFilter, setMoveTypeFilter] = useState<PokemonType | null>(null);
  const [moveCategoryFilter, setMoveCategoryFilter] = useState<MoveCategory | null>(null);

  if (!pokemon || !form) {
    return (
      <ResponsiveScreen maxWidth={740}>
        <View style={styles.container}>
          <Text style={styles.empty}>Pokémon not found.</Text>
        </View>
      </ResponsiveScreen>
    );
  }

  const handleAddToTeam = (teamId: string | null) => {
    if (!teamId) return;
    const team = teams.find((t) => t.id === teamId);
    if (!team) return;
    const blankIndex = team.members.findIndex((member) => !member.formId);
    if (blankIndex === -1) {
      showAlert("Team is full", `"${team.name}" has no empty roster slot. Remove a Pokémon first.`);
      return;
    }
    const learnset = LEARNSETS_BY_FORM_ID[form.id];
    updateMember(team.id, blankIndex, (prev) => ({
      ...prev,
      formId: form.id,
      abilityId: form.abilityIds[0] ?? null,
      statAlignmentId: prev.statAlignmentId ?? "hardy",
      moveIds: learnset ? [learnset.moveIds[0]] : prev.moveIds,
    }));
    router.push(`/team/${team.id}/member/${blankIndex}`);
  };

  const artwork = MEGA_FORM_ARTWORK_SPRITES[form.id] ?? POKEMON_ARTWORK_SPRITES[pokemon.id];
  const artworkIsFallback = form.isMega && !MEGA_FORM_ARTWORK_SPRITES[form.id];

  const learnset = LEARNSETS_BY_FORM_ID[form.id];
  const learnableMoves = (learnset?.moveIds ?? []).map((id) => MOVES_BY_ID[id]).filter((m) => !!m);
  const filteredMoves = learnableMoves.filter(
    (move) =>
      (!moveSearch || move.name.toLowerCase().includes(moveSearch.toLowerCase())) &&
      (!moveTypeFilter || move.type === moveTypeFilter) &&
      (!moveCategoryFilter || move.category === moveCategoryFilter),
  );
  const movesByType = new Map<string, typeof learnableMoves>();
  for (const move of filteredMoves) {
    const key = capitalize(move.type);
    const list = movesByType.get(key);
    if (list) list.push(move);
    else movesByType.set(key, [move]);
  }

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setShowStickyIdentity(event.nativeEvent.contentOffset.y > STICKY_IDENTITY_THRESHOLD);
  };

  return (
    <ResponsiveScreen maxWidth={740}>
    <View style={styles.container}>
    <ScrollView contentContainerStyle={styles.content} onScroll={handleScroll} scrollEventThrottle={32}>
      <View style={styles.header}>
        {artwork && <Image source={artwork} style={styles.artwork} resizeMode="contain" />}
        <Text style={styles.dexNumber}>#{String(pokemon.dexNumber).padStart(3, "0")}</Text>
        <Text style={styles.name}>{form.name}</Text>
        <TypeBadgeRow types={form.types} />
        {artworkIsFallback && (
          <Text style={styles.note}>No distinct art found for this Mega form - showing the base Pokémon artwork instead.</Text>
        )}
      </View>

      <View style={styles.actionRow}>
        <View style={styles.actionDropdown}>
          <Dropdown
            label="Add to Team"
            options={teams}
            selectedId={null}
            getId={(t) => t.id}
            getLabel={(t) => t.name}
            placeholder="Choose a team…"
            searchable={false}
            onSelect={handleAddToTeam}
          />
        </View>
        <View style={styles.actionButtonColumn}>
          {/* Matches Dropdown's own label line height so its trigger box and
              this button's top edge align, instead of the button floating
              up next to "Add to Team" while the dropdown box sits lower. */}
          <Text style={styles.actionButtonSpacer} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {" "}
          </Text>
          <Pressable
            style={styles.calculatorButton}
            onPress={() => router.push({ pathname: "/calculator", params: { presetPokemonId: pokemon.id } })}
            accessibilityRole="button"
            accessibilityLabel="Open Calculator"
          >
            <Text style={styles.calculatorButtonText}>Open Calculator</Text>
          </Pressable>
        </View>
      </View>

      {forms.length > 1 && (
        <ChipRow
          label="Form"
          options={forms}
          selectedId={form.id}
          getId={(f) => f.id}
          getLabel={(f) => f.name}
          onSelect={(id) => id && setSelectedFormId(id)}
          note="Base and Mega forms can have different stats/types/abilities."
          wrap
        />
      )}

      <SegmentedControl
        options={[
          { id: "overview", label: "Overview" },
          { id: "abilities", label: "Abilities" },
          { id: "learnset", label: "Learnset" },
        ]}
        selectedId={activeTab}
        onSelect={setActiveTab}
      />

      {activeTab === "overview" && (
        <>
          <Text style={styles.sectionTitle}>Base stats</Text>
          <View style={styles.statsBlock}>
            {STAT_FIELDS.map(({ key, label }) => {
              const value = form.baseStats[key];
              const pct = Math.min(100, (value / STAT_BAR_MAX) * 100);
              return (
                <View key={key} style={styles.statRow}>
                  <Text style={styles.statLabel}>{label}</Text>
                  <Text style={styles.statValue}>{value}</Text>
                  <View style={styles.statBarTrack}>
                    <View style={[styles.statBarFill, { width: `${pct}%` }]} />
                  </View>
                </View>
              );
            })}
          </View>

          <CommonBuildsCard pokemonId={pokemon.id} />

          <Text style={styles.sectionTitle}>Type effectiveness (typing only, no ability modifiers)</Text>
          <View style={styles.effectivenessList}>
            {ALL_POKEMON_TYPES.map((attackingType) => {
              const multiplier = getEffectiveness(attackingType, form.types, TYPE_CHART);
              if (multiplier === 1) return null;
              return (
                <View key={attackingType} style={styles.effectivenessRow}>
                  <View style={[styles.effectivenessSwatch, { backgroundColor: TYPE_COLORS[attackingType] }]} />
                  <Text style={styles.effectivenessType}>{TYPE_ABBREVIATION[attackingType]}</Text>
                  <Text
                    style={[
                      styles.effectivenessMultiplier,
                      multiplier === 0
                        ? styles.multiplierImmune
                        : multiplier >= 2
                          ? styles.multiplierWeak
                          : styles.multiplierResist,
                    ]}
                  >
                    {multiplier}×
                  </Text>
                </View>
              );
            })}
          </View>
        </>
      )}

      {activeTab === "abilities" && (
        <>
          <Text style={styles.sectionTitle}>Abilities</Text>
          <View style={styles.chipsList}>
            {form.abilityIds.map((id) => (
              <View key={id} style={styles.abilityRow}>
                <Text style={styles.abilityText}>• {ABILITIES_BY_ID[id]?.name ?? id}</Text>
                <AbilityInfoButton ability={ABILITIES_BY_ID[id]} />
              </View>
            ))}
          </View>
        </>
      )}

      {activeTab === "learnset" && (
        <>
          <Text style={styles.sectionTitle}>Learnset ({learnableMoves.length} moves)</Text>
          <Text style={styles.note}>
            Filtered to this Pokémon's verified Champions learnset - a representative subset, not guaranteed exhaustive
            (see ARCHITECTURE.md).
          </Text>
          <SearchField placeholder="Search moves…" value={moveSearch} onChangeText={setMoveSearch} />
          <View style={styles.moveFilterRow}>
            <View style={styles.moveFilterItem}>
              <Dropdown
                label="Type"
                compact
                options={[...ALL_POKEMON_TYPES]}
                selectedId={moveTypeFilter}
                getId={(t) => t}
                getLabel={(t) => capitalize(t)}
                getAccentColor={(t) => TYPE_COLORS[t]}
                getIcon={(t) => TYPE_ICON_SPRITES[t]}
                allowNone
                noneLabel="All"
                onSelect={(t) => setMoveTypeFilter(t as PokemonType | null)}
              />
            </View>
            <View style={styles.moveFilterItem}>
              <Dropdown
                label="Category"
                compact
                options={CATEGORY_OPTIONS}
                selectedId={moveCategoryFilter}
                getId={(o) => o.id}
                getLabel={(o) => o.label}
                searchable={false}
                allowNone
                noneLabel="All"
                onSelect={(id) => setMoveCategoryFilter(id as MoveCategory | null)}
              />
            </View>
          </View>

          {filteredMoves.length === 0 ? (
            <Text style={styles.note}>No moves match this search/filter.</Text>
          ) : (
            <>
              <View style={styles.moveHeaderRow}>
                <Text style={styles.moveHeaderName}>Move / category</Text>
                <Text style={styles.moveHeaderStat}>POW</Text>
                <Text style={styles.moveHeaderStat}>ACC</Text>
                <Text style={styles.moveHeaderStat}>PP</Text>
              </View>
              {[...movesByType.entries()].map(([typeLabel, moves]) => (
                <View key={typeLabel} style={styles.moveGroup}>
                  <Text style={[styles.moveGroupHeader, { color: TYPE_COLORS[moves[0].type] }]}>{typeLabel}</Text>
                  {moves.map((move) => (
                    <View key={move.id} style={styles.moveRow}>
                      <View style={[styles.moveSwatch, { backgroundColor: TYPE_COLORS[move.type] }]} />
                      <CategoryBadge category={move.category} size="sm" />
                      <Text style={styles.moveName} numberOfLines={1}>
                        {move.name}
                      </Text>
                      <Text style={styles.moveStat}>{move.power ?? "—"}</Text>
                      <Text style={styles.moveStat}>{move.accuracy ?? "—"}</Text>
                      <Text style={styles.moveStat}>{move.pp}</Text>
                    </View>
                  ))}
                </View>
              ))}
            </>
          )}
        </>
      )}
    </ScrollView>
    {showStickyIdentity && (
      <View style={styles.stickyIdentity} pointerEvents="none">
        <Text style={styles.stickyIdentityName} numberOfLines={1}>
          {form.name}
        </Text>
        <TypeBadgeRow types={form.types} />
      </View>
    )}
    </View>
    </ResponsiveScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: elementalColors.background },
  content: { padding: 16, paddingBottom: 40 },
  empty: { textAlign: "center", color: elementalColors.textMuted, marginTop: 40 },
  header: { marginBottom: 12, gap: 6 },
  actionRow: { flexDirection: "row", alignItems: "flex-start", gap: spacing.sm, marginBottom: 8 },
  actionDropdown: { flex: 1 },
  actionButtonColumn: {},
  actionButtonSpacer: { fontSize: 13, fontWeight: "700", marginBottom: 6, opacity: 0 },
  calculatorButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: elementalColors.primary,
  },
  calculatorButtonText: { color: elementalColors.onPrimary, fontWeight: "700", fontFamily: fontFamily.bold, fontSize: 13 },
  artwork: { width: 180, height: 180, alignSelf: "center" },
  dexNumber: { fontSize: 12, color: elementalColors.textMuted },
  name: { fontSize: 22, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    fontFamily: fontFamily.bold,
    color: elementalColors.text,
    marginTop: 20,
    marginBottom: 8,
  },
  note: { fontSize: 11, color: elementalColors.textFaint, marginBottom: 8 },
  statsBlock: { gap: 8 },
  statRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  statLabel: { width: 60, fontSize: 13, color: elementalColors.text },
  statValue: {
    width: 32,
    fontSize: 13,
    fontWeight: "600",
    fontFamily: fontFamily.semiBold,
    textAlign: "right",
    color: elementalColors.text,
  },
  statBarTrack: {
    flex: 1,
    height: 8,
    borderRadius: radius.sm,
    backgroundColor: elementalColors.raisedSurface,
    overflow: "hidden",
  },
  statBarFill: { height: 8, borderRadius: radius.sm, backgroundColor: elementalColors.primary },
  chipsList: { gap: 4 },
  abilityRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  abilityText: { fontSize: 14, color: elementalColors.text },
  effectivenessList: { gap: 4 },
  effectivenessRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  effectivenessSwatch: { width: 10, height: 10, borderRadius: 5 },
  effectivenessType: { fontSize: 13, flex: 1, color: elementalColors.text },
  effectivenessMultiplier: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, width: 40, textAlign: "right" },
  // effectivenessColors (weak/resist) are left as the existing saturated
  // text colors, not elementalColors - that palette is intentionally kept
  // separate from app chrome (see theme.ts's header comment).
  multiplierWeak: { color: effectivenessColors.weak },
  multiplierResist: { color: effectivenessColors.resist },
  multiplierImmune: { color: elementalColors.textMuted },
  moveFilterRow: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.sm, marginBottom: spacing.sm },
  moveFilterItem: { flex: 1 },
  moveHeaderRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingBottom: 4, marginBottom: 4, borderBottomWidth: 1, borderBottomColor: elementalColors.border },
  moveHeaderName: { flex: 1, fontSize: 11, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted },
  moveHeaderStat: { width: 36, fontSize: 11, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted, textAlign: "right" },
  moveGroup: { marginBottom: 10 },
  moveGroupHeader: {
    fontSize: 12,
    fontWeight: "700",
    fontFamily: fontFamily.bold,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  moveRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 4 },
  moveSwatch: { width: 8, height: 8, borderRadius: 4 },
  moveName: { fontSize: 13, flex: 1, color: elementalColors.text },
  moveStat: { width: 36, fontSize: 12, color: elementalColors.textMuted, textAlign: "right" },
  stickyIdentity: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: elementalColors.surface,
    borderBottomWidth: 1,
    borderBottomColor: elementalColors.border,
  },
  stickyIdentityName: { flexShrink: 1, fontSize: 15, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
});
