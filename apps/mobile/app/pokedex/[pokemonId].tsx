import { useLocalSearchParams, useRouter } from "expo-router";
import { getEffectiveness } from "@pokemon-champions/rules-engine";
import { ALL_POKEMON_TYPES, type MoveCategory, type PokemonType, type StatKey } from "@pokemon-champions/schemas";
import { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View, type NativeSyntheticEvent, type NativeScrollEvent } from "react-native";
import { AbilityInfoButton } from "../../src/components/AbilityInfoButton";
import { ChipRow } from "../../src/components/ChipRow";
import { CommonBuildsCard } from "../../src/components/CommonBuildsCard";
import { Dropdown } from "../../src/components/Dropdown";
import { EffectivenessLegend } from "../../src/components/EffectivenessLegend";
import { InfoDisclosure } from "../../src/components/InfoDisclosure";
import { MoveColumnHeader } from "../../src/components/MoveRow";
import { MoveTypeGroup } from "../../src/components/MoveTypeGroup";
import { ResponsiveScreen } from "../../src/components/ResponsiveScreen";
import { SearchField } from "../../src/components/SearchField";
import { SegmentedControl } from "../../src/components/SegmentedControl";
import { TypeBadgeRow } from "../../src/components/TypeBadge";
import { elementalColors, fontFamily, radius, spacing } from "../../src/constants/elementalTheme";
import { TYPE_ABBREVIATION, cellBackgroundColor, cellLabel, cellTextColor } from "../../src/constants/effectivenessDisplay";
import { MOVE_TYPE_GROUP_ORDER } from "../../src/constants/moveTypeOrder";
import { MEGA_FORM_ARTWORK_SPRITES, POKEMON_ARTWORK_SPRITES } from "../../src/constants/sprites";
import { TYPE_COLORS } from "../../src/constants/typeColors";
import { TYPE_ICON_SPRITES } from "../../src/constants/typeIcons";
import { useBottomSafePadding } from "../../src/hooks/useBottomSafePadding";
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

// Fallback height for the pinned identity bar before its real onLayout
// measurement lands (first scrolled frame only) - used to stack the
// learnset controls bar underneath it without overlap.
const IDENTITY_BAR_FALLBACK_HEIGHT = 56;

type CategoryFilterOption = "all" | MoveCategory;

const CATEGORY_SEGMENT_OPTIONS: Array<{ id: CategoryFilterOption; label: string }> = [
  { id: "all", label: "All" },
  { id: "physical", label: "Physical" },
  { id: "special", label: "Special" },
  { id: "status", label: "Status" },
];

type MoveSortKey = "learn" | "name" | "power" | "accuracy" | "pp";

const SORT_OPTIONS: Array<{ id: MoveSortKey; label: string }> = [
  { id: "learn", label: "Default" },
  { id: "name", label: "Name" },
  { id: "power", label: "Power" },
  { id: "accuracy", label: "Accuracy" },
  { id: "pp", label: "PP" },
];

// Nulls (status moves have no power/accuracy) always sort after any real
// value, regardless of sort direction - a null "wins" neither a high nor a
// low comparison.
function compareNullableDesc(a: number | null, b: number | null): number {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return b - a;
}

