// Placeholder destination only - the real AI Assistant screen (calling
// apps/server's existing read-only agent tools) is Phase C of the
// roadmap in ARCHITECTURE.md §33, gated on deciding where apps/server
// runs for phone testing. This exists now so the 5-destination nav is
// complete and honest about what's not built yet, rather than omitting
// the tab or silently linking it to something unfinished.
import { StyleSheet, Text, View } from "react-native";
import { AppShell } from "../src/components/AppShell";
import { colors, spacing } from "../src/constants/theme";

export default function AssistantPlaceholderScreen() {
  return (
    <AppShell active="assistant">
      <View style={styles.container}>
        <Text style={styles.title}>AI Assistant is coming soon</Text>
        <Text style={styles.body}>
          A conversational assistant that proposes reviewable team changes - backed by a deterministic rules
          engine, never writing directly to a saved team - is planned next. It needs a decision on where the
          backend runs for phone testing before it can be wired in here.
        </Text>
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg, gap: spacing.md },
  title: { fontSize: 17, fontWeight: "700", color: colors.textPrimary },
  body: { fontSize: 14, color: colors.textSecondary, lineHeight: 20 },
});
