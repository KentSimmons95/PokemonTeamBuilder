import { useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, View } from "react-native";
import { ChipRow } from "../src/components/ChipRow";
import { ResponsiveScreen } from "../src/components/ResponsiveScreen";
import { colors, radius, spacing } from "../src/constants/theme";
import {
  MECHANICS_CATEGORY_LABELS,
  MECHANICS_FACTS,
  type MechanicsCategory,
  type VerificationTier,
} from "../src/state/mechanicsReference";

const TIER_LABEL: Record<VerificationTier, string> = {
  modeled: "Modeled in this app",
  corroborated: "Corroborated, not re-verified",
  unverified: "Not yet verified for Champions",
};

const TIER_COLOR: Record<VerificationTier, string> = {
  modeled: colors.success,
  corroborated: colors.warning,
  unverified: colors.textMuted,
};

const CATEGORY_OPTIONS = Object.entries(MECHANICS_CATEGORY_LABELS).map(([id, label]) => ({ id, label }));

export default function MechanicsReferenceScreen() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<MechanicsCategory | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MECHANICS_FACTS.filter((fact) => {
      if (category && fact.category !== category) return false;
      if (q && !fact.title.toLowerCase().includes(q) && !fact.body.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [query, category]);

  return (
    <ResponsiveScreen maxWidth={760}>
    <View style={styles.container}>
      <View style={styles.filters}>
        <TextInput
          style={styles.search}
          placeholder="Search mechanics…"
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
        />
        <ChipRow
          label="Category"
          options={CATEGORY_OPTIONS}
          selectedId={category}
          getId={(o) => o.id}
          getLabel={(o) => o.label}
          allowNone
          noneLabel="All"
          onSelect={(id) => setCategory(id as MechanicsCategory | null)}
        />
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(fact) => fact.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item: fact }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.categoryLabel}>{MECHANICS_CATEGORY_LABELS[fact.category]}</Text>
              <View style={[styles.tierBadge, { backgroundColor: TIER_COLOR[fact.tier] }]}>
                <Text style={styles.tierBadgeText}>{TIER_LABEL[fact.tier]}</Text>
              </View>
            </View>
            <Text style={styles.title}>{fact.title}</Text>
            <Text style={styles.body}>{fact.body}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No mechanics match.</Text>}
      />
    </View>
    </ResponsiveScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  filters: { padding: spacing.lg, paddingBottom: 4, gap: spacing.sm },
  search: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: colors.textPrimary,
  },
  listContent: { paddingHorizontal: spacing.lg, paddingBottom: 24, gap: spacing.sm },
  card: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    padding: spacing.md,
    gap: 6,
  },
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  categoryLabel: { fontSize: 11, fontWeight: "700", color: colors.textSecondary, textTransform: "uppercase" },
  tierBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.pill },
  tierBadgeText: { fontSize: 10, fontWeight: "700", color: colors.onPrimary },
  title: { fontSize: 14, fontWeight: "700", color: colors.textPrimary },
  body: { fontSize: 12, color: colors.textSecondary, lineHeight: 17 },
  empty: { textAlign: "center", color: colors.textMuted, marginTop: 40 },
});
