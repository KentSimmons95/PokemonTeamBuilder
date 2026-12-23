import { ABILITY_FIXTURE } from "@pokemon-champions/data";
import { describe, expect, it } from "vitest";
import { ABILITY_COVERAGE, ABILITY_COVERAGE_BY_ID } from "../abilityCoverage.js";

// The registry is a hand/script-assembled audit (see ARCHITECTURE.md), not
// derived live from ABILITY_FIXTURE - these guard against it silently
// drifting out of sync with the real seeded ability list (e.g. a future
// re-scrape adding/removing an ability without updating the registry).
describe("ABILITY_COVERAGE", () => {
  it("has exactly one entry per real seeded ability, with no extras", () => {
    const fixtureIds = new Set(ABILITY_FIXTURE.map((a) => a.id));
    const coverageIds = new Set(ABILITY_COVERAGE.map((e) => e.id));

    const missingFromCoverage = [...fixtureIds].filter((id) => !coverageIds.has(id));
    const extraInCoverage = [...coverageIds].filter((id) => !fixtureIds.has(id));

    expect(missingFromCoverage).toEqual([]);
    expect(extraInCoverage).toEqual([]);
    expect(ABILITY_COVERAGE.length).toBe(ABILITY_FIXTURE.length);
  });

  it("has no duplicate ids", () => {
    const ids = ABILITY_COVERAGE.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every non-native entry has an explanatory note", () => {
    const missingNotes = ABILITY_COVERAGE.filter((e) => e.support !== "native" && !e.note);
    expect(missingNotes.map((e) => e.id)).toEqual([]);
  });

  it("ABILITY_COVERAGE_BY_ID is a correct index of ABILITY_COVERAGE", () => {
    expect(ABILITY_COVERAGE_BY_ID.size).toBe(ABILITY_COVERAGE.length);
    for (const entry of ABILITY_COVERAGE) {
      expect(ABILITY_COVERAGE_BY_ID.get(entry.id)).toEqual(entry);
    }
  });

  it("the confirmed custom-build gaps are classified custom or partial, not native", () => {
    for (const id of ["stalwart", "spicy-spray", "sturdy", "disguise"]) {
      expect(ABILITY_COVERAGE_BY_ID.get(id)?.support).toBe("custom");
    }
    expect(ABILITY_COVERAGE_BY_ID.get("eelevate")?.support).toBe("partial");
  });

  it("regression guard: Special Order and Intimidate are native, not custom", () => {
    // The exact mistake this audit caught and corrected (see
    // ARCHITECTURE.md's "Corrections" section) - a future change
    // mis-classifying these back to "custom" would risk double-applying
    // their automatic entry-boost effects.
    expect(ABILITY_COVERAGE_BY_ID.get("special-order")?.support).toBe("native");
    expect(ABILITY_COVERAGE_BY_ID.get("intimidate")?.support).toBe("native");
  });
});
