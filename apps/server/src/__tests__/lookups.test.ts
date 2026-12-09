import { describe, expect, it } from "vitest";
import {
  ABILITIES_BY_ID,
  DEFAULT_REGULATION,
  FORMS_BY_ID,
  FORMS_BY_POKEMON_ID,
  ITEMS_BY_ID,
  LEARNSETS_BY_FORM_ID,
  MOVES_BY_ID,
  POKEMON_BY_ID,
} from "../lookups.js";

describe("lookups", () => {
  it("indexes every fixture by id", () => {
    expect(Object.keys(POKEMON_BY_ID).length).toBeGreaterThan(0);
    expect(Object.keys(FORMS_BY_ID).length).toBeGreaterThan(0);
    expect(Object.keys(ABILITIES_BY_ID).length).toBeGreaterThan(0);
    expect(Object.keys(ITEMS_BY_ID).length).toBeGreaterThan(0);
    expect(Object.keys(MOVES_BY_ID).length).toBeGreaterThan(0);
  });

  it("groups forms by their owning Pokemon", () => {
    const garchomp = Object.values(POKEMON_BY_ID).find((p) => p.id === "garchomp");
    expect(garchomp).toBeDefined();
    expect(FORMS_BY_POKEMON_ID["garchomp"]?.length).toBeGreaterThan(0);
  });

  it("picks a default regulation with a learnset for at least one of its own forms", () => {
    expect(DEFAULT_REGULATION).toBeDefined();
    const someFormId = Object.keys(FORMS_BY_ID)[0];
    expect(LEARNSETS_BY_FORM_ID[someFormId as string]).toBeDefined();
  });
});
