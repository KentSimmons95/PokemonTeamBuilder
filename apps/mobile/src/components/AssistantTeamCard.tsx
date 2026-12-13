// AI Assistant screen's active-team card (UI_UX_Redesign.txt §8;
// ARCHITECTURE.md §72) - modeled directly on TeamCard.tsx's existing
// topRow (name + ValidityBadge) + RosterGrid roster strip rather than
// inventing a new team summary layout, with Dropdown added as the team
// selector per the user's choice to keep Dropdown over a new horizontal
// team-card scroller. `compact` drops the roster grid and badge once a
// conversation has started, so chat content gets priority (the brief's
// own instruction); a chevron toggle lets the user reopen that context
// without it staying hidden for the rest of the conversation (brief:
// "collapse... with a way to reopen context").
//
// Name and badge/selector are split onto two rows rather than one shared
// row: a long team name sharing a row with both the Valid badge and the
// 160dp-wide selector left too little width at narrow phone sizes and
// forced the name to truncate (e.g. "Exa…") - splitting avoids that
// without needing to shrink the selector or badge.
import type { Team } from "@pokemon-champions/schemas";
import Feather from "@expo/vector-icons/Feather";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, radius, spacing } from "../constants/elementalTheme";
import { validate } from "../state/validate";
import { Dropdown } from "./Dropdown";
import { RosterGrid } from "./RosterGrid";
import { ValidityBadge } from "./ValidityBadge";

export interface AssistantTeamCardProps {
  teams: Team[];
  selectedTeam: Team;
  onSelectTeam: (id: string) => void;
  compact: boolean;
}

export function AssistantTeamCard({ teams, selectedTeam, onSelectTeam, compact }: AssistantTeamCardProps) {
  const result = validate(selectedTeam);
  const [expanded, setExpanded] = useState(false);
  const showDetails = !compact || expanded;

  return (
    <View style={styles.card}>
      <View style={styles.nameRow}>
        <Text style={styles.teamName} numberOfLines={1}>
          {selectedTeam.name}
        </Text>
        {compact && (
          <Pressable
            onPress={() => setExpanded((prev) => !prev)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={expanded ? "Hide team details" : "Show team details"}
          >
            <Feather name={expanded ? "chevron-up" : "chevron-down"} size={18} color={elementalColors.textMuted} />
          </Pressable>
        )}
      </View>

      <View style={styles.metaRow}>
        {showDetails && <ValidityBadge result={result} />}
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

      {showDetails && <RosterGrid members={selectedTeam.members} />}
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
  nameRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  teamName: { flexShrink: 1, fontSize: 16, fontWeight: "700", fontFamily: fontFamily.semiBold, color: elementalColors.text },
  metaRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.md },
  dropdown: { width: 160 },
});
