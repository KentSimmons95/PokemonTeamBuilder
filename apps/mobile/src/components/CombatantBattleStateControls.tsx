import { ABILITY_COVERAGE_BY_ID } from "@pokemon-champions/rules-engine";
import type { Ability } from "@pokemon-champions/schemas";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ChipRow } from "./ChipRow";
import { elementalColors, fontFamily, radius } from "../constants/elementalTheme";

// Current-HP presets rather than free numeric entry - this project's
// existing Calculator controls (Metronome uses, stat stages) are all
// discrete-choice ChipRows/steppers, not raw text inputs, and these cover
// every scenario the task actually names (full HP for Multiscale/Sturdy,
// "damaged" for everything else) without a custom slider component.
const HP_PERCENT_OPTIONS: Array<{ id: number; label: string }> = [
  { id: 100, label: "100% (full)" },
  { id: 75, label: "75%" },
  { id: 50, label: "50%" },
  { id: 25, label: "25%" },
  { id: 10, label: "10%" },
  { id: 1, label: "1 HP" },
];

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (value: boolean) => void }) {
  return (
    <Pressable
      style={[styles.toggle, value && styles.toggleActive]}
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={label}
      aria-checked={value}
    >
      <Text style={[styles.toggleText, value && styles.toggleTextActive]}>{label}</Text>
    </Pressable>
  );
}

interface CombatantBattleStateControlsProps {
  ability: Ability | undefined;
  maxHp: number | undefined;
  hpPercent: number;
  onHpPercentChange: (percent: number) => void;
  abilityActive: boolean;
  onAbilityActiveChange: (value: boolean) => void;
  disguiseIntact: boolean;
  onDisguiseIntactChange: (value: boolean) => void;
}

// Renders only the controls the currently-selected ability actually needs
// (abilityCoverage.ts's needsAbilityOn flag, and Disguise specifically) -
// per the task's explicit "display conditional controls only when
// relevant" requirement, rather than one generic always-visible toggle.
// Current HP stays visible unconditionally since it's common enough
// (Multiscale, Sturdy, Disguise, the fixed-damage-move family) to warrant
// the same always-shown treatment as stat stages.
export function CombatantBattleStateControls({
  ability,
  maxHp,
  hpPercent,
  onHpPercentChange,
  abilityActive,
  onAbilityActiveChange,
  disguiseIntact,
  onDisguiseIntactChange,
}: CombatantBattleStateControlsProps) {
  const coverage = ability ? ABILITY_COVERAGE_BY_ID.get(ability.id) : undefined;
  const showAbilityActive = coverage?.needsAbilityOn === true;
  const showDisguiseIntact = ability?.id === "disguise";

  return (
    <View style={styles.section}>
      {maxHp !== undefined && (
        <ChipRow
          label="Current HP"
          options={HP_PERCENT_OPTIONS}
          selectedId={String(hpPercent)}
          getId={(o) => String(o.id)}
          getLabel={(o) => o.label}
          onSelect={(id) => onHpPercentChange(id ? Number(id) : 100)}
        />
      )}
      {(showAbilityActive || showDisguiseIntact) && (
        <View style={styles.toggleRow}>
          {showAbilityActive && (
            <Toggle label={`${ability!.name} active`} value={abilityActive} onChange={onAbilityActiveChange} />
          )}
          {showDisguiseIntact && (
            <Toggle label="Disguise intact (unused this battle)" value={disguiseIntact} onChange={onDisguiseIntactChange} />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 8 },
  toggleRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },
  toggle: {
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.md,
    backgroundColor: elementalColors.raisedSurface,
    borderWidth: 1,
    borderColor: elementalColors.border,
  },
  toggleActive: { backgroundColor: elementalColors.primary, borderColor: elementalColors.primary },
  toggleText: { fontSize: 13, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.text },
  toggleTextActive: { color: elementalColors.onPrimary },
});
