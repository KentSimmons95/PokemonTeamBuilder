import Feather from "@expo/vector-icons/Feather";
import { Pressable, StyleSheet, View } from "react-native";
import { CategoryBadge } from "../CategoryBadge";
import { ChipRow } from "../ChipRow";
import { Dropdown } from "../Dropdown";
import { elementalColors, radius, spacing } from "../../constants/elementalTheme";
import { ITEM_ICON_SPRITES } from "../../constants/itemSprites";
import { MOVE_TYPE_GROUP_ORDER } from "../../constants/moveTypeOrder";
import { POKEMON_ICON_SPRITES } from "../../constants/sprites";
import { TYPE_COLORS } from "../../constants/typeColors";
import { TYPE_ICON_SPRITES } from "../../constants/typeIcons";
import {
  ABILITIES_BY_ID,
  FORMS_BY_ID,
  FORMS_BY_POKEMON_ID,
  ITEMS,
  LEARNSETS_BY_FORM_ID,
  MOVES_BY_ID,
  POKEMON,
} from "../../state/lookups";

const MOVE_SLOTS = 4;

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export interface OpponentSlot {
  formId: string | null;
  abilityId: string | null;
  itemId: string | null;
  moveIds: string[];
}

export function emptyOpponentSlot(): OpponentSlot {
  return { formId: null, abilityId: null, itemId: null, moveIds: [] };
}

function OpponentSlotEditor({
  slot,
  index,
  expanded,
  onToggleExpanded,
  onChange,
}: {
  slot: OpponentSlot;
  index: number;
  expanded: boolean;
  onToggleExpanded: () => void;
  onChange: (next: OpponentSlot) => void;
}) {
  const form = slot.formId ? FORMS_BY_ID[slot.formId] : undefined;
  const formsForPokemon = form ? FORMS_BY_POKEMON_ID[form.pokemonId] ?? [form] : [];
  const learnset = form ? LEARNSETS_BY_FORM_ID[form.id] : undefined;
  const learnableMoves = learnset ? learnset.moveIds.map((id) => MOVES_BY_ID[id]).filter((m) => !!m) : [];

  const selectPokemon = (pokemonId: string | null) => {
    if (!pokemonId) {
      onChange(emptyOpponentSlot());
      return;
    }
    const newForm = FORMS_BY_POKEMON_ID[pokemonId]?.[0];
    if (!newForm) return;
    onChange({ formId: newForm.id, abilityId: null, itemId: null, moveIds: [] });
  };

  return (
    <View style={styles.slotCard}>
      <View style={styles.slotHeaderRow}>
        <View style={styles.slotDropdown}>
          <Dropdown
            label={`Opponent slot ${index + 1}`}
            compact
            options={POKEMON}
            selectedId={form?.pokemonId ?? null}
            getId={(s) => s.id}
            getLabel={(s) => s.name}
            getAccentColor={(s) => TYPE_COLORS[FORMS_BY_POKEMON_ID[s.id]?.[0]?.types[0] ?? "normal"]}
            getIcon={(s) => POKEMON_ICON_SPRITES[s.id]}
            allowNone
            noneLabel="Empty slot"
            onSelect={selectPokemon}
          />
        </View>
        {form && (
          <Pressable
            onPress={onToggleExpanded}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={expanded ? "Hide build details" : "Add known build details"}
            style={styles.expandButton}
          >
            <Feather name={expanded ? "chevron-up" : "chevron-down"} size={18} color={elementalColors.textMuted} />
          </Pressable>
        )}
      </View>

      {form && expanded && (
        <View style={styles.slotDetails}>
          {formsForPokemon.length > 1 && (
            <Dropdown
              label="Form"
              compact
              options={formsForPokemon}
              selectedId={form.id}
              getId={(f) => f.id}
              getLabel={(f) => f.name}
              getAccentColor={(f) => TYPE_COLORS[f.types[0]]}
              getIcon={(f) => POKEMON_ICON_SPRITES[f.pokemonId]}
              searchable={false}
              onSelect={(formId) => formId && onChange({ ...slot, formId, abilityId: null, moveIds: [] })}
            />
          )}

          <ChipRow
            label="Ability (if known)"
            options={form.abilityIds.map((id) => ABILITIES_BY_ID[id]).filter((a) => !!a)}
            selectedId={slot.abilityId}
            getId={(a) => a.id}
            getLabel={(a) => a.name}
            allowNone
            noneLabel="Unknown"
            onSelect={(abilityId) => onChange({ ...slot, abilityId })}
          />

          <Dropdown
            label="Held item (if known)"
            compact
            options={ITEMS}
            selectedId={slot.itemId}
            getId={(i) => i.id}
            getLabel={(i) => i.name}
            getIcon={(i) => ITEM_ICON_SPRITES[i.id]}
            allowNone
            noneLabel="Unknown"
            onSelect={(itemId) => onChange({ ...slot, itemId })}
          />

          {Array.from({ length: MOVE_SLOTS }, (_, slotIndex) => slot.moveIds[slotIndex] ?? null).map((moveId, slotIndex) => (
            <Dropdown
              key={slotIndex}
              label={`Move ${slotIndex + 1} (if known)`}
              compact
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
              noneLabel="Unknown"
              onSelect={(id) => {
                const next = [...slot.moveIds];
                if (id) {
                  if (!next.includes(id)) next[slotIndex] = id;
                } else {
                  next.splice(slotIndex, 1);
                }
                onChange({ ...slot, moveIds: next.filter((m): m is string => !!m) });
              }}
            />
          ))}
        </View>
      )}
    </View>
  );
}

// "Selecting up to six Pokémon through the Pokédex" and "manually entering
// known build information" are implemented as one unified roster builder
// rather than two separate flows: each of the app's own 6 roster slots
// already lets you pick a species first and add detail after (the
// Pokémon Editor screen's own pattern), and an opponent you've only
// partially scouted needs exactly that same "species now, detail if/when
// you learn it" shape - splitting it into two differently-shaped inputs
// would just duplicate most of this UI for no real gain.
export function OpponentRosterBuilder({
  slots,
  expandedIndex,
  onToggleExpanded,
  onChangeSlot,
}: {
  slots: OpponentSlot[];
  expandedIndex: number | null;
  onToggleExpanded: (index: number) => void;
  onChangeSlot: (index: number, next: OpponentSlot) => void;
}) {
  return (
    <View style={styles.list}>
      {slots.map((slot, index) => (
        <OpponentSlotEditor
          key={index}
          slot={slot}
          index={index}
          expanded={expandedIndex === index}
          onToggleExpanded={() => onToggleExpanded(index)}
          onChange={(next) => onChangeSlot(index, next)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  slotCard: {
    backgroundColor: elementalColors.raisedSurface,
    borderRadius: radius.md,
    padding: spacing.sm,
  },
  slotHeaderRow: { flexDirection: "row", alignItems: "flex-end", gap: spacing.sm },
  slotDropdown: { flex: 1 },
  expandButton: { paddingHorizontal: 4, paddingBottom: 6 },
  slotDetails: { marginTop: spacing.sm, gap: spacing.sm, borderTopWidth: 1, borderTopColor: elementalColors.border, paddingTop: spacing.sm },
});
