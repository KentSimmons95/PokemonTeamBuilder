import type { ValidationIssue } from "@pokemon-champions/schemas";

// Picks out the issues from a validateStrategyContent() ValidationResult
// that belong to one specific entry (e.g. ["leadCombinations", 0]) - path
// is a prefix match, so a nested issue (e.g.
// ["leadCombinations", 0, "leadMembers", 1, "buildFingerprint"]) is still
// attributed to its parent entry for display purposes.
export function issuesForPath(issues: ValidationIssue[], prefix: Array<string | number>): ValidationIssue[] {
  return issues.filter((issue) => prefix.every((segment, i) => issue.path[i] === segment));
}

const INVALID_REFERENCE_CODES = new Set([
  "invalid-member-reference",
  "stale-member-reference",
  "wrong-brought-count",
  "duplicate-member-in-combination",
  "invalid-planned-mega",
  "ambiguous-mega-evolution",
  "contingency-references-benched-member",
]);

export function hasInvalidReference(issues: ValidationIssue[]): boolean {
  return issues.some((issue) => INVALID_REFERENCE_CODES.has(issue.code));
}

export function hasStaleBuildWarning(issues: ValidationIssue[]): boolean {
  return issues.some((issue) => issue.code === "build-changed-since-strategy");
}

export function humanizeSlug(value: string): string {
  return value
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => word[0]!.toUpperCase() + word.slice(1))
    .join(" ");
}
