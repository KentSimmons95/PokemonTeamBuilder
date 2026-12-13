// AI Assistant screen's active-team card (UI_UX_Redesign.txt §8;
// ARCHITECTURE.md §72) - modeled directly on TeamCard.tsx's existing
// topRow (name + ValidityBadge) + spriteRow (6x type-tinted
// PokemonPortrait) pattern rather than inventing a new team summary
// layout, with Dropdown added as the team selector per the user's choice
// to keep Dropdown over a new horizontal team-card scroller. `compact`
// drops the portrait row and badge once a conversation has started, so
// chat content gets priority (the brief's own instruction), while the
// team name + selector stay reachable at all times.
import type { Team } from "@pokemon-champions/schemas";
import { StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, radius, spacing } from "../constants/elementalTheme";
import { POKEMON_ICON_SPRITES } from "../constants/sprites";
import { FORMS_BY_ID } from "../state/lookups";
import { validate } from "../state/validate";
import { Dropdown } from "./Dropdown";
import { PokemonPortrait } from "./PokemonPortrait";
import { ValidityBadge } from "./ValidityBadge";

export interface AssistantTeamCardProps {
  teams: Team[];
  selectedTeam: Team;
  onSelectTeam: (id: string) => void;
  compact: boolean;
}

export function AssistantTeamCard({ teams, selectedTeam, onSelectTeam, compact }: AssistantTeamCardProps) {
  const result = validate(selectedTeam);

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.topRowMain}>
          <Text style={styles.teamName} numberOfLines={1}>
            {selectedTeam.name}
          </Text>
          {!compact && <ValidityBadge result={result} />}
        </View>
        <View style={styles.dropdown}>
          <Dropdown
            label="Team"
            options={teams}
            selectedId={selectedTeam.id}
            getId={(team) => team.id}
            getLabel={(team) => team.name}
            onSelect={(id) => id && onSelectTeam(id)}
            searchable={false}
            compact
          />
        </View>
      </View>

      {!compact && (
        <View style={styles.spriteRow}>
          {selectedTeam.members.map((member, index) => {
            const form = member.formId ? FORMS_BY_ID[member.formId] : undefined;
            const sprite = form ? POKEMON_ICON_SPRITES[form.pokemonId] : undefined;
            return <PokemonPortrait key={index} sprite={sprite} tintType={form?.types[0]} size="md" />;
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    backgroundColor: elementalColors.surface,
    padding: spacing.md,
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
  },
  topRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  topRowMain: { flex: 1, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  teamName: { flexShrink: 1, fontSize: 16, fontWeight: "700", fontFamily: fontFamily.semiBold, color: elementalColors.text },
  dropdown: { width: 160 },
  spriteRow: { flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" },
});
