import { useLocalSearchParams, useRouter } from "expo-router";
import { calculateStats, MAX_TOTAL_STAT_POINTS } from "@pokemon-champions/rules-engine";
import type { StatKey } from "@pokemon-champions/schemas";
import Slider from "@react-native-community/slider";
import { Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { DESKTOP_BREAKPOINT } from "../../../../src/components/AppShell";
import { CategoryBadge } from "../../../../src/components/CategoryBadge";
import { ChipRow } from "../../../../src/components/ChipRow";
import { Dropdown } from "../../../../src/components/Dropdown";
import { MoveInfoButton } from "../../../../src/components/MoveInfoButton";
import { NatureGrid } from "../../../../src/components/NatureGrid";
import { ResponsiveScreen } from "../../../../src/components/ResponsiveScreen";
import { TypeBadgeRow } from "../../../../src/components/TypeBadge";
import { elementalColors, fontFamily, radius } from "../../../../src/constants/elementalTheme";
import { ITEM_ICON_SPRITES } from "../../../../src/constants/itemSprites";
import { MOVE_TYPE_GROUP_ORDER } from "../../../../src/constants/moveTypeOrder";
import { MEGA_FORM_ARTWORK_SPRITES, POKEMON_ARTWORK_SPRITES, POKEMON_ICON_SPRITES } from "../../../../src/constants/sprites";
import { TYPE_COLORS } from "../../../../src/constants/typeColors";
import { TYPE_ICON_SPRITES } from "../../../../src/constants/typeIcons";
import {
  ABILITIES_BY_ID,
  FORMS_BY_ID,
  FORMS_BY_POKEMON_ID,
  ITEMS,
  ITEMS_BY_ID,
  LEARNSETS_BY_FORM_ID,
  MOVES,
  MOVES_BY_ID,
  POKEMON,
  STAT_ALIGNMENTS,
  STAT_ALIGNMENTS_BY_ID,
} from "../../../../src/state/lookups";
import { useTeams } from "../../../../src/state/teamsContext";
import { validate } from "../../../../src/state/validate";

const STAT_FIELDS: Array<{ key: StatKey; label: string }> = [
  { key: "hp", label: "HP" },
  { key: "attack", label: "Attack" },
  { key: "defense", label: "Defense" },
  { key: "specialAttack", label: "Sp. Atk" },
  { key: "specialDefense", label: "Sp. Def" },
  { key: "speed", label: "Speed" },
];

const STAT_STEP = 1;
const MOVE_SLOTS = 4;
// Same fallback storage.ts's migration uses for a stale/missing alignment id.
const DEFAULT_STAT_ALIGNMENT_ID = "hardy";

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function PokemonEditorScreen() {
  const { teamId, memberIndex } = useLocalSearchParams<{ teamId: string; memberIndex: string }>();
  const router = useRouter();
  const { getTeam, updateMember } = useTeams();
  const team = getTeam(teamId);
  const index = Number(memberIndex);
  const member = team?.members[index];
  const { width } = useWindowDimensions();
  const isDesktop = width >= DESKTOP_BREAKPOINT;

  if (!team || !member) {
    return (
      <ResponsiveScreen maxWidth={900}>
        <View style={styles.container}>
          <Text style={styles.empty}>Pokémon not found.</Text>
        </View>
      </ResponsiveScreen>
    );
  }

  const result = validate(team);
  const memberIssues = result.issues.filter(
    (issue) => issue.path[0] === "members" && issue.path[1] === index,
  );

  const selectPokemon = (pokemonId: string | null) => {
    if (!pokemonId) return;
    const newForm = FORMS_BY_POKEMON_ID[pokemonId]?.[0];
    if (!newForm) return;
    const newLearnset = LEARNSETS_BY_FORM_ID[newForm.id];
    updateMember(team.id, index, (prev) => ({
      ...prev,
      formId: newForm.id,
      abilityId: newForm.abilityIds[0],
      statAlignmentId: prev.statAlignmentId ?? DEFAULT_STAT_ALIGNMENT_ID,
      moveIds: newLearnset ? [newLearnset.moveIds[0]] : prev.moveIds,
    }));
  };

  if (!member.formId) {
    return (
      <ResponsiveScreen maxWidth={900}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Pressable style={styles.calculatorButton} onPress={() => router.push(`/team/${team.id}/calculator`)}>
          <Text style={styles.calculatorButtonText}>Open Calculator</Text>
        </Pressable>
        {memberIssues.length > 0 && (
          <View style={styles.issuesBox}>
            {memberIssues.map((issue, i) => (
              <Text key={i} style={styles.issueText}>
                • {issue.message}
              </Text>
            ))}
          </View>
        )}
        <Dropdown
          label="Pokémon"
          options={POKEMON}
          selectedId={null}
          getId={(s) => s.id}
          getLabel={(s) => s.name}
          getAccentColor={(s) => TYPE_COLORS[FORMS_BY_POKEMON_ID[s.id]?.[0]?.types[0] ?? "normal"]}
          getIcon={(s) => POKEMON_ICON_SPRITES[s.id]}
          allowNone
          noneLabel="Empty slot"
          onSelect={selectPokemon}
          note="This roster slot is empty - pick a Pokémon to fill it."
        />
      </ScrollView>
      </ResponsiveScreen>
    );
  }

  const form = FORMS_BY_ID[member.formId];
  const formsForPokemon = FORMS_BY_POKEMON_ID[form.pokemonId] ?? [form];
  const alignment = member.statAlignmentId ? STAT_ALIGNMENTS_BY_ID[member.statAlignmentId] : undefined;

  const statTotal =
    member.statAllocation.hp +
    member.statAllocation.attack +
    member.statAllocation.defense +
    member.statAllocation.specialAttack +
    member.statAllocation.specialDefense +
    member.statAllocation.speed;

  const computed = form && alignment ? calculateStats(form.baseStats, member.statAllocation, alignment) : null;

  const learnset = form ? LEARNSETS_BY_FORM_ID[form.id] : undefined;
  const learnableMoves = learnset ? MOVES.filter((move) => learnset.moveIds.includes(move.id)) : MOVES;

  const moveSlots: Array<string | null> = Array.from(
    { length: MOVE_SLOTS },
    (_, slot) => member.moveIds[slot] ?? null,
  );

  const setMoveSlot = (slot: number, moveId: string | null) => {
    const next = [...moveSlots];
    next[slot] = moveId;
    const filtered = next.filter((id): id is string => id !== null);
    if (filtered.length === 0) return; // at least one move required
    updateMember(team.id, index, (prev) => ({ ...prev, moveIds: filtered }));
  };

  const adjustStat = (key: StatKey, delta: number) => {
    updateMember(team.id, index, (prev) => {
      const current = prev.statAllocation[key];
      const next = Math.max(0, Math.min(32, current + delta));
      return { ...prev, statAllocation: { ...prev.statAllocation, [key]: next } };
    });
  };

  const setStat = (key: StatKey, value: number) => {
    const next = Math.max(0, Math.min(32, Math.round(value)));
    updateMember(team.id, index, (prev) => ({
      ...prev,
      statAllocation: { ...prev.statAllocation, [key]: next },
    }));
  };

  return (
    <ResponsiveScreen maxWidth={900}>
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable style={styles.calculatorButton} onPress={() => router.push(`/team/${team.id}/calculator`)}>
        <Text style={styles.calculatorButtonText}>Open Calculator</Text>
      </Pressable>
      {memberIssues.length > 0 && (
        <View style={styles.issuesBox}>
          {memberIssues.map((issue, i) => (
            <Text key={i} style={styles.issueText}>
              • {issue.message}
            </Text>
          ))}
        </View>
      )}

      {(MEGA_FORM_ARTWORK_SPRITES[form.id] ?? POKEMON_ARTWORK_SPRITES[form.pokemonId]) && (
        <Image
          source={MEGA_FORM_ARTWORK_SPRITES[form.id] ?? POKEMON_ARTWORK_SPRITES[form.pokemonId]}
          style={styles.artwork}
          resizeMode="contain"
        />
      )}

      <Dropdown
        label="Pokémon"
        options={POKEMON}
        selectedId={form.pokemonId}
        getId={(s) => s.id}
        getLabel={(s) => s.name}
        getAccentColor={(s) => TYPE_COLORS[(FORMS_BY_POKEMON_ID[s.id]?.[0] ?? form).types[0]]}
        getIcon={(s) => POKEMON_ICON_SPRITES[s.id]}
        onSelect={selectPokemon}
        note="Changing Pokémon resets ability and moves to the new Pokémon's defaults."
      />

      <TypeBadgeRow types={form.types} style={styles.typeBadgeRow} />

      {formsForPokemon.length > 1 && (
        <Dropdown
          label="Form"
          options={formsForPokemon}
          selectedId={member.formId}
          getId={(f) => f.id}
          getLabel={(f) => f.name}
          getAccentColor={(f) => TYPE_COLORS[f.types[0]]}
          getIcon={(f) => POKEMON_ICON_SPRITES[f.pokemonId]}
          searchable={false}
          onSelect={(formId) => {
            if (!formId) return;
            const newForm = FORMS_BY_ID[formId];
            updateMember(team.id, index, (prev) => ({
              ...prev,
              formId,
              abilityId:
                prev.abilityId && newForm.abilityIds.includes(prev.abilityId)
                  ? prev.abilityId
                  : newForm.abilityIds[0],
            }));
          }}
        />
      )}

      <ChipRow
        label="Ability"
        options={form.abilityIds.map((id) => ABILITIES_BY_ID[id])}
        selectedId={member.abilityId}
        getId={(a) => a.id}
        getLabel={(a) => a.name}
        onSelect={(abilityId) => {
          if (!abilityId) return;
          updateMember(team.id, index, (prev) => ({ ...prev, abilityId }));
        }}
      />

      <Dropdown
        label="Held Item"
        options={ITEMS}
        selectedId={member.itemId}
        getId={(i) => i.id}
        getLabel={(i) => i.name}
        getIcon={(i) => ITEM_ICON_SPRITES[i.id]}
        groupBy={(i) => (i.isMegaStone ? "Mega Stone" : i.isBerry ? "Berry" : "Hold Item")}
        groupOrder={["Hold Item", "Mega Stone", "Berry"]}
        renderBadge={(i) =>
          i.megaFormId && FORMS_BY_ID[i.megaFormId]?.pokemonId === form.pokemonId ? (
            <View style={styles.ownStoneBadge}>
              <Text style={styles.ownStoneBadgeText}>This Pokémon's Stone</Text>
            </View>
          ) : undefined
        }
        allowNone
        onSelect={(itemId) => {
          const selectedItem = itemId ? ITEMS_BY_ID[itemId] : null;
          const matchingMegaForm =
            selectedItem?.isMegaStone && selectedItem.megaFormId
              ? FORMS_BY_ID[selectedItem.megaFormId]
              : null;
          updateMember(team.id, index, (prev) => {
            const prevForm = FORMS_BY_ID[prev.formId!];
            if (matchingMegaForm && matchingMegaForm.pokemonId === prevForm.pokemonId) {
              return {
                ...prev,
                itemId,
                formId: matchingMegaForm.id,
                abilityId:
                  prev.abilityId && matchingMegaForm.abilityIds.includes(prev.abilityId)
                    ? prev.abilityId
                    : matchingMegaForm.abilityIds[0],
              };
            }
            if (prevForm.isMega && prevForm.baseFormId) {
              const ownStone = ITEMS.find((candidate) => candidate.megaFormId === prevForm.id);
              if (!ownStone || ownStone.id !== itemId) {
                const baseForm = FORMS_BY_ID[prevForm.baseFormId];
                return {
                  ...prev,
                  itemId,
                  formId: baseForm.id,
                  abilityId:
                    prev.abilityId && baseForm.abilityIds.includes(prev.abilityId)
                      ? prev.abilityId
                      : baseForm.abilityIds[0],
                };
              }
            }
            return { ...prev, itemId };
          });
        }}
        note={member.itemId ? ITEMS_BY_ID[member.itemId]?.effectText : undefined}
      />

      <NatureGrid
        label="Stat Alignment"
        alignments={STAT_ALIGNMENTS}
        selectedId={member.statAlignmentId ?? DEFAULT_STAT_ALIGNMENT_ID}
        onSelect={(statAlignmentId) => updateMember(team.id, index, (prev) => ({ ...prev, statAlignmentId }))}
        note="Real Champions nature names/pairs — see ARCHITECTURE.md §18 for the one conflicting source this was checked against."
      />

      <View style={styles.section}>
        <View style={styles.statHeaderRow}>
          <Text style={styles.label}>Stat Points</Text>
          <Text style={[styles.statTotal, statTotal > MAX_TOTAL_STAT_POINTS && styles.statTotalOver]}>
            {statTotal} / {MAX_TOTAL_STAT_POINTS}
          </Text>
        </View>
        <View style={isDesktop ? styles.statGridDesktop : undefined}>
        {STAT_FIELDS.map(({ key, label }) => (
          <View key={key} style={[styles.statBlock, isDesktop && styles.statBlockDesktop]}>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>{label}</Text>
              <Pressable style={styles.statButton} onPress={() => adjustStat(key, -STAT_STEP)}>
                <Text style={styles.statButtonText}>−</Text>
              </Pressable>
              <Text style={styles.statValue}>{member.statAllocation[key]}</Text>
              <Pressable style={styles.statButton} onPress={() => adjustStat(key, STAT_STEP)}>
                <Text style={styles.statButtonText}>+</Text>
              </Pressable>
              {computed && <Text style={styles.computedValue}>= {computed[key]}</Text>}
            </View>
            <Slider
              style={styles.statSlider}
              minimumValue={0}
              maximumValue={32}
              step={1}
              value={member.statAllocation[key]}
              onValueChange={(value) => setStat(key, value)}
              minimumTrackTintColor={elementalColors.primary}
            />
          </View>
        ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Moves</Text>
        <Text style={styles.note}>
          Filtered to this Pokémon's verified Champions learnset — a representative subset, not guaranteed
          exhaustive (see ARCHITECTURE.md).
        </Text>
        {moveSlots.map((moveId, slot) => (
          <Dropdown
            key={slot}
            label={`Move ${slot + 1}`}
            options={learnableMoves}
            selectedId={moveId}
            getId={(m) => m.id}
            getLabel={(m) => m.name}
            groupBy={(m) => capitalize(m.type)}
            groupOrder={MOVE_TYPE_GROUP_ORDER}
            getAccentColor={(m) => TYPE_COLORS[m.type]}
            getIcon={(m) => TYPE_ICON_SPRITES[m.type]}
            renderBadge={(m) => <CategoryBadge category={m.category} size="sm" />}
            allowNone
            onSelect={(id) => setMoveSlot(slot, id)}
            trailingAccessory={<MoveInfoButton move={moveId ? MOVES_BY_ID[moveId] : undefined} />}
          />
        ))}
      </View>
    </ScrollView>
    </ResponsiveScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: elementalColors.background },
  content: { padding: 16, paddingBottom: 40 },
  empty: { textAlign: "center", color: elementalColors.textMuted, marginTop: 40 },
  calculatorButton: {
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.md,
    backgroundColor: elementalColors.raisedSurface,
    marginBottom: 16,
  },
  calculatorButtonText: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  artwork: { width: 140, height: 140, alignSelf: "center", marginBottom: 8 },
  issuesBox: {
    padding: 12,
    borderRadius: radius.sm,
    backgroundColor: elementalColors.dangerSoft,
    marginBottom: 16,
    gap: 4,
  },
  issueText: { fontSize: 13, color: elementalColors.danger },
  section: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text, marginBottom: 6 },
  note: { fontSize: 11, color: elementalColors.textFaint, marginBottom: 8 },
  typeBadgeRow: { marginBottom: 16 },
  statHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  statTotal: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.success },
  statTotalOver: { color: elementalColors.danger },
  statBlock: { paddingVertical: 2 },
  // Desktop only (see isDesktop in the component) - 6 full-width stacked
  // sliders is the right call on a phone, but wastes the extra width a
  // desktop viewport has; 2 columns reads as a stat "grid" instead.
  statGridDesktop: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  statBlockDesktop: { width: "48%" },
  statRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 6 },
  statSlider: { marginLeft: 70, marginTop: -4, marginBottom: 2 },
  statLabel: { width: 70, fontSize: 13, color: elementalColors.text },
  statButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: elementalColors.raisedSurface,
    alignItems: "center",
    justifyContent: "center",
  },
  statButtonText: { fontSize: 16, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  statValue: {
    width: 28,
    textAlign: "center",
    fontSize: 14,
    fontWeight: "600",
    fontFamily: fontFamily.semiBold,
    color: elementalColors.text,
  },
  computedValue: { marginLeft: 8, fontSize: 13, color: elementalColors.textMuted },
  ownStoneBadge: {
    marginLeft: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 5,
    backgroundColor: elementalColors.success,
  },
  ownStoneBadgeText: { fontSize: 9, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.background },
});
