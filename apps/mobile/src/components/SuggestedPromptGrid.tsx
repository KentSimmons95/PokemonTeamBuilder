// AI Assistant welcome state's suggested-prompt grid (UI_UX_Redesign.txt
// §8; ARCHITECTURE.md §72). Only 4 of the brief's 5 candidate prompts have
// a real backing tool ("Matchup analysis" has none - no opposing-team tool
// exists, per this session's audit of apps/server/src/tools) - a 2x2 grid
// fits exactly 4 with no scroll and no leftover cell, per the user's
// choice over a horizontal scroller or vertical list. Each card fires a
// real sendMessage call with real question text, not a canned response.
import Feather from "@expo/vector-icons/Feather";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, radius, spacing } from "../constants/elementalTheme";

interface SuggestedPrompt {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  message: string;
}

const PROMPTS: SuggestedPrompt[] = [
  {
    icon: "shield",
    label: "Type coverage",
    message: "What's this team's type coverage? Where are the biggest gaps?",
  },
  {
    icon: "zap",
    label: "Speed tiers",
    message: "Show this team's speed tiers.",
  },
  {
    icon: "check-circle",
    label: "Team legality",
    message: "Is this team legal for the current regulation?",
  },
  {
    icon: "book-open",
    label: "Learnsets",
    message: "What moves are available to each Pokémon on this team?",
  },
];

export function SuggestedPromptGrid({ onSelect }: { onSelect: (message: string) => void }) {
  return (
    <View style={styles.grid}>
      {PROMPTS.map((prompt) => (
        <Pressable
          key={prompt.label}
          style={styles.card}
          onPress={() => onSelect(prompt.message)}
          accessibilityRole="button"
          accessibilityLabel={prompt.label}
        >
          <Feather name={prompt.icon} size={20} color={elementalColors.primary} />
          <Text style={styles.label}>{prompt.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  card: {
    flexBasis: "47%",
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: elementalColors.surface,
    borderWidth: 1,
    borderColor: elementalColors.border,
  },
  label: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text, textAlign: "center" },
});
