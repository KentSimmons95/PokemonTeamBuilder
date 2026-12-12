import { StyleSheet, Text, View } from "react-native";
import { fontFamily } from "../constants/elementalTheme";

// Deliberately not a general Markdown renderer (no library dependency, per
// this app's existing "no UI library" convention) - just the two things the
// AI assistant's replies actually use: **bold** spans and "- "/"1. " list
// lines. Anything else (headers, links, code blocks) renders as plain text.
function renderInline(line: string, keyPrefix: string) {
  const parts = line.split("**");
  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <Text key={`${keyPrefix}-${index}`} style={styles.bold}>
        {part}
      </Text>
    ) : (
      <Text key={`${keyPrefix}-${index}`}>{part}</Text>
    ),
  );
}

const BULLET_PATTERN = /^[-*]\s+/;
const ORDERED_PATTERN = /^\d+\.\s+/;

export function MarkdownText({ text, style }: { text: string; style?: object }) {
  const lines = text.split("\n");
  return (
    <View>
      {lines.map((line, index) => {
        if (line.trim() === "") return <View key={index} style={styles.blankLine} />;
        const bulletMatch = line.match(BULLET_PATTERN);
        const orderedMatch = line.match(ORDERED_PATTERN);
        if (bulletMatch || orderedMatch) {
          const marker = bulletMatch ? "•" : orderedMatch![0].trim();
          const content = line.slice((bulletMatch ?? orderedMatch)![0].length);
          return (
            <View key={index} style={styles.listRow}>
              <Text style={[styles.text, style, styles.marker]}>{marker}</Text>
              <Text style={[styles.text, style, styles.listContent]}>{renderInline(content, String(index))}</Text>
            </View>
          );
        }
        return (
          <Text key={index} style={[styles.text, style]}>
            {renderInline(line, String(index))}
          </Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 14, lineHeight: 20, fontFamily: fontFamily.regular },
  bold: { fontWeight: "700", fontFamily: fontFamily.bold },
  blankLine: { height: 8 },
  listRow: { flexDirection: "row", gap: 6 },
  marker: { width: 16 },
  listContent: { flex: 1 },
});
