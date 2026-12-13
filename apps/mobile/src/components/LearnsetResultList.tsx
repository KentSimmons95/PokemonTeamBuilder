// Renders a get_learnset tool result as a compact move list (ARCHITECTURE.md
// §72), reusing TypeBadgeRow (single-type) and CategoryBadge rather than a
// text wall of move names for the "Learnsets" suggested prompt.
import type { MoveCategory } from "@pokemon-champions/schemas";
import { StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, radius, spacing } from "../constants/elementalTheme";
import type { PokemonType } from "@pokemon-champions/schemas";
import { CategoryBadge } from "./CategoryBadge";
import { TypeBadgeRow } from "./TypeBadge";

interface LearnsetMove {
  moveId: string;
  name: string;
  type?: PokemonType;
  category?: MoveCategory;
  power?: number | null;
}

interface LearnsetResult {
  formName: string;
  moves: LearnsetMove[];
}

function isLearnsetResult(value: unknown): value is LearnsetResult {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return typeof candidate.formName === "string" && Array.isArray(candidate.moves);
}

export function LearnsetResultList({ result }: { result: unknown }) {
  if (!isLearnsetResult(result)) return null;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{result.formName}'s learnset</Text>
      <View style={styles.list}>
        {result.moves.map((move) => (
          <View key={move.moveId} style={styles.row}>
            <Text style={styles.name} numberOfLines={1}>
              {move.name}
            </Text>
            {move.type && <TypeBadgeRow types={[move.type]} size="sm" />}
            {move.category && <CategoryBadge category={move.category} size="sm" />}
            <Text style={styles.power}>{move.power ?? "—"}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: elementalColors.raisedSurface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: elementalColors.border,
    padding: spacing.md,
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  title: { fontSize: 12, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted },
  list: { gap: 6 },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  name: { flex: 1, fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.text },
  power: { width: 24, fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textMuted, textAlign: "right" },
});
