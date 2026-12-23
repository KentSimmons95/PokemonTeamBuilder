import type { Screens, StatusCondition, Terrain, Weather } from "@pokemon-champions/rules-engine";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ChipRow } from "./ChipRow";
import { elementalColors, fontFamily, radius } from "../constants/elementalTheme";

const WEATHER_OPTIONS: Array<{ id: Weather; label: string }> = [
  { id: "none", label: "None" },
  { id: "sun", label: "Sun" },
  { id: "rain", label: "Rain" },
  { id: "sand", label: "Sandstorm" },
  { id: "snow", label: "Snow" },
];

// Manual "my attacker currently has status X" toggle - see StatusCondition's
// own doc comment (rules-engine/damageCalculator.ts) for why this is a
// direct user statement rather than a simulated status-infliction mechanic.
const ATTACKER_STATUS_OPTIONS: Array<{ id: StatusCondition; label: string }> = [
  { id: "none", label: "None" },
  { id: "burn", label: "Burn" },
  { id: "paralysis", label: "Paralysis" },
  { id: "poison", label: "Poison" },
  { id: "badly-poisoned", label: "Badly Poisoned" },
  { id: "sleep", label: "Asleep" },
  { id: "frozen", label: "Frozen" },
];

const TERRAIN_OPTIONS: Array<{ id: Terrain; label: string }> = [
  { id: "none", label: "None" },
  { id: "electric", label: "Electric" },
  { id: "grass", label: "Grassy" },
  { id: "psychic", label: "Psychic" },
  { id: "misty", label: "Misty" },
];

const SCREENS_OPTIONS: Array<{ id: Screens; label: string }> = [
  { id: "none", label: "None" },
  { id: "reflect", label: "Reflect" },
  { id: "light-screen", label: "Light Screen" },
  { id: "aurora-veil", label: "Aurora Veil" },
];

interface WeatherSuggestion {
  weather: Weather;
  label: string;
}

interface FieldConditionsCardProps {
  weather: Weather;
  onWeatherChange: (weather: Weather) => void;
  terrain: Terrain;
  onTerrainChange: (terrain: Terrain) => void;
  screens: Screens;
  onScreensChange: (screens: Screens) => void;
  isCriticalHit: boolean;
  onCriticalHitChange: (isCriticalHit: boolean) => void;
  isSpreadMove: boolean;
  onSpreadMoveChange: (isSpreadMove: boolean) => void;
  attackerStatus: StatusCondition;
  onAttackerStatusChange: (status: StatusCondition) => void;
  defenderStatus: StatusCondition;
  onDefenderStatusChange: (status: StatusCondition) => void;
  attackerFireBoostActive: boolean;
  onAttackerFireBoostActiveChange: (value: boolean) => void;
  defenderHasSubstitute: boolean;
  onDefenderHasSubstituteChange: (value: boolean) => void;
  defenderAllyHasFriendGuard: boolean;
  onDefenderAllyHasFriendGuardChange: (value: boolean) => void;
  weatherSuggestion?: WeatherSuggestion | null;
}

