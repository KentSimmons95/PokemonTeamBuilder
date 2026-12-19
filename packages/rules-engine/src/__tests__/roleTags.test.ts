import type { TeamMember } from "@pokemon-champions/schemas";
import { describe, expect, it } from "vitest";
import { getMemberRoleTags } from "../roleTags.js";

function member(overrides: Partial<TeamMember>): Pick<TeamMember, "moveIds" | "abilityId"> {
  return { moveIds: [], abilityId: null, ...overrides };
}

describe("getMemberRoleTags", () => {
  it("tags a move by id (Fake Out -> priority-pressure)", () => {
    expect(getMemberRoleTags(member({ moveIds: ["fake-out"] }))).toEqual(["priority-pressure"]);
  });

  it("tags an ability by id (Intimidate -> intimidate-pressure)", () => {
    expect(getMemberRoleTags(member({ abilityId: "intimidate" }))).toEqual(["intimidate-pressure"]);
  });

  it("unions tags from multiple moves and an ability, de-duplicated", () => {
    const tags = getMemberRoleTags(
      member({ moveIds: ["tailwind", "trick-room", "protect"], abilityId: "prankster" }),
    );
    expect(new Set(tags)).toEqual(new Set(["speed-control", "support", "priority-support"]));
    expect(tags.length).toBe(3);
  });

  it("returns an empty array for untagged moves/abilities", () => {
    expect(getMemberRoleTags(member({ moveIds: ["earthquake"], abilityId: "rough-skin" }))).toEqual([]);
  });

  it("ignores unknown/null ids rather than throwing", () => {
    expect(getMemberRoleTags(member({ moveIds: ["no-such-move"], abilityId: null }))).toEqual([]);
    expect(() => getMemberRoleTags(member({ abilityId: "no-such-ability" }))).not.toThrow();
  });
});
