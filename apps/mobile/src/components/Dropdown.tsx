import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

// Generic modal-backed select: a single-line trigger that opens a searchable,
// optionally-grouped option list. Replaces ChipRow's horizontal-scroll-of-
// chips UX for fields with too many options to scan sideways (species, moves).
export function Dropdown<T>({
  label,
  options,
  selectedId,
  getId,
  getLabel,
  onSelect,
  allowNone,
  noneLabel = "None",
  note,
  placeholder = "Select…",
  searchable = true,
  groupBy,
  groupOrder,
  getAccentColor,
  renderBadge,
  trailingAccessory,
}: {
  label: string;
  options: T[];
  selectedId: string | null;
  getId: (option: T) => string;
  getLabel: (option: T) => string;
  onSelect: (id: string | null) => void;
  allowNone?: boolean;
  noneLabel?: string;
  note?: string;
  placeholder?: string;
  searchable?: boolean;
  groupBy?: (option: T) => string;
  groupOrder?: string[];
  getAccentColor?: (option: T) => string;
  // Extra per-option badge (e.g. a move's category pill) shown after the
  // accent-color swatch, in both the trigger and each option row. Separate
  // from getAccentColor since an option can have both (type color + a
  // differently-colored category badge are independent properties).
  renderBadge?: (option: T) => ReactNode;
  trailingAccessory?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selected = options.find((option) => getId(option) === selectedId);
  const triggerLabel = selected ? getLabel(selected) : selectedId === null && allowNone ? noneLabel : placeholder;

  const filtered = useMemo(() => {
    if (!query.trim()) return options;
    const q = query.trim().toLowerCase();
    return options.filter((option) => getLabel(option).toLowerCase().includes(q));
  }, [options, query, getLabel]);

  const groups = useMemo(() => {
    if (!groupBy) return [{ key: null, items: filtered }];
    const byKey = new Map<string, T[]>();
    for (const option of filtered) {
      const key = groupBy(option);
      const list = byKey.get(key);
      if (list) list.push(option);
      else byKey.set(key, [option]);
    }
    const keys = groupOrder ? groupOrder.filter((key) => byKey.has(key)) : [...byKey.keys()].sort();
    return keys.map((key) => ({ key, items: byKey.get(key)! }));
  }, [filtered, groupBy, groupOrder]);

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  return (
    <View style={styles.section}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.triggerRow}>
        <Pressable style={[styles.trigger, styles.triggerFlex]} onPress={() => setOpen(true)}>
          <View style={styles.triggerLabelRow}>
            {selected && getAccentColor && (
              <View style={[styles.swatch, { backgroundColor: getAccentColor(selected) }]} />
            )}
            <Text style={[styles.triggerText, !selected && !(selectedId === null && allowNone) && styles.placeholder]}>
              {triggerLabel}
            </Text>
            {selected && renderBadge && renderBadge(selected)}
          </View>
          <Text style={styles.chevron}>▾</Text>
        </Pressable>
        {trailingAccessory}
      </View>
      {note && <Text style={styles.note}>{note}</Text>}

      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <Pressable style={styles.backdrop} onPress={close}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <Text style={styles.sheetTitle}>{label}</Text>
            {searchable && (
              <TextInput
                style={styles.search}
                placeholder="Search…"
                value={query}
                onChangeText={setQuery}
                autoCorrect={false}
              />
            )}
            <ScrollView style={styles.list} keyboardShouldPersistTaps="handled">
              {allowNone && (
                <Pressable
                  style={[styles.option, selectedId === null && styles.optionSelected]}
                  onPress={() => {
                    onSelect(null);
                    close();
                  }}
                >
                  <Text style={[styles.optionText, selectedId === null && styles.optionTextSelected]}>
                    {noneLabel}
                  </Text>
                </Pressable>
              )}
              {groups.map((group) => (
                <View key={group.key ?? "__flat__"}>
                  {group.key && (
                    <Text
                      style={[
                        styles.groupHeader,
                        getAccentColor && { color: getAccentColor(group.items[0]) },
                      ]}
                    >
                      {group.key}
                    </Text>
                  )}
                  {group.items.map((option) => {
                    const id = getId(option);
                    const isSelected = id === selectedId;
                    return (
                      <Pressable
                        key={id}
                        style={[styles.option, isSelected && styles.optionSelected]}
                        onPress={() => {
                          onSelect(id);
                          close();
                        }}
                      >
                        {getAccentColor && (
                          <View style={[styles.swatch, { backgroundColor: getAccentColor(option) }]} />
                        )}
                        <Text style={[styles.optionText, styles.optionTextFlex, isSelected && styles.optionTextSelected]}>
                          {getLabel(option)}
                        </Text>
                        {renderBadge && renderBadge(option)}
                      </Pressable>
                    );
                  })}
                </View>
              ))}
              {filtered.length === 0 && <Text style={styles.empty}>No matches.</Text>}
            </ScrollView>
            <Pressable style={styles.closeButton} onPress={close}>
              <Text style={styles.closeButtonText}>Close</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: "700", color: "#444", marginBottom: 6 },
  note: { fontSize: 11, color: "#999", marginTop: 4 },
  triggerRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
  },
  triggerFlex: { flex: 1 },
  triggerLabelRow: { flexDirection: "row", alignItems: "center", flex: 1 },
  triggerText: { fontSize: 14, color: "#222", fontWeight: "600" },
  swatch: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  placeholder: { color: "#999", fontWeight: "400" },
  chevron: { fontSize: 12, color: "#666" },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: "75%",
    padding: 16,
  },
  sheetTitle: { fontSize: 15, fontWeight: "700", marginBottom: 8, color: "#222" },
  search: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    marginBottom: 8,
  },
  list: { flexGrow: 0 },
  groupHeader: {
    fontSize: 12,
    fontWeight: "700",
    color: "#888",
    textTransform: "uppercase",
    paddingTop: 10,
    paddingBottom: 4,
  },
  option: { flexDirection: "row", alignItems: "center", paddingVertical: 10, paddingHorizontal: 8, borderRadius: 6 },
  optionSelected: { backgroundColor: "#e3f2fd" },
  optionText: { fontSize: 14, color: "#222" },
  optionTextFlex: { flex: 1 },
  optionTextSelected: { color: "#1976d2", fontWeight: "700" },
  empty: { textAlign: "center", color: "#999", paddingVertical: 20 },
  closeButton: { marginTop: 10, alignItems: "center", paddingVertical: 10 },
  closeButtonText: { fontSize: 14, fontWeight: "600", color: "#1976d2" },
});