export function FieldConditionsCard({
  weather,
  onWeatherChange,
  terrain,
  onTerrainChange,
  screens,
  onScreensChange,
  isCriticalHit,
  onCriticalHitChange,
  isSpreadMove,
  onSpreadMoveChange,
  attackerStatus,
  onAttackerStatusChange,
  defenderStatus,
  onDefenderStatusChange,
  attackerFireBoostActive,
  onAttackerFireBoostActiveChange,
  defenderHasSubstitute,
  onDefenderHasSubstituteChange,
  defenderAllyHasFriendGuard,
  onDefenderAllyHasFriendGuardChange,
  weatherSuggestion,
}: FieldConditionsCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Field conditions</Text>
      <ChipRow
        label="Weather"
        options={WEATHER_OPTIONS}
        selectedId={weather}
        getId={(o) => o.id}
        getLabel={(o) => o.label}
        onSelect={(id) => onWeatherChange((id as Weather) ?? "none")}
        wrap
      />
      {weatherSuggestion && weatherSuggestion.weather !== weather && (
        <Pressable
          style={styles.suggestion}
          onPress={() => onWeatherChange(weatherSuggestion.weather)}
          accessibilityRole="button"
          accessibilityLabel={`Apply ${weatherSuggestion.label} weather`}
        >
          <Text style={styles.suggestionText}>
            {weatherSuggestion.label} would set this on switch-in - tap to apply
          </Text>
        </Pressable>
      )}
      <ChipRow
        label="Terrain"
        options={TERRAIN_OPTIONS}
        selectedId={terrain}
        getId={(o) => o.id}
        getLabel={(o) => o.label}
        onSelect={(id) => onTerrainChange((id as Terrain) ?? "none")}
        wrap
      />
      <ChipRow
        label="Screens (defender's side)"
        options={SCREENS_OPTIONS}
        selectedId={screens}
        getId={(o) => o.id}
        getLabel={(o) => o.label}
        onSelect={(id) => onScreensChange((id as Screens) ?? "none")}
        wrap
      />
      <ChipRow
        label="Attacker status"
        options={ATTACKER_STATUS_OPTIONS}
        selectedId={attackerStatus}
        getId={(o) => o.id}
        getLabel={(o) => o.label}
        onSelect={(id) => onAttackerStatusChange((id as StatusCondition) ?? "none")}
        wrap
        note="Burn halves physical damage; any status boosts Guts-style abilities - unless the attacker's own ability negates it."
      />
      <ChipRow
        label="Defender status"
        options={ATTACKER_STATUS_OPTIONS}
        selectedId={defenderStatus}
        getId={(o) => o.id}
        getLabel={(o) => o.label}
        onSelect={(id) => onDefenderStatusChange((id as StatusCondition) ?? "none")}
        wrap
        note="Status-dependent defensive abilities (e.g. Marvel Scale) key off this."
      />
      <View style={styles.toggleRow}>
        <Pressable
          style={[styles.toggle, attackerFireBoostActive && styles.toggleActive]}
          onPress={() => onAttackerFireBoostActiveChange(!attackerFireBoostActive)}
          accessibilityRole="switch"
          accessibilityLabel="Attacker's Flash Fire boost active"
          aria-checked={attackerFireBoostActive}
        >
          <Text style={[styles.toggleText, attackerFireBoostActive && styles.toggleTextActive]}>
            Attacker's Fire Boost active
          </Text>
        </Pressable>
        <Pressable
          style={[styles.toggle, defenderHasSubstitute && styles.toggleActive]}
          onPress={() => onDefenderHasSubstituteChange(!defenderHasSubstitute)}
          accessibilityRole="switch"
          accessibilityLabel="Defender has a Substitute up"
          aria-checked={defenderHasSubstitute}
        >
          <Text style={[styles.toggleText, defenderHasSubstitute && styles.toggleTextActive]}>
            Defender has Substitute
          </Text>
        </Pressable>
        <Pressable
          style={[styles.toggle, defenderAllyHasFriendGuard && styles.toggleActive]}
          onPress={() => onDefenderAllyHasFriendGuardChange(!defenderAllyHasFriendGuard)}
          accessibilityRole="switch"
          accessibilityLabel="Defender's doubles partner has Friend Guard"
          aria-checked={defenderAllyHasFriendGuard}
        >
          <Text style={[styles.toggleText, defenderAllyHasFriendGuard && styles.toggleTextActive]}>
            Defender's ally has Friend Guard
          </Text>
        </Pressable>
      </View>
      <Text style={styles.note}>
        Flash Fire's boost persists even after Mega Evolution changes the ability - toggle it directly rather than
        picking Flash Fire as the current ability.
      </Text>
      <View style={styles.toggleRow}>
        <Pressable
          style={[styles.toggle, isCriticalHit && styles.toggleActive]}
          onPress={() => onCriticalHitChange(!isCriticalHit)}
          accessibilityRole="switch"
          accessibilityLabel="Critical hit"
          aria-checked={isCriticalHit}
        >
          <Text style={[styles.toggleText, isCriticalHit && styles.toggleTextActive]}>Critical hit</Text>
        </Pressable>
        <Pressable
          style={[styles.toggle, isSpreadMove && styles.toggleActive]}
          onPress={() => onSpreadMoveChange(!isSpreadMove)}
          accessibilityRole="switch"
          accessibilityLabel="Spread move (hit 2+ targets)"
          aria-checked={isSpreadMove}
        >
          <Text style={[styles.toggleText, isSpreadMove && styles.toggleTextActive]}>Spread move (hit 2+ targets)</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: elementalColors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: elementalColors.border,
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: { fontSize: 15, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text, marginBottom: 12 },
  toggleRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  toggle: {
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.md,
    backgroundColor: elementalColors.raisedSurface,
    borderWidth: 1,
    borderColor: elementalColors.border,
    marginBottom: 8,
  },
  toggleActive: { backgroundColor: elementalColors.primary, borderColor: elementalColors.primary },
  toggleText: { fontSize: 13, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.text },
  toggleTextActive: { color: elementalColors.onPrimary },
  suggestion: { paddingVertical: 6, marginBottom: 8 },
  suggestionText: { fontSize: 12, color: elementalColors.primary, fontWeight: "600", fontFamily: fontFamily.semiBold },
  note: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textFaint, marginBottom: 8 },
});
