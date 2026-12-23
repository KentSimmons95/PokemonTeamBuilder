import type { MoveCategory } from "@pokemon-champions/schemas";

// Category colors/abbreviations are a visual convenience (like TYPE_COLORS),
// not game data - no provenance tracking needed. Distinct from type: a move
// has both a type (Fire, Water, ...) and a category (how it deals damage,
// or that it doesn't), shown side by side rather than one implying the other.
export const MOVE_CATEGORY_COLORS: Record<MoveCategory, string> = {
  physical: "#C92112",
  special: "#4A90D9",
  status: "#8C888C",
};

export const MOVE_CATEGORY_LABELS: Record<MoveCategory, string> = {
  physical: "Physical",
  special: "Special",
  status: "Status",
};
