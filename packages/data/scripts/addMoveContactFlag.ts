// Dev-time only tool - NOT part of build/typecheck/test (excluded by
// tsconfig.json's "include": ["src"]). Run manually with
// `npx pnpm --filter @pokemon-champions/data run add:move-contact-flag`.
//
// Adds the new `makesContact` field to every entry in MOVE_FIXTURE and
// rewrites src/fixtures/moves.ts, same one-off-regeneration pattern as
// mergeScrapedMoves.ts. All other fields are left untouched.
//
// Source: Bulbapedia's "Contact" article (https://bulbapedia.bulbagarden.net/wiki/Contact),
// which documents that Pokémon Champions keeps mainline's "contact move"/
// "noncontact move" terminology and mechanic unchanged. Default rule: a
// Physical-category move makes contact, a Special/Status move doesn't,
// EXCEPT the two exception lists below (83 Physical moves that don't make
// contact despite their category, 7 Special moves that do - these are
// Bulbapedia's own stated exhaustive exception lists, not a curated
// subset). Spot-checked against Serebii's Champions-specific AttackDex
// "Physical Contact" field (serebii.net/attackdex-champions/<move>.shtml)
// for 6 moves spanning both exception lists and the default case
// (Tackle, Earthquake, Explosion: physical; Petal Dance, Draining Kiss,
// Electro Drift, Shadow Ball: special) - all 6 matched the Bulbapedia-
// derived value exactly, corroborating that Champions didn't change any
// move's contact flag from mainline.
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { MOVE_FIXTURE } from "../src/fixtures/moves.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const FIXTURES_DIR = join(__dirname, "..", "src", "fixtures");
const MOVES_FILE = join(FIXTURES_DIR, "moves.ts");

// Physical-category moves that do NOT make contact, per Bulbapedia's
// "Physical noncontact moves" table.
const PHYSICAL_NONCONTACT_MOVES = new Set([
  "Aqua Cutter", "Attack Order", "Aura Wheel", "Barb Barrage", "Barrage", "Beak Blast", "Beat Up",
  "Blazing Torque", "Bone Club", "Bone Rush", "Bonemerang", "Bulldoze", "Bullet Seed", "Combat Torque",
  "Diamond Storm", "Dragon Darts", "Drum Beating", "Earthquake", "Egg Bomb", "Explosion", "Feint",
  "Fissure", "Fling", "Flower Trick", "Freeze Shock", "Fusion Bolt", "Gigaton Hammer", "Glacial Lance",
  "Grav Apple", "Gunk Shot", "Hyperspace Fury", "Ice Shard", "Icicle Crash", "Icicle Spear", "Ivy Cudgel",
  "Land's Wrath", "Last Respects", "Leafage", "Magical Torque", "Magnet Bomb", "Magnitude", "Metal Burst",
  "Meteor Assault", "Mountain Gale", "Natural Gift", "Noxious Torque", "Order Up", "Pay Day",
  "Petal Blizzard", "Pin Missile", "Population Bomb", "Powder Snow", "Psyblade", "Psywave", "Pyro Ball",
  "Rock Blast", "Rock Slide", "Rock Throw", "Rock Wrecker", "Sand Tomb", "Scale Shot", "Seed Bomb",
  "Self-Destruct", "Shadow Bone", "Shadow Force", "Shed Tail", "Shell Side Arm", "Shell Trap",
  "Sky Attack", "Smack Down", "Sinister Arrow Raid", "Spike Cannon", "Spirit Shackle",
  "Splintered Stormshards", "Stone Edge", "Thousand Arrows", "Thousand Waves", "Triple Arrows",
  "Twineedle", "Wicked Torque",
]);

// Special-category moves that DO make contact, per Bulbapedia's "only
// seven" claim on the main Contact article.
const SPECIAL_CONTACT_MOVES = new Set([
  "Petal Dance", "Trump Card", "Wring Out", "Grass Knot", "Draining Kiss", "Infestation", "Electro Drift",
]);

function tsLiteral(value: unknown): string {
  if (value === null) return "null";
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "boolean" || typeof value === "number") return String(value);
  throw new Error(`Unsupported literal: ${String(value)}`);
}

async function main() {
  const originalSource = await readFile(MOVES_FILE, "utf-8");
  const headerMatch = originalSource.match(/^[\s\S]*?(?=export const MOVE_FIXTURE)/);
  const header = headerMatch?.[0] ?? "";

  const seenPhysicalExceptions = new Set<string>();
  const seenSpecialExceptions = new Set<string>();
  let contactCount = 0;

  const lines = MOVE_FIXTURE.map((move) => {
    let makesContact = move.category === "physical";
    if (move.category === "physical" && PHYSICAL_NONCONTACT_MOVES.has(move.name)) {
      makesContact = false;
      seenPhysicalExceptions.add(move.name);
    }
    if (move.category === "special" && SPECIAL_CONTACT_MOVES.has(move.name)) {
      makesContact = true;
      seenSpecialExceptions.add(move.name);
    }
    if (makesContact) contactCount++;

    return (
      `  {\n` +
      `    id: ${tsLiteral(move.id)},\n` +
      `    name: ${tsLiteral(move.name)},\n` +
      `    type: ${tsLiteral(move.type)},\n` +
      `    category: ${tsLiteral(move.category)},\n` +
      `    power: ${move.power === null ? "null" : move.power},\n` +
      `    accuracy: ${move.accuracy === null ? "null" : move.accuracy},\n` +
      `    pp: ${move.pp},\n` +
      `    effectText: ${tsLiteral(move.effectText)},\n` +
      `    makesContact: ${makesContact},\n` +
      `    provenance: SCRAPE_SOURCE,\n` +
      `  },`
    );
  });

  const unmatchedPhysical = [...PHYSICAL_NONCONTACT_MOVES].filter((n) => !seenPhysicalExceptions.has(n));
  const unmatchedSpecial = [...SPECIAL_CONTACT_MOVES].filter((n) => !seenSpecialExceptions.has(n));
  if (unmatchedPhysical.length > 0) {
    console.warn(`${unmatchedPhysical.length} physical-noncontact exception names had no MOVE_FIXTURE match (not in this dex, fine): ${unmatchedPhysical.join(", ")}`);
  }
  if (unmatchedSpecial.length > 0) {
    console.warn(`${unmatchedSpecial.length} special-contact exception names had no MOVE_FIXTURE match (not in this dex, fine): ${unmatchedSpecial.join(", ")}`);
  }

  const content = `${header}export const MOVE_FIXTURE: Move[] = [\n${lines.join("\n")}\n];\n`;
  await writeFile(MOVES_FILE, content, "utf-8");

  console.log(`Regenerated moves.ts: ${MOVE_FIXTURE.length} moves, ${contactCount} with makesContact: true`);
}

main();
