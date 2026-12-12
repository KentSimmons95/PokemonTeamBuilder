import { calculateStats, MAX_TOTAL_STAT_POINTS } from "@pokemon-champions/rules-engine";
import type { StatAllocation, StatKey } from "@pokemon-champions/schemas";
import Slider from "@react-native-community/slider";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { ChipRow } from "./ChipRow";
import { Dropdown } from "./Dropdown";
import { NatureGrid } from "./NatureGrid";
import { TypeBadgeRow } from "./TypeBadge";
import { elementalColors, fontFamily } from "../constants/elementalTheme";
import { ITEM_ICON_SPRITES } from "../constants/itemSprites";
import { MEGA_FORM_ARTWORK_SPRITES, POKEMON_ARTWORK_SPRITES, POKEMON_ICON_SPRITES } from "../constants/sprites";
import { TYPE_COLORS } from "../constants/typeColors";
import {
  ABILITIES_BY_ID,
  FORMS_BY_ID,
  FORMS_BY_POKEMON_ID,
  ITEMS,
  ITEMS_BY_ID,
  POKEMON,
  STAT_ALIGNMENTS,
  STAT_ALIGNMENTS_BY_ID,
} from "../state/lookups";

export interface ManualPokemonBuild {
  pokemonId: string | null;
  formId: string | null;
  abilityId: string | null;
  itemId: string | null;
  alignmentId: string;
  statAllocation: StatAllocation;
}

export const EMPTY_MANUAL_POKEMON_BUILD: ManualPokemonBuild = {
  pokemonId: null,
  formId: null,
  abilityId: null,
  itemId: null,
  alignmentId: "hardy",
  statAllocation: { hp: 0, attack: 0, defense: 0, specialAttack: 0, specialDefense: 0, speed: 0 },
};

const STAT_FIELDS: Array<{ key: StatKey; label: string }> = [
  { key: "hp", label: "HP" },
  { key: "attack", label: "Attack" },
  { key: "defense", label: "Defense" },
  { key: "specialAttack", label: "Sp. Atk" },
  { key: "specialDefense", label: "Sp. Def" },
  { key: "speed", label: "Speed" },
];

interface ManualPokemonFieldsProps {
  value: ManualPokemonBuild;
  onChange: (value: ManualPokemonBuild) => void;
}

