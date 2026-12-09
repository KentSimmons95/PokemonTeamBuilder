import type { MetaSnapshot, SourceProvenance } from "@pokemon-champions/schemas";

/**
 * Hand-sampled from two completed Limitless-hosted VGC tournaments' public
 * standings + per-player team-list pages (fetched directly, not an
 * aggregator's summary): "Beans VGC! #7 M-D" (117 entrants; top 4 sampled)
 * and "Tartan Takedown 46 - [Champions - Reg M-D]" (47 entrants; top 4
 * sampled) - 8 teams total. Every Pokemon/item/ability/move name below was
 * cross-checked against this project's own (independently, Serebii-sourced)
 * fixtures before being mapped to an id; two sampled teams held Hisuian
 * Arcanine / Alolan Ninetales, which this project's dex doesn't model as
 * distinct forms from their base species - dropped from the snapshot rather
 * than mismapped to the wrong Pokemon. Neither tournament site published EV
 * spreads on its team-list pages, so `MetaSnapshotBuild` has no EV field at
 * all yet (see metaSnapshot.ts in packages/schemas) rather than a guessed
 * one. Indeedee (Female) also has no distinct form in this project's dex
 * (single gender-neutral "indeedee-base") - both sampled Indeedee ♀ entries
 * are mapped to that one form. This is a small, manually-curated, dated
 * sample - not a comprehensive usage statistic - and the Competitive Meta
 * screen presents it that way (sample size + source shown, no win-rate
 * framing), per the brief's "never present ratings as measured win
 * probabilities" rule.
 */
const CURRENT_META_SNAPSHOT_SOURCE: SourceProvenance = {
  sourceUrl: "https://play.limitlesstcg.com/tournament/6b060f48ada8eea1c94d1fd8/standings",
  retrievedAt: "2026-12-09",
  effectiveVersion: "Regulation M-D",
  verified: true,
  notes:
    "Primary: Beans VGC! #7 M-D standings + player team-list pages " +
    "(play.limitlesstcg.com/tournament/6b060f48ada8eea1c94d1fd8), top 4 of " +
    "117 entrants. Also sampled: Tartan Takedown 46 - [Champions - Reg M-D] " +
    "(play.limitlesstcg.com/tournament/6b10b1b2ada8eea1c94d7d1d/standings), " +
    "top 4 of 47 entrants. 8 teams sampled total, by hand, not scraped. " +
    "Hisuian Arcanine and Alolan Ninetales appeared on one sampled team each " +
    "but aren't modeled as distinct forms in this project's dex, so those " +
    "two team slots were dropped rather than mapped to the wrong Pokemon. " +
    "No EV spreads were published on either site's team-list pages.",
};