function compareMoves(a: { name: string; power: number | null; accuracy: number | null; pp: number }, b: typeof a, sortKey: MoveSortKey): number {
  switch (sortKey) {
    case "name":
      return a.name.localeCompare(b.name);
    case "power":
      return compareNullableDesc(a.power, b.power) || a.name.localeCompare(b.name);
    case "accuracy":
      return compareNullableDesc(a.accuracy, b.accuracy) || a.name.localeCompare(b.name);
    case "pp":
      return b.pp - a.pp || a.name.localeCompare(b.name);
    default:
      return 0; // "Default" - Array.prototype.sort is stable, so this keeps learnset order.
  }
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

// Groups the type-matchup grid by weakness tier (user ask: "4X on top, 2X,
// 1X, 1/2x, 1/4x, Immunities") rather than plain type order - each tier is
// its own labeled row, skipped entirely when this Pokémon has no types in
// it (e.g. most Pokémon have no 4x weaknesses).
const EFFECTIVENESS_TIERS: Array<{ label: string; matches: (multiplier: number) => boolean }> = [
  { label: "4× weak", matches: (m) => m >= 4 },
  { label: "2× weak", matches: (m) => m === 2 },
  { label: "1× neutral", matches: (m) => m === 1 },
  { label: "1/2× resist", matches: (m) => m === 0.5 },
  { label: "1/4× resist", matches: (m) => m > 0 && m <= 0.25 },
  { label: "Immune", matches: (m) => m === 0 },
];

export default function PokedexDetailScreen() {
  const { pokemonId } = useLocalSearchParams<{ pokemonId: string }>();
  const router = useRouter();
  const bottomSafePadding = useBottomSafePadding();
  const { teams, updateMember } = useTeams();
  const pokemon = POKEMON_BY_ID[pokemonId];
  const forms = FORMS_BY_POKEMON_ID[pokemonId] ?? [];
  const [selectedFormId, setSelectedFormId] = useState<string | undefined>(forms[0]?.id);
  const form = FORMS_BY_ID[selectedFormId ?? ""] ?? forms[0];

  const [activeTab, setActiveTab] = useState<"overview" | "abilities" | "learnset">("overview");
  const [scrollY, setScrollY] = useState(0);
  const [identityBarHeight, setIdentityBarHeight] = useState(IDENTITY_BAR_FALLBACK_HEIGHT);
  const [controlsBlockY, setControlsBlockY] = useState<number | null>(null);
  const [moveSearch, setMoveSearch] = useState("");
  const [moveTypeFilter, setMoveTypeFilter] = useState<PokemonType | null>(null);
  const [moveCategoryFilter, setMoveCategoryFilter] = useState<CategoryFilterOption>("all");
  const [moveSortKey, setMoveSortKey] = useState<MoveSortKey>("learn");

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
  const rawLearnableMoves = (learnset?.moveIds ?? []).map((id) => MOVES_BY_ID[id]).filter((m) => !!m);
  // A handful of learnset entries list the same move id twice (e.g.
  // concatenated male/female movesets) - consolidate to one row per move id
  // for display. The app's Learnset data has no per-move acquisition-method
  // field to lose by doing this (see packages/schemas/src/learnset.ts), so
  // nothing distinct is being discarded here.
  const seenMoveIds = new Set<string>();
  const learnableMoves = rawLearnableMoves.filter((move) => {
    if (seenMoveIds.has(move.id)) return false;
    seenMoveIds.add(move.id);
    return true;
  });
  const filteredMoves = learnableMoves.filter(
    (move) =>
      (!moveSearch || move.name.toLowerCase().includes(moveSearch.toLowerCase())) &&
      (!moveTypeFilter || move.type === moveTypeFilter) &&
      (moveCategoryFilter === "all" || move.category === moveCategoryFilter),
  );
  const movesByType = new Map<PokemonType, typeof learnableMoves>();
  for (const move of filteredMoves) {
    const list = movesByType.get(move.type);
    if (list) list.push(move);
    else movesByType.set(move.type, [move]);
  }
  // STAB types (the Pokémon's own type(s)) are surfaced first, since those
  // moves are usually the most competitively relevant; remaining type
  // groups fall back to MOVE_TYPE_GROUP_ORDER, the same canonical
  // Champions move-list order the move-picker dropdowns elsewhere in the
  // app already use (src/constants/moveTypeOrder.ts), rather than a
  // one-off alphabetical order invented just for this screen.
  const ownTypeOrder = new Map(form.types.map((t, i) => [t, i]));
  const canonicalTypeOrder = new Map(MOVE_TYPE_GROUP_ORDER.map((label, i) => [label.toLowerCase(), i]));
  const moveGroups = [...movesByType.entries()].sort(([aType], [bType]) => {
    const aOwn = ownTypeOrder.get(aType);
    const bOwn = ownTypeOrder.get(bType);
    if (aOwn !== undefined || bOwn !== undefined) {
      if (aOwn === undefined) return 1;
      if (bOwn === undefined) return -1;
      return aOwn - bOwn;
    }
    return (canonicalTypeOrder.get(aType) ?? 0) - (canonicalTypeOrder.get(bType) ?? 0);
  });
  for (const [, moves] of moveGroups) {
    moves.sort((a, b) => compareMoves(a, b, moveSortKey));
  }

  const showStickyIdentity = scrollY > STICKY_IDENTITY_THRESHOLD;
  const showMoveControlsBar = activeTab === "learnset" && controlsBlockY !== null && scrollY > controlsBlockY;

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setScrollY(event.nativeEvent.contentOffset.y);
  };

  return (
    <ResponsiveScreen maxWidth={740}>
    <View style={styles.container}>
    <ScrollView
      contentContainerStyle={[styles.content, { paddingBottom: bottomSafePadding }]}
      onScroll={handleScroll}
      scrollEventThrottle={32}
    >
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
          {EFFECTIVENESS_TIERS.map((tier) => {
            const typesInTier = ALL_POKEMON_TYPES.filter((attackingType) =>
              tier.matches(getEffectiveness(attackingType, form.types, TYPE_CHART)),
            );
            if (typesInTier.length === 0) return null;
            return (
              <View key={tier.label} style={styles.effectivenessTier}>
                <Text style={styles.effectivenessTierLabel}>{tier.label}</Text>
                <View style={styles.effectivenessGrid}>
                  {typesInTier.map((attackingType) => {
                    const multiplier = getEffectiveness(attackingType, form.types, TYPE_CHART);
                    return (
                      <View key={attackingType} style={[styles.effectivenessCell, { backgroundColor: cellBackgroundColor(multiplier) }]}>
                        {TYPE_ICON_SPRITES[attackingType] && (
                          <Image source={TYPE_ICON_SPRITES[attackingType]} style={styles.effectivenessCellIcon} resizeMode="contain" />
                        )}
                        <Text style={[styles.effectivenessCellType, { color: cellTextColor(multiplier) }]}>
                          {TYPE_ABBREVIATION[attackingType]}
                        </Text>
                        <Text style={[styles.effectivenessCellMultiplier, { color: cellTextColor(multiplier) }]}>
                          {cellLabel(multiplier) || "1×"}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            );
          })}
          <EffectivenessLegend compact />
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
          <Text style={styles.sectionTitle}>Learnset</Text>
          <InfoDisclosure
            summary={`${learnableMoves.length} moves · verified representative subset, not exhaustive.`}
            detail="Filtered to this Pokémon's verified Champions learnset, scraped from Serebii's Champions dex. Egg-move sub-pages aren't published on Serebii yet, so this list may still be non-exhaustive, and per-move acquisition method (level-up/TM/tutor/egg) isn't tracked by this app."
          />

          <View onLayout={(e) => setControlsBlockY(e.nativeEvent.layout.y)}>
            <View style={styles.moveControlsGap}>
              <SearchField placeholder="Search moves…" value={moveSearch} onChangeText={setMoveSearch} />
            </View>
            <View style={styles.moveControlsGap}>
              <SegmentedControl
                options={CATEGORY_SEGMENT_OPTIONS}
                selectedId={moveCategoryFilter}
                onSelect={setMoveCategoryFilter}
                variant="subtle"
              />
            </View>
            <View style={[styles.moveFilterRow, styles.moveControlsGap]}>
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
                  label="Sort"
                  compact
                  options={SORT_OPTIONS}
                  selectedId={moveSortKey}
                  getId={(o) => o.id}
                  getLabel={(o) => o.label}
                  searchable={false}
                  onSelect={(id) => setMoveSortKey((id as MoveSortKey) ?? "learn")}
                />
              </View>
            </View>
            <MoveColumnHeader />
          </View>

          {filteredMoves.length === 0 ? (
            <Text style={styles.note}>No moves match this search/filter.</Text>
          ) : (
            moveGroups.map(([type, moves]) => <MoveTypeGroup key={type} type={type} moves={moves} />)
          )}
        </>
      )}
    </ScrollView>
    {showStickyIdentity && (
      <View style={styles.stickyIdentity} onLayout={(e) => setIdentityBarHeight(e.nativeEvent.layout.height)} pointerEvents="none">
        <Text style={styles.stickyIdentityName} numberOfLines={1}>
          {form.name}
        </Text>
        <TypeBadgeRow types={form.types} />
      </View>
    )}
    {showMoveControlsBar && (
      <View style={[styles.stickyMoveControls, { top: showStickyIdentity ? identityBarHeight : 0 }]}>
        <SearchField placeholder="Search moves…" value={moveSearch} onChangeText={setMoveSearch} />
        <MoveColumnHeader />
      </View>
    )}
    </View>
    </ResponsiveScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: elementalColors.background },
  content: { padding: 16 },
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
  // Bulbapedia-style type-matchup grid, grouped into weakness tiers (4x/2x/
  // 1x/half/quarter/immune) rather than plain type order - every type still
  // gets a cell (not just non-neutral ones), colored by cellBackgroundColor
  // so weaknesses/resistances/immunities are scannable at a glance instead
  // of reading a list of numbers.
  effectivenessTier: { marginBottom: spacing.sm },
  effectivenessTierLabel: {
    fontSize: 11,
    fontWeight: "700",
    fontFamily: fontFamily.bold,
    color: elementalColors.textMuted,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  effectivenessGrid: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  effectivenessCell: {
    width: 64,
    paddingVertical: 8,
    borderRadius: radius.md,
    alignItems: "center",
    gap: 2,
  },
  effectivenessCellIcon: { width: 16, height: 16 },
  effectivenessCellType: { fontSize: 10, fontWeight: "700", fontFamily: fontFamily.bold, textTransform: "uppercase" },
  effectivenessCellMultiplier: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold },
  moveControlsGap: { marginBottom: spacing.sm },
  moveFilterRow: { flexDirection: "row", gap: spacing.sm },
  moveFilterItem: { flex: 1 },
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
  stickyMoveControls: {
    position: "absolute",
    left: 0,
    right: 0,
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 6,
    backgroundColor: elementalColors.background,
    borderBottomWidth: 1,
    borderBottomColor: elementalColors.border,
  },
});