export function ManualPokemonFields({ value, onChange }: ManualPokemonFieldsProps) {
  const form = value.formId ? FORMS_BY_ID[value.formId] : undefined;
  const formsForPokemon = value.pokemonId ? (FORMS_BY_POKEMON_ID[value.pokemonId] ?? []) : [];
  const artwork = form ? (MEGA_FORM_ARTWORK_SPRITES[form.id] ?? POKEMON_ARTWORK_SPRITES[form.pokemonId]) : undefined;
  const alignment = STAT_ALIGNMENTS_BY_ID[value.alignmentId];
  const computed = form && alignment ? calculateStats(form.baseStats, value.statAllocation, alignment) : null;
  const statTotal =
    value.statAllocation.hp +
    value.statAllocation.attack +
    value.statAllocation.defense +
    value.statAllocation.specialAttack +
    value.statAllocation.specialDefense +
    value.statAllocation.speed;

  const selectPokemon = (pokemonId: string | null) => {
    const firstForm = pokemonId ? FORMS_BY_POKEMON_ID[pokemonId]?.[0] : undefined;
    onChange({
      ...value,
      pokemonId,
      formId: firstForm?.id ?? null,
      abilityId: firstForm?.abilityIds[0] ?? null,
      itemId: null,
    });
  };

  const selectForm = (formId: string | null) => {
    if (!formId) return;
    const newForm = FORMS_BY_ID[formId];
    onChange({
      ...value,
      formId,
      abilityId: value.abilityId && newForm.abilityIds.includes(value.abilityId) ? value.abilityId : newForm.abilityIds[0],
    });
  };

  const adjustStat = (key: StatKey, delta: number) => {
    onChange({
      ...value,
      statAllocation: {
        ...value.statAllocation,
        [key]: Math.max(0, Math.min(32, value.statAllocation[key] + delta)),
      },
    });
  };

  return (
    <>
      {artwork && <Image source={artwork} style={styles.artwork} resizeMode="contain" />}
      <Dropdown
        label="Pokémon"
        options={POKEMON}
        selectedId={value.pokemonId}
        getId={(s) => s.id}
        getLabel={(s) => s.name}
        getIcon={(s) => POKEMON_ICON_SPRITES[s.id]}
        getAccentColor={(s) => TYPE_COLORS[FORMS_BY_POKEMON_ID[s.id]?.[0]?.types[0] ?? "normal"]}
        allowNone
        noneLabel="Pick a Pokémon"
        onSelect={selectPokemon}
      />
      {form && (
        <>
          <TypeBadgeRow types={form.types} style={styles.typeBadgeRow} />
          {formsForPokemon.length > 1 && (
            <Dropdown
              label="Form"
              options={formsForPokemon}
              selectedId={value.formId}
              getId={(f) => f.id}
              getLabel={(f) => f.name}
              getIcon={(f) => POKEMON_ICON_SPRITES[f.pokemonId]}
              getAccentColor={(f) => TYPE_COLORS[f.types[0]]}
              searchable={false}
              onSelect={selectForm}
            />
          )}
          <ChipRow
            label="Ability"
            options={form.abilityIds.map((id) => ABILITIES_BY_ID[id])}
            selectedId={value.abilityId}
            getId={(a) => a.id}
            getLabel={(a) => a.name}
            onSelect={(id) => onChange({ ...value, abilityId: id })}
          />
          <Dropdown
            label="Held Item"
            options={ITEMS}
            selectedId={value.itemId}
            getId={(i) => i.id}
            getLabel={(i) => i.name}
            getIcon={(i) => ITEM_ICON_SPRITES[i.id]}
            groupBy={(i) => (i.isMegaStone ? "Mega Stone" : i.isBerry ? "Berry" : "Hold Item")}
            groupOrder={["Hold Item", "Mega Stone", "Berry"]}
            allowNone
            onSelect={(itemId) => onChange({ ...value, itemId })}
            note={value.itemId ? ITEMS_BY_ID[value.itemId]?.effectText : undefined}
          />
          <NatureGrid
            label="Stat Alignment"
            alignments={STAT_ALIGNMENTS}
            selectedId={value.alignmentId}
            onSelect={(alignmentId) => onChange({ ...value, alignmentId })}
          />
          <View style={styles.section}>
            <View style={styles.statHeaderRow}>
              <Text style={styles.label}>Stat Points</Text>
              <Text style={[styles.statTotal, statTotal > MAX_TOTAL_STAT_POINTS && styles.statTotalOver]}>
                {statTotal} / {MAX_TOTAL_STAT_POINTS}
              </Text>
            </View>
            {STAT_FIELDS.map(({ key, label }) => (
              <View key={key} style={styles.statBlock}>
                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>{label}</Text>
                  <Pressable style={styles.statButton} onPress={() => adjustStat(key, -1)}>
                    <Text style={styles.statButtonText}>−</Text>
                  </Pressable>
                  <Text style={styles.statValue}>{value.statAllocation[key]}</Text>
                  <Pressable style={styles.statButton} onPress={() => adjustStat(key, 1)}>
                    <Text style={styles.statButtonText}>+</Text>
                  </Pressable>
                  {computed && <Text style={styles.computedValue}>= {computed[key]}</Text>}
                </View>
                <Slider
                  style={styles.statSlider}
                  minimumValue={0}
                  maximumValue={32}
                  step={1}
                  value={value.statAllocation[key]}
                  onValueChange={(v) => adjustStat(key, v - value.statAllocation[key])}
                  minimumTrackTintColor={elementalColors.primary}
                />
              </View>
            ))}
          </View>
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  artwork: { width: 120, height: 120, alignSelf: "center", marginBottom: 8 },
  typeBadgeRow: { marginBottom: 12 },
  section: { marginBottom: 12 },
  label: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted, marginBottom: 6 },
  statHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  statTotal: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.success },
  statTotalOver: { color: elementalColors.danger },
  statBlock: { marginBottom: 2 },
  statRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 4 },
  statLabel: { width: 70, fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.text },
  computedValue: { marginLeft: 4, fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.textMuted },
  statSlider: { marginLeft: 70, marginTop: -4, marginBottom: 2 },
  statButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: elementalColors.raisedSurface,
    borderWidth: 1,
    borderColor: elementalColors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  statButtonText: { fontSize: 16, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  statValue: { width: 28, textAlign: "center", fontSize: 14, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.text },
});