export const CURRENT_META_SNAPSHOT: MetaSnapshot = {
  id: "2026-12-beans-vgc-7-and-tartan-takedown-46",
  format: "VGC Regulation M-D (Bo3 Swiss, sampled top-cut teams)",
  sampleSize: 8,
  generatedAt: "2026-12-09",
  provenance: CURRENT_META_SNAPSHOT_SOURCE,
  entries: [
    {
      pokemonFormId: "sneasler-base",
      sampleAppearances: 5,
      builds: [
        {
          itemId: "electric-seed",
          abilityId: "unburden",
          statAlignmentId: "adamant",
          moveIds: ["protect", "swords-dance", "close-combat", "dire-claw"],
          seenIn: ["Twexxx — Beans VGC! #7 M-D (1st)"],
        },
        {
          itemId: "grassy-seed",
          abilityId: "unburden",
          statAlignmentId: "adamant",
          moveIds: ["protect", "close-combat", "gunk-shot", "acrobatics"],
          seenIn: ["trashstarqueen — Beans VGC! #7 M-D (2nd)"],
        },
        {
          itemId: "grassy-seed",
          abilityId: "unburden",
          statAlignmentId: "adamant",
          moveIds: ["protect", "fake-out", "acrobatics", "close-combat"],
          seenIn: ["SitrusC — Beans VGC! #7 M-D (3rd)"],
        },
        {
          itemId: "white-herb",
          abilityId: "unburden",
          statAlignmentId: "adamant",
          moveIds: ["close-combat", "gunk-shot", "fake-out", "protect"],
          seenIn: ["Suruga — Beans VGC! #7 M-D (4th)"],
        },
        {
          itemId: "psychic-seed",
          abilityId: "unburden",
          statAlignmentId: "adamant",
          moveIds: ["close-combat", "rock-slide", "protect", "dire-claw"],
          seenIn: ["OshawottMasterPaolo — Tartan Takedown 46 (1st)"],
        },
      ],
    },
    {
      pokemonFormId: "regieleki-base",
      sampleAppearances: 4,
      builds: [
        {
          itemId: "focus-sash",
          abilityId: "transistor",
          statAlignmentId: "timid",
          moveIds: ["protect", "thunderbolt", "electroweb", "volt-switch"],
          seenIn: ["trashstarqueen — Beans VGC! #7 M-D (2nd)", "SitrusC — Beans VGC! #7 M-D (3rd)"],
        },
        {
          itemId: "focus-sash",
          abilityId: "transistor",
          statAlignmentId: "timid",
          moveIds: ["rain-dance", "volt-switch", "electroweb", "protect"],
          seenIn: ["Suruga — Beans VGC! #7 M-D (4th)"],
        },
        {
          itemId: "life-orb",
          abilityId: "transistor",
          statAlignmentId: "rash",
          moveIds: ["thunderbolt", "wild-charge", "volt-switch", "protect"],
          seenIn: ["qwertzu7002 — Tartan Takedown 46 (4th)"],
        },
      ],
    },
    {
      pokemonFormId: "rillaboom-base",
      sampleAppearances: 4,
      builds: [
        {
          itemId: "assault-vest",
          abilityId: "grassy-surge",
          statAlignmentId: "adamant",
          moveIds: ["fake-out", "wood-hammer", "high-horsepower", "grassy-glide"],
          seenIn: [
            "trashstarqueen — Beans VGC! #7 M-D (2nd)",
            "SitrusC — Beans VGC! #7 M-D (3rd)",
            "Vinnamon — Tartan Takedown 46 (3rd)",
          ],
        },
        {
          itemId: "assault-vest",
          abilityId: "grassy-surge",
          statAlignmentId: "adamant",
          moveIds: ["wood-hammer", "u-turn", "grassy-glide", "fake-out"],
          seenIn: ["qwertzu7002 — Tartan Takedown 46 (4th)"],
        },
      ],
    },
    {
      pokemonFormId: "basculegion-base",
      sampleAppearances: 3,
      builds: [
        {
          itemId: "choice-band",
          abilityId: "swift-swim",
          statAlignmentId: "jolly",
          moveIds: ["aqua-jet", "flip-turn", "wave-crash", "last-respects"],
          seenIn: ["Twexxx — Beans VGC! #7 M-D (1st)", "Suruga — Beans VGC! #7 M-D (4th)"],
        },
        {
          itemId: "choice-scarf",
          abilityId: "adaptability",
          statAlignmentId: "jolly",
          moveIds: ["wave-crash", "last-respects", "flip-turn", "aqua-jet"],
          seenIn: ["qwertzu7002 — Tartan Takedown 46 (4th)"],
        },
      ],
    },
    {
      pokemonFormId: "heatran-base",
      sampleAppearances: 2,
      builds: [
        {
          itemId: "shuca-berry",
          abilityId: "flash-fire",
          statAlignmentId: "modest",
          moveIds: ["protect", "heat-wave", "flash-cannon", "earth-power"],
          seenIn: ["trashstarqueen — Beans VGC! #7 M-D (2nd)"],
        },
        {
          itemId: "shuca-berry",
          abilityId: "flash-fire",
          statAlignmentId: "modest",
          moveIds: ["protect", "substitute", "earth-power", "magma-storm"],
          seenIn: ["SitrusC — Beans VGC! #7 M-D (3rd)"],
        },
      ],
    },
    {
      pokemonFormId: "pelipper-base",
      sampleAppearances: 2,
      builds: [
        {
          itemId: "damp-rock",
          abilityId: "drizzle",
          statAlignmentId: "bold",
          moveIds: ["weather-ball", "hurricane", "wide-guard", "tailwind"],
          seenIn: ["Twexxx — Beans VGC! #7 M-D (1st)"],
        },
        {
          itemId: "damp-rock",
          abilityId: "drizzle",
          statAlignmentId: "calm",
          moveIds: ["hurricane", "weather-ball", "tailwind", "wide-guard"],
          seenIn: ["Suruga — Beans VGC! #7 M-D (4th)"],
        },
      ],
    },
    {
      pokemonFormId: "archaludon-base",
      sampleAppearances: 2,
      builds: [
        {
          itemId: "assault-vest",
          abilityId: "stamina",
          statAlignmentId: "calm",
          moveIds: ["electro-shot", "dragon-pulse", "snarl", "flash-cannon"],
          seenIn: ["Twexxx — Beans VGC! #7 M-D (1st)", "Suruga — Beans VGC! #7 M-D (4th)"],
        },
      ],
    },
    {
      pokemonFormId: "golisopod-mega",
      sampleAppearances: 2,
      builds: [
        {
          itemId: "golisopite",
          abilityId: "emergency-exit",
          statAlignmentId: "adamant",
          moveIds: ["protect", "iron-head", "leech-life", "sucker-punch"],
          seenIn: ["Twexxx — Beans VGC! #7 M-D (1st)"],
        },
        {
          itemId: "golisopite",
          abilityId: "emergency-exit",
          statAlignmentId: "adamant",
          moveIds: ["protect", "leech-life", "iron-head", "drill-run"],
          seenIn: ["Suruga — Beans VGC! #7 M-D (4th)"],
        },
      ],
    },
    {
      pokemonFormId: "froslass-mega",
      sampleAppearances: 2,
      builds: [
        {
          itemId: "froslassite",
          abilityId: "cursed-body",
          statAlignmentId: "timid",
          moveIds: ["protect", "blizzard", "shadow-ball", "aurora-veil"],
          seenIn: ["trashstarqueen — Beans VGC! #7 M-D (2nd)", "SitrusC — Beans VGC! #7 M-D (3rd)"],
        },
      ],
    },
    {
      pokemonFormId: "metagross-mega",
      sampleAppearances: 2,
      builds: [
        {
          itemId: "metagrossite",
          abilityId: "clear-body",
          statAlignmentId: "jolly",
          moveIds: ["steel-roller", "stomping-tantrum", "psychic-fangs", "protect"],
          seenIn: ["OshawottMasterPaolo — Tartan Takedown 46 (1st)"],
        },
        {
          itemId: "metagrossite",
          abilityId: "clear-body",
          statAlignmentId: "adamant",
          moveIds: ["iron-head", "psychic-fangs", "body-press", "protect"],
          seenIn: ["AustinMcballs — Tartan Takedown 46 (2nd)"],
        },
      ],
    },
    {
      pokemonFormId: "regidrago-base",
      sampleAppearances: 2,
      builds: [
        {
          itemId: "dragon-fang",
          abilityId: "dragons-maw",
          statAlignmentId: "timid",
          moveIds: ["dragon-energy", "draco-meteor", "protect", "earth-power"],
          seenIn: ["OshawottMasterPaolo — Tartan Takedown 46 (1st)"],
        },
        {
          itemId: "choice-scarf",
          abilityId: "dragons-maw",
          statAlignmentId: "timid",
          moveIds: ["dragon-energy", "draco-meteor", "earth-power", "dragon-pulse"],
          seenIn: ["AustinMcballs — Tartan Takedown 46 (2nd)"],
        },
      ],
    },
    {
      pokemonFormId: "indeedee-base",
      sampleAppearances: 2,
      builds: [
        {
          itemId: "rocky-helmet",
          abilityId: "psychic-surge",
          statAlignmentId: "bold",
          moveIds: ["psychic", "helping-hand", "follow-me", "protect"],
          seenIn: ["OshawottMasterPaolo — Tartan Takedown 46 (1st) (Indeedee ♀)"],
        },
        {
          itemId: "psychic-seed",
          abilityId: "psychic-surge",
          statAlignmentId: "calm",
          moveIds: ["psychic", "follow-me", "helping-hand", "protect"],
          seenIn: ["AustinMcballs — Tartan Takedown 46 (2nd) (Indeedee ♀)"],
        },
      ],
    },
    {
      pokemonFormId: "milotic-base",
      sampleAppearances: 1,
      builds: [
        {
          itemId: "leftovers",
          abilityId: "competitive",
          statAlignmentId: "bold",
          moveIds: ["protect", "coil", "hypnosis", "muddy-water"],
          seenIn: ["SitrusC — Beans VGC! #7 M-D (3rd)"],
        },
      ],
    },
    {
      pokemonFormId: "raichu-mega-x",
      sampleAppearances: 1,
      builds: [
        {
          itemId: "raichunite-x",
          abilityId: "lightning-rod",
          statAlignmentId: "jolly",
          moveIds: ["fake-out", "volt-switch", "volt-tackle", "rain-dance"],
          seenIn: ["Twexxx — Beans VGC! #7 M-D (1st)"],
        },
      ],
    },
    {
      pokemonFormId: "latias-mega",
      sampleAppearances: 1,
      builds: [
        {
          itemId: "latiasite",
          abilityId: "levitate",
          statAlignmentId: "timid",
          moveIds: ["dragon-pulse", "mist-ball", "calm-mind", "recover"],
          seenIn: ["trashstarqueen — Beans VGC! #7 M-D (2nd)"],
        },
      ],
    },
    {
      pokemonFormId: "whimsicott-base",
      sampleAppearances: 1,
      builds: [
        {
          itemId: "focus-sash",
          abilityId: "prankster",
          statAlignmentId: "timid",
          moveIds: ["tailwind", "moonblast", "encore", "protect"],
          seenIn: ["OshawottMasterPaolo — Tartan Takedown 46 (1st)"],
        },
      ],
    },
    {
      pokemonFormId: "meganium-mega",
      sampleAppearances: 1,
      builds: [
        {
          itemId: "meganiumite",
          abilityId: "overgrow",
          statAlignmentId: "modest",
          moveIds: ["solar-beam", "weather-ball", "dazzling-gleam", "protect"],
          seenIn: ["OshawottMasterPaolo — Tartan Takedown 46 (1st)"],
        },
      ],
    },
    {
      pokemonFormId: "venusaur-mega",
      sampleAppearances: 1,
      builds: [
        {
          itemId: "venusaurite",
          abilityId: "overgrow",
          statAlignmentId: "modest",
          moveIds: ["giga-drain", "sludge-bomb", "earth-power", "protect"],
          seenIn: ["AustinMcballs — Tartan Takedown 46 (2nd)"],
        },
      ],
    },
    {
      pokemonFormId: "grimmsnarl-base",
      sampleAppearances: 1,
      builds: [
        {
          itemId: "light-clay",
          abilityId: "prankster",
          statAlignmentId: "impish",
          moveIds: ["spirit-break", "light-screen", "reflect", "fake-tears"],
          seenIn: ["AustinMcballs — Tartan Takedown 46 (2nd)"],
        },
      ],
    },
    {
      pokemonFormId: "farigiraf-base",
      sampleAppearances: 1,
      builds: [
        {
          itemId: "grassy-seed",
          abilityId: "armor-tail",
          statAlignmentId: "quiet",
          moveIds: ["trick-room", "psychic", "protect", "helping-hand"],
          seenIn: ["Vinnamon — Tartan Takedown 46 (3rd)"],
        },
      ],
    },
    {
      pokemonFormId: "chandelure-mega",
      sampleAppearances: 1,
      builds: [
        {
          itemId: "chandelurite",
          abilityId: "flash-fire",
          statAlignmentId: "modest",
          moveIds: ["heat-wave", "shadow-ball", "trick-room", "protect"],
          seenIn: ["Vinnamon — Tartan Takedown 46 (3rd)"],
        },
      ],
    },
    {
      pokemonFormId: "primarina-base",
      sampleAppearances: 1,
      builds: [
        {
          itemId: "leftovers",
          abilityId: "liquid-voice",
          statAlignmentId: "modest",
          moveIds: ["hyper-voice", "moonblast", "calm-mind", "protect"],
          seenIn: ["Vinnamon — Tartan Takedown 46 (3rd)"],
        },
      ],
    },
    {
      pokemonFormId: "crabominable-mega",
      sampleAppearances: 1,
      builds: [
        {
          itemId: "crabominite",
          abilityId: "hyper-cutter",
          statAlignmentId: "brave",
          moveIds: ["drain-punch", "ice-hammer", "mach-punch", "protect"],
          seenIn: ["Vinnamon — Tartan Takedown 46 (3rd)"],
        },
      ],
    },
    {
      pokemonFormId: "incineroar-base",
      sampleAppearances: 1,
      builds: [
        {
          itemId: "sitrus-berry",
          abilityId: "intimidate",
          statAlignmentId: "careful",
          moveIds: ["fake-out", "parting-shot", "throat-chop", "flare-blitz"],
          seenIn: ["Vinnamon — Tartan Takedown 46 (3rd)"],
        },
      ],
    },
    {
      pokemonFormId: "garchomp-mega-z",
      sampleAppearances: 1,
      builds: [
        {
          itemId: "garchompite-z",
          abilityId: "rough-skin",
          statAlignmentId: "modest",
          moveIds: ["draco-meteor", "earth-power", "power-gem", "protect"],
          seenIn: ["qwertzu7002 — Tartan Takedown 46 (4th)"],
        },
      ],
    },
    {
      pokemonFormId: "heatran-mega",
      sampleAppearances: 1,
      builds: [
        {
          itemId: "heatranite",
          abilityId: "flash-fire",
          statAlignmentId: "modest",
          moveIds: ["heat-wave", "earth-power", "magma-storm", "protect"],
          seenIn: ["qwertzu7002 — Tartan Takedown 46 (4th)"],
        },
      ],
    },
  ],
};
