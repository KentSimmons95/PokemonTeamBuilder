import type { LadderUsageSnapshot } from "@pokemon-champions/schemas";

/**
 * Ladder (ranked-queue) usage data, pulled from championsbattledata.com's
 * public API (VGC Doubles, "Current" season), fetched 2026-12-09
 * via scripts/fetchLadderUsage.ts + scripts/mergeLadderUsage.ts (both built on
 * src/ladderUsageLive.ts's shared fetch/mapping logic, also used at runtime
 * by apps/mobile's daily auto-refresh - see ARCHITECTURE.md §36/§37). Every
 * percent is conditional within that Pokemon's own appearances (e.g. "of
 * teams running Rillaboom, 98.6% gave it Grassy Glide"), NOT an overall
 * team-inclusion rate - the source does not publish that figure. Complements
 * (does not replace) CURRENT_META_SNAPSHOT (metaSnapshot.ts), which is
 * tournament top-cut data hand-sampled from Limitless VGC - this file is
 * ladder/ranked-queue data instead. This is only the app's bundled baseline
 * - a live install overwrites it locally (SQLite cache) via a daily auto-
 * refresh, so this file going stale between sessions is expected, not a bug.
 */
export const CURRENT_LADDER_USAGE_SNAPSHOT: LadderUsageSnapshot = {
  "id": "current-doubles-ladder-championsbattledata",
  "format": "VGC Doubles (ranked ladder)",
  "season": "Current",
  "generatedAt": "2026-12-09",
  "provenance": {
    "sourceUrl": "https://championsbattledata.com/api/rankings?format=Doubles&season=Current",
    "retrievedAt": "2026-12-09",
    "effectiveVersion": "Regulation M-D",
    "verified": true,
    "notes": "Ranked-ladder usage data from championsbattledata.com's public API (fan-made, daily-rebuilt-from-ladder-snapshots, terms checked directly at championsbattledata.com/license.html and /api-rules/: personal/competitive-analysis use and attributed commercial use both permitted, no resale as a standalone product). 88 ranked Pokemon mapped; every Pokemon/move/item/ability/nature name cross-checked against this project's own fixtures before mapping to an id, not re-derived independently. Pokemon the source ranked but this project's dex has no exact-name match for (regional/gender-form variants this dex doesn't model distinctly) were dropped rather than mapped to the wrong (base-form) Pokemon: Indeedee-F; Ninetales-Alola; Floette-Eternal; Basculegion-F; Tatsugiri-Droopy; Greninja-Bond; Arcanine-Hisui; Maushold-Four; Typhlosion-Hisui; Tatsugiri-Stretchy; Zoroark-Hisui; Rotom-Wash."
  },
  "entries": [
    {
      "pokemonId": "rillaboom",
      "usageRank": 1,
      "moveUsage": [
        {
          "id": "grassy-glide",
          "percent": 98.6
        },
        {
          "id": "fake-out",
          "percent": 97.7
        },
        {
          "id": "wood-hammer",
          "percent": 90.6
        },
        {
          "id": "high-horsepower",
          "percent": 68.4
        },
        {
          "id": "u-turn",
          "percent": 34.8
        },
        {
          "id": "protect",
          "percent": 3.7
        },
        {
          "id": "knock-off",
          "percent": 2.2
        },
        {
          "id": "drum-beating",
          "percent": 1.3
        },
        {
          "id": "stomping-tantrum",
          "percent": 0.6
        },
        {
          "id": "superpower",
          "percent": 0.4
        }
      ],
      "itemUsage": [
        {
          "id": "assault-vest",
          "percent": 80.2
        },
        {
          "id": "miracle-seed",
          "percent": 8.9
        },
        {
          "id": "life-orb",
          "percent": 5.3
        },
        {
          "id": "occa-berry",
          "percent": 1.4
        },
        {
          "id": "choice-band",
          "percent": 0.9
        },
        {
          "id": "grassy-seed",
          "percent": 0.7
        },
        {
          "id": "sitrus-berry",
          "percent": 0.6
        },
        {
          "id": "eject-button",
          "percent": 0.6
        },
        {
          "id": "leftovers",
          "percent": 0.4
        },
        {
          "id": "iron-ball",
          "percent": 0.2
        }
      ],
      "abilityUsage": [
        {
          "id": "grassy-surge",
          "percent": 100
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 89.8
        },
        {
          "id": "brave",
          "percent": 4.1
        },
        {
          "id": "careful",
          "percent": 1.8
        },
        {
          "id": "sassy",
          "percent": 1.5
        },
        {
          "id": "jolly",
          "percent": 1.2
        },
        {
          "id": "impish",
          "percent": 0.8
        },
        {
          "id": "relaxed",
          "percent": 0.5
        },
        {
          "id": "lonely",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 6.4,
          "points": {
            "hp": 32,
            "attack": 15,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 6,
            "speed": 13
          }
        },
        {
          "percent": 6.2,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 5.2,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 3.6,
          "points": {
            "hp": 23,
            "attack": 15,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 14,
            "speed": 14
          }
        },
        {
          "percent": 2.8,
          "points": {
            "hp": 32,
            "attack": 15,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 19,
            "speed": 0
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 32,
            "attack": 15,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 10,
            "speed": 8
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 32,
            "attack": 15,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 18,
            "speed": 1
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 32,
            "attack": 5,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 15,
            "speed": 14
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "heatran",
        "sneasler",
        "primarina",
        "froslass",
        "regieleki",
        "whimsicott",
        "regidrago",
        "garchomp",
        "incineroar",
        "raichu"
      ]
    },
    {
      "pokemonId": "heatran",
      "usageRank": 2,
      "moveUsage": [
        {
          "id": "earth-power",
          "percent": 96.6
        },
        {
          "id": "protect",
          "percent": 92.4
        },
        {
          "id": "heat-wave",
          "percent": 91.4
        },
        {
          "id": "flash-cannon",
          "percent": 75.2
        },
        {
          "id": "magma-storm",
          "percent": 12.2
        },
        {
          "id": "power-gem",
          "percent": 11.2
        },
        {
          "id": "substitute",
          "percent": 9.6
        },
        {
          "id": "heavy-slam",
          "percent": 4.3
        },
        {
          "id": "flamethrower",
          "percent": 1.6
        },
        {
          "id": "body-press",
          "percent": 1
        }
      ],
      "itemUsage": [
        {
          "id": "shuca-berry",
          "percent": 44.9
        },
        {
          "id": "heatranite",
          "percent": 25
        },
        {
          "id": "life-orb",
          "percent": 12.4
        },
        {
          "id": "leftovers",
          "percent": 6.3
        },
        {
          "id": "assault-vest",
          "percent": 5.1
        },
        {
          "id": "air-balloon",
          "percent": 2.8
        },
        {
          "id": "chople-berry",
          "percent": 0.8
        },
        {
          "id": "choice-specs",
          "percent": 0.6
        },
        {
          "id": "focus-sash",
          "percent": 0.5
        },
        {
          "id": "sitrus-berry",
          "percent": 0.4
        }
      ],
      "abilityUsage": [
        {
          "id": "flash-fire",
          "percent": 99
        },
        {
          "id": "flame-body",
          "percent": 1
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "modest",
          "percent": 85.5
        },
        {
          "id": "quiet",
          "percent": 7.3
        },
        {
          "id": "timid",
          "percent": 3.6
        },
        {
          "id": "bold",
          "percent": 1.9
        },
        {
          "id": "calm",
          "percent": 1.1
        },
        {
          "id": "relaxed",
          "percent": 0.2
        },
        {
          "id": "sassy",
          "percent": 0.2
        },
        {
          "id": "mild",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 9.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 5.9,
          "points": {
            "hp": 14,
            "attack": 0,
            "defense": 18,
            "specialAttack": 10,
            "specialDefense": 0,
            "speed": 24
          }
        },
        {
          "percent": 4.8,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4.1,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 2.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 16,
            "specialDefense": 0,
            "speed": 18
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 29,
            "attack": 0,
            "defense": 25,
            "specialAttack": 12,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 11,
            "specialAttack": 15,
            "specialDefense": 0,
            "speed": 8
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 1,
            "speed": 0
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 27,
            "attack": 0,
            "defense": 4,
            "specialAttack": 20,
            "specialDefense": 0,
            "speed": 15
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "sneasler",
        "froslass",
        "primarina",
        "regieleki",
        "garchomp",
        "whimsicott",
        "basculegion",
        "regidrago",
        "raichu"
      ]
    },
    {
      "pokemonId": "sneasler",
      "usageRank": 3,
      "moveUsage": [
        {
          "id": "close-combat",
          "percent": 99.7
        },
        {
          "id": "dire-claw",
          "percent": 81.3
        },
        {
          "id": "protect",
          "percent": 76.3
        },
        {
          "id": "fake-out",
          "percent": 53.6
        },
        {
          "id": "rock-slide",
          "percent": 21.7
        },
        {
          "id": "rock-tomb",
          "percent": 15.6
        },
        {
          "id": "gunk-shot",
          "percent": 14.1
        },
        {
          "id": "throat-chop",
          "percent": 9.9
        },
        {
          "id": "acrobatics",
          "percent": 6.6
        },
        {
          "id": "swords-dance",
          "percent": 4.7
        }
      ],
      "itemUsage": [
        {
          "id": "white-herb",
          "percent": 48.4
        },
        {
          "id": "grassy-seed",
          "percent": 23.9
        },
        {
          "id": "psychic-seed",
          "percent": 13.1
        },
        {
          "id": "focus-sash",
          "percent": 7.6
        },
        {
          "id": "electric-seed",
          "percent": 2.2
        },
        {
          "id": "normal-gem",
          "percent": 1
        },
        {
          "id": "life-orb",
          "percent": 0.9
        },
        {
          "id": "iron-ball",
          "percent": 0.8
        },
        {
          "id": "lum-berry",
          "percent": 0.6
        },
        {
          "id": "assault-vest",
          "percent": 0.3
        }
      ],
      "abilityUsage": [
        {
          "id": "unburden",
          "percent": 93
        },
        {
          "id": "poison-touch",
          "percent": 6.9
        },
        {
          "id": "pressure",
          "percent": 0.1
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 72.6
        },
        {
          "id": "jolly",
          "percent": 25.6
        },
        {
          "id": "brave",
          "percent": 0.8
        },
        {
          "id": "naive",
          "percent": 0.2
        },
        {
          "id": "naughty",
          "percent": 0.2
        },
        {
          "id": "lonely",
          "percent": 0.2
        },
        {
          "id": "impish",
          "percent": 0.1
        },
        {
          "id": "hasty",
          "percent": 0.1
        },
        {
          "id": "careful",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 36.5,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 8.3,
          "points": {
            "hp": 16,
            "attack": 20,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 30
          }
        },
        {
          "percent": 5.8,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4.3,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2.5,
          "points": {
            "hp": 14,
            "attack": 20,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.4,
          "points": {
            "hp": 16,
            "attack": 25,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 7,
            "speed": 18
          }
        },
        {
          "percent": 1.6,
          "points": {
            "hp": 23,
            "attack": 20,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 5,
            "speed": 18
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 21,
            "attack": 10,
            "defense": 5,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 30
          }
        },
        {
          "percent": 1.1,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1,
          "points": {
            "hp": 1,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "heatran",
        "whimsicott",
        "regidrago",
        "froslass",
        "regieleki",
        "primarina",
        "charizard",
        "garchomp"
      ]
    },
    {
      "pokemonId": "whimsicott",
      "usageRank": 4,
      "moveUsage": [
        {
          "id": "tailwind",
          "percent": 98.9
        },
        {
          "id": "moonblast",
          "percent": 93.7
        },
        {
          "id": "encore",
          "percent": 76.1
        },
        {
          "id": "protect",
          "percent": 70.5
        },
        {
          "id": "beat-up",
          "percent": 11.8
        },
        {
          "id": "charm",
          "percent": 9.2
        },
        {
          "id": "sunny-day",
          "percent": 6.6
        },
        {
          "id": "fake-tears",
          "percent": 4.8
        },
        {
          "id": "helping-hand",
          "percent": 4.6
        },
        {
          "id": "taunt",
          "percent": 3.3
        }
      ],
      "itemUsage": [
        {
          "id": "focus-sash",
          "percent": 89.3
        },
        {
          "id": "fairy-feather",
          "percent": 2.1
        },
        {
          "id": "occa-berry",
          "percent": 2.1
        },
        {
          "id": "mental-herb",
          "percent": 1.3
        },
        {
          "id": "babiri-berry",
          "percent": 1.1
        },
        {
          "id": "life-orb",
          "percent": 0.9
        },
        {
          "id": "sitrus-berry",
          "percent": 0.7
        },
        {
          "id": "eject-button",
          "percent": 0.4
        },
        {
          "id": "bright-powder",
          "percent": 0.3
        },
        {
          "id": "rocky-helmet",
          "percent": 0.3
        }
      ],
      "abilityUsage": [
        {
          "id": "prankster",
          "percent": 99.3
        },
        {
          "id": "chlorophyll",
          "percent": 0.6
        },
        {
          "id": "infiltrator",
          "percent": 0.1
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "timid",
          "percent": 85.9
        },
        {
          "id": "modest",
          "percent": 9.6
        },
        {
          "id": "bold",
          "percent": 1.8
        },
        {
          "id": "calm",
          "percent": 1.6
        },
        {
          "id": "quiet",
          "percent": 0.3
        },
        {
          "id": "hasty",
          "percent": 0.2
        },
        {
          "id": "mild",
          "percent": 0.1
        },
        {
          "id": "jolly",
          "percent": 0.1
        },
        {
          "id": "sassy",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 65.4,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 5.3,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4.3,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 1,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 1.1,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 2,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 0.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "regidrago",
        "rillaboom",
        "sneasler",
        "charizard",
        "gholdengo",
        "heatran",
        "garchomp",
        "basculegion",
        "raichu"
      ]
    },
    {
      "pokemonId": "regidrago",
      "usageRank": 5,
      "moveUsage": [
        {
          "id": "dragon-energy",
          "percent": 99.9
        },
        {
          "id": "earth-power",
          "percent": 95.2
        },
        {
          "id": "draco-meteor",
          "percent": 86.2
        },
        {
          "id": "protect",
          "percent": 78
        },
        {
          "id": "dragon-pulse",
          "percent": 26.3
        },
        {
          "id": "ancient-power",
          "percent": 6.9
        },
        {
          "id": "hyper-beam",
          "percent": 3.7
        },
        {
          "id": "explosion",
          "percent": 1.1
        },
        {
          "id": "breaking-swipe",
          "percent": 0.5
        },
        {
          "id": "sleep-talk",
          "percent": 0.2
        }
      ],
      "itemUsage": [
        {
          "id": "dragon-fang",
          "percent": 42.7
        },
        {
          "id": "life-orb",
          "percent": 29.3
        },
        {
          "id": "choice-scarf",
          "percent": 16.9
        },
        {
          "id": "choice-specs",
          "percent": 8.1
        },
        {
          "id": "iron-ball",
          "percent": 1.2
        },
        {
          "id": "scope-lens",
          "percent": 0.3
        },
        {
          "id": "assault-vest",
          "percent": 0.2
        },
        {
          "id": "sitrus-berry",
          "percent": 0.2
        },
        {
          "id": "focus-sash",
          "percent": 0.1
        },
        {
          "id": "leftovers",
          "percent": 0.1
        }
      ],
      "abilityUsage": [
        {
          "id": "dragons-maw",
          "percent": 100
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "timid",
          "percent": 60.9
        },
        {
          "id": "modest",
          "percent": 34.9
        },
        {
          "id": "quiet",
          "percent": 3.6
        },
        {
          "id": "hasty",
          "percent": 0.1
        },
        {
          "id": "mild",
          "percent": 0.1
        },
        {
          "id": "jolly",
          "percent": 0.1
        },
        {
          "id": "rash",
          "percent": 0.1
        },
        {
          "id": "adamant",
          "percent": 0.1
        },
        {
          "id": "naive",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 49.3,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 24.5,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 6.3,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 3.3,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 30,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 20,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 14
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 17,
            "specialAttack": 32,
            "specialDefense": 17,
            "speed": 0
          }
        },
        {
          "percent": 0.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 0.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "whimsicott",
        "rillaboom",
        "sneasler",
        "charizard",
        "heatran",
        "gholdengo",
        "farigiraf",
        "basculegion",
        "raichu"
      ]
    },
    {
      "pokemonId": "primarina",
      "usageRank": 6,
      "moveUsage": [
        {
          "id": "hyper-voice",
          "percent": 98.6
        },
        {
          "id": "moonblast",
          "percent": 96.3
        },
        {
          "id": "protect",
          "percent": 86.2
        },
        {
          "id": "calm-mind",
          "percent": 41.9
        },
        {
          "id": "haze",
          "percent": 34.5
        },
        {
          "id": "dazzling-gleam",
          "percent": 11.2
        },
        {
          "id": "aqua-jet",
          "percent": 6.3
        },
        {
          "id": "energy-ball",
          "percent": 5.4
        },
        {
          "id": "ice-beam",
          "percent": 3.7
        },
        {
          "id": "flip-turn",
          "percent": 2.6
        }
      ],
      "itemUsage": [
        {
          "id": "leftovers",
          "percent": 50.6
        },
        {
          "id": "life-orb",
          "percent": 14.6
        },
        {
          "id": "sitrus-berry",
          "percent": 12.4
        },
        {
          "id": "choice-specs",
          "percent": 7.8
        },
        {
          "id": "mystic-water",
          "percent": 4.4
        },
        {
          "id": "assault-vest",
          "percent": 3.1
        },
        {
          "id": "rindo-berry",
          "percent": 2.2
        },
        {
          "id": "grassy-seed",
          "percent": 1.9
        },
        {
          "id": "fairy-feather",
          "percent": 0.6
        },
        {
          "id": "focus-sash",
          "percent": 0.3
        }
      ],
      "abilityUsage": [
        {
          "id": "liquid-voice",
          "percent": 98.9
        },
        {
          "id": "torrent",
          "percent": 1.1
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "modest",
          "percent": 82.5
        },
        {
          "id": "quiet",
          "percent": 10.2
        },
        {
          "id": "bold",
          "percent": 3.9
        },
        {
          "id": "calm",
          "percent": 1.2
        },
        {
          "id": "timid",
          "percent": 0.8
        },
        {
          "id": "relaxed",
          "percent": 0.8
        },
        {
          "id": "sassy",
          "percent": 0.3
        },
        {
          "id": "mild",
          "percent": 0.1
        },
        {
          "id": "hasty",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 10.7,
          "points": {
            "hp": 21,
            "attack": 0,
            "defense": 24,
            "specialAttack": 5,
            "specialDefense": 0,
            "speed": 16
          }
        },
        {
          "percent": 8.2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 4.9,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 20,
            "specialAttack": 14,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 3.2,
          "points": {
            "hp": 16,
            "attack": 0,
            "defense": 21,
            "specialAttack": 14,
            "specialDefense": 0,
            "speed": 15
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 28,
            "attack": 0,
            "defense": 22,
            "specialAttack": 5,
            "specialDefense": 0,
            "speed": 11
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 22,
            "attack": 0,
            "defense": 24,
            "specialAttack": 4,
            "specialDefense": 0,
            "speed": 16
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 21,
            "attack": 0,
            "defense": 24,
            "specialAttack": 4,
            "specialDefense": 0,
            "speed": 17
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 28,
            "attack": 0,
            "defense": 1,
            "specialAttack": 14,
            "specialDefense": 0,
            "speed": 23
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "heatran",
        "sneasler",
        "froslass",
        "regieleki",
        "garchomp",
        "farigiraf",
        "raichu",
        "incineroar",
        "salamence"
      ]
    },
    {
      "pokemonId": "regieleki",
      "usageRank": 7,
      "moveUsage": [
        {
          "id": "electroweb",
          "percent": 92.1
        },
        {
          "id": "volt-switch",
          "percent": 89.1
        },
        {
          "id": "thunderbolt",
          "percent": 81.1
        },
        {
          "id": "protect",
          "percent": 81.1
        },
        {
          "id": "rising-voltage",
          "percent": 8.5
        },
        {
          "id": "thunder-cage",
          "percent": 8
        },
        {
          "id": "electro-ball",
          "percent": 5.5
        },
        {
          "id": "hyper-beam",
          "percent": 4.2
        },
        {
          "id": "wild-charge",
          "percent": 3.4
        },
        {
          "id": "screech",
          "percent": 3.2
        }
      ],
      "itemUsage": [
        {
          "id": "focus-sash",
          "percent": 53.4
        },
        {
          "id": "magnet",
          "percent": 16.4
        },
        {
          "id": "choice-specs",
          "percent": 12
        },
        {
          "id": "life-orb",
          "percent": 11.2
        },
        {
          "id": "choice-scarf",
          "percent": 3
        },
        {
          "id": "light-clay",
          "percent": 0.7
        },
        {
          "id": "air-balloon",
          "percent": 0.6
        },
        {
          "id": "normal-gem",
          "percent": 0.5
        },
        {
          "id": "choice-band",
          "percent": 0.4
        },
        {
          "id": "wise-glasses",
          "percent": 0.3
        }
      ],
      "abilityUsage": [
        {
          "id": "transistor",
          "percent": 100
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "timid",
          "percent": 57.1
        },
        {
          "id": "modest",
          "percent": 36.5
        },
        {
          "id": "rash",
          "percent": 3.3
        },
        {
          "id": "adamant",
          "percent": 0.7
        },
        {
          "id": "naive",
          "percent": 0.5
        },
        {
          "id": "hasty",
          "percent": 0.5
        },
        {
          "id": "mild",
          "percent": 0.4
        },
        {
          "id": "jolly",
          "percent": 0.4
        },
        {
          "id": "bold",
          "percent": 0.1
        },
        {
          "id": "lonely",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 68.9,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 5,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 2.7,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 0,
            "attack": 29,
            "defense": 0,
            "specialAttack": 25,
            "specialDefense": 0,
            "speed": 12
          }
        },
        {
          "percent": 0.9,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 0.9,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 30,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 4
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 0.7,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 0.5,
          "points": {
            "hp": 30,
            "attack": 0,
            "defense": 11,
            "specialAttack": 20,
            "specialDefense": 1,
            "speed": 4
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "heatran",
        "froslass",
        "sneasler",
        "primarina",
        "garchomp",
        "basculegion",
        "whimsicott",
        "regidrago",
        "incineroar"
      ]
    },
    {
      "pokemonId": "garchomp",
      "usageRank": 8,
      "moveUsage": [
        {
          "id": "protect",
          "percent": 65.9
        },
        {
          "id": "dragon-claw",
          "percent": 64.9
        },
        {
          "id": "rock-slide",
          "percent": 63.4
        },
        {
          "id": "stomping-tantrum",
          "percent": 56.8
        },
        {
          "id": "earthquake",
          "percent": 35.8
        },
        {
          "id": "earth-power",
          "percent": 27.7
        },
        {
          "id": "power-gem",
          "percent": 23.3
        },
        {
          "id": "draco-meteor",
          "percent": 16.7
        },
        {
          "id": "poison-jab",
          "percent": 12.5
        },
        {
          "id": "dragon-pulse",
          "percent": 12.4
        }
      ],
      "itemUsage": [
        {
          "id": "life-orb",
          "percent": 31.3
        },
        {
          "id": "garchompite-z",
          "percent": 28.4
        },
        {
          "id": "choice-scarf",
          "percent": 21.7
        },
        {
          "id": "choice-band",
          "percent": 5.1
        },
        {
          "id": "assault-vest",
          "percent": 3.7
        },
        {
          "id": "garchompite",
          "percent": 1.9
        },
        {
          "id": "sitrus-berry",
          "percent": 1.4
        },
        {
          "id": "rocky-helmet",
          "percent": 1.2
        },
        {
          "id": "focus-sash",
          "percent": 1.1
        },
        {
          "id": "haban-berry",
          "percent": 0.9
        }
      ],
      "abilityUsage": [
        {
          "id": "rough-skin",
          "percent": 98.2
        },
        {
          "id": "sand-veil",
          "percent": 1.8
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "jolly",
          "percent": 40.5
        },
        {
          "id": "adamant",
          "percent": 29.4
        },
        {
          "id": "modest",
          "percent": 22.6
        },
        {
          "id": "timid",
          "percent": 5.7
        },
        {
          "id": "brave",
          "percent": 0.5
        },
        {
          "id": "impish",
          "percent": 0.3
        },
        {
          "id": "hasty",
          "percent": 0.2
        },
        {
          "id": "naive",
          "percent": 0.1
        },
        {
          "id": "careful",
          "percent": 0.1
        },
        {
          "id": "bold",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 31.2,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 15.7,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 7.1,
          "points": {
            "hp": 6,
            "attack": 25,
            "defense": 3,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.7,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2.7,
          "points": {
            "hp": 0,
            "attack": 30,
            "defense": 4,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.4,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 1,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 6,
            "attack": 28,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "heatran",
        "regieleki",
        "sneasler",
        "whimsicott",
        "froslass",
        "primarina",
        "charizard",
        "basculegion",
        "incineroar"
      ]
    },
    {
      "pokemonId": "froslass",
      "usageRank": 9,
      "moveUsage": [
        {
          "id": "blizzard",
          "percent": 99.8
        },
        {
          "id": "shadow-ball",
          "percent": 97.6
        },
        {
          "id": "protect",
          "percent": 97.4
        },
        {
          "id": "aurora-veil",
          "percent": 90.4
        },
        {
          "id": "haze",
          "percent": 3.7
        },
        {
          "id": "taunt",
          "percent": 2.1
        },
        {
          "id": "thunderbolt",
          "percent": 2
        },
        {
          "id": "destiny-bond",
          "percent": 1.2
        },
        {
          "id": "nasty-plot",
          "percent": 1.1
        },
        {
          "id": "icy-wind",
          "percent": 0.8
        }
      ],
      "itemUsage": [
        {
          "id": "froslassite",
          "percent": 99.8
        },
        {
          "id": "focus-sash",
          "percent": 0.1
        }
      ],
      "abilityUsage": [
        {
          "id": "cursed-body",
          "percent": 84.2
        },
        {
          "id": "snow-cloak",
          "percent": 15.8
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "timid",
          "percent": 68.8
        },
        {
          "id": "modest",
          "percent": 30.4
        },
        {
          "id": "mild",
          "percent": 0.2
        },
        {
          "id": "hasty",
          "percent": 0.1
        },
        {
          "id": "jolly",
          "percent": 0.1
        },
        {
          "id": "calm",
          "percent": 0.1
        },
        {
          "id": "bold",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 23.5,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 9.9,
          "points": {
            "hp": 4,
            "attack": 0,
            "defense": 12,
            "specialAttack": 20,
            "specialDefense": 0,
            "speed": 30
          }
        },
        {
          "percent": 6.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 2,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.7,
          "points": {
            "hp": 12,
            "attack": 0,
            "defense": 1,
            "specialAttack": 20,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 2.4,
          "points": {
            "hp": 31,
            "attack": 0,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 3,
            "speed": 32
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 26,
            "attack": 0,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 16,
            "speed": 24
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 1,
            "specialDefense": 3,
            "speed": 30
          }
        },
        {
          "percent": 1.6,
          "points": {
            "hp": 14,
            "attack": 0,
            "defense": 0,
            "specialAttack": 20,
            "specialDefense": 0,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "heatran",
        "regieleki",
        "sneasler",
        "primarina",
        "garchomp",
        "whimsicott",
        "basculegion",
        "regidrago",
        "kingambit"
      ]
    },
    {
      "pokemonId": "raichu",
      "usageRank": 10,
      "moveUsage": [
        {
          "id": "fake-out",
          "percent": 89.2
        },
        {
          "id": "protect",
          "percent": 83.6
        },
        {
          "id": "zap-cannon",
          "percent": 80.3
        },
        {
          "id": "focus-blast",
          "percent": 79.1
        },
        {
          "id": "volt-switch",
          "percent": 13.6
        },
        {
          "id": "volt-tackle",
          "percent": 13.2
        },
        {
          "id": "encore",
          "percent": 9.7
        },
        {
          "id": "feint",
          "percent": 9.2
        },
        {
          "id": "rising-voltage",
          "percent": 3.3
        },
        {
          "id": "play-rough",
          "percent": 1.9
        }
      ],
      "itemUsage": [
        {
          "id": "raichunite-y",
          "percent": 80.3
        },
        {
          "id": "raichunite-x",
          "percent": 17.2
        },
        {
          "id": "focus-sash",
          "percent": 1.2
        },
        {
          "id": "assault-vest",
          "percent": 0.4
        },
        {
          "id": "shuca-berry",
          "percent": 0.2
        },
        {
          "id": "air-balloon",
          "percent": 0.1
        },
        {
          "id": "sitrus-berry",
          "percent": 0.1
        },
        {
          "id": "magnet",
          "percent": 0.1
        }
      ],
      "abilityUsage": [
        {
          "id": "lightning-rod",
          "percent": 98.3
        },
        {
          "id": "static",
          "percent": 1.7
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "timid",
          "percent": 79
        },
        {
          "id": "jolly",
          "percent": 11.9
        },
        {
          "id": "modest",
          "percent": 5.2
        },
        {
          "id": "adamant",
          "percent": 1.7
        },
        {
          "id": "hasty",
          "percent": 0.4
        },
        {
          "id": "bold",
          "percent": 0.3
        },
        {
          "id": "naive",
          "percent": 0.3
        },
        {
          "id": "impish",
          "percent": 0.2
        },
        {
          "id": "calm",
          "percent": 0.2
        },
        {
          "id": "naughty",
          "percent": 0.2
        }
      ],
      "statPointsUsage": [
        {
          "percent": 15.4,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 9.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 11,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 23
          }
        },
        {
          "percent": 5.2,
          "points": {
            "hp": 28,
            "attack": 0,
            "defense": 14,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 24
          }
        },
        {
          "percent": 4.2,
          "points": {
            "hp": 26,
            "attack": 0,
            "defense": 14,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 26
          }
        },
        {
          "percent": 3.9,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.3,
          "points": {
            "hp": 29,
            "attack": 0,
            "defense": 8,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 29
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 30,
            "attack": 0,
            "defense": 4,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 2,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "heatran",
        "sneasler",
        "primarina",
        "incineroar",
        "whimsicott",
        "regidrago",
        "basculegion",
        "farigiraf",
        "gholdengo"
      ]
    },
    {
      "pokemonId": "incineroar",
      "usageRank": 11,
      "moveUsage": [
        {
          "id": "fake-out",
          "percent": 98.6
        },
        {
          "id": "flare-blitz",
          "percent": 95.2
        },
        {
          "id": "parting-shot",
          "percent": 88.4
        },
        {
          "id": "darkest-lariat",
          "percent": 49
        },
        {
          "id": "throat-chop",
          "percent": 24.1
        },
        {
          "id": "protect",
          "percent": 14.9
        },
        {
          "id": "snarl",
          "percent": 8.6
        },
        {
          "id": "close-combat",
          "percent": 4.6
        },
        {
          "id": "helping-hand",
          "percent": 4.6
        },
        {
          "id": "taunt",
          "percent": 3.6
        }
      ],
      "itemUsage": [
        {
          "id": "sitrus-berry",
          "percent": 63.4
        },
        {
          "id": "chople-berry",
          "percent": 12.2
        },
        {
          "id": "assault-vest",
          "percent": 5.4
        },
        {
          "id": "mirror-herb",
          "percent": 3.8
        },
        {
          "id": "leftovers",
          "percent": 2.9
        },
        {
          "id": "life-orb",
          "percent": 1.8
        },
        {
          "id": "passho-berry",
          "percent": 1.8
        },
        {
          "id": "white-herb",
          "percent": 1.7
        },
        {
          "id": "rocky-helmet",
          "percent": 1.7
        },
        {
          "id": "charcoal",
          "percent": 1.6
        }
      ],
      "abilityUsage": [
        {
          "id": "intimidate",
          "percent": 99.8
        },
        {
          "id": "blaze",
          "percent": 0.2
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "careful",
          "percent": 36.6
        },
        {
          "id": "adamant",
          "percent": 22
        },
        {
          "id": "impish",
          "percent": 18.4
        },
        {
          "id": "sassy",
          "percent": 8.6
        },
        {
          "id": "brave",
          "percent": 7.3
        },
        {
          "id": "relaxed",
          "percent": 4.5
        },
        {
          "id": "jolly",
          "percent": 1.3
        },
        {
          "id": "calm",
          "percent": 0.4
        },
        {
          "id": "bold",
          "percent": 0.2
        },
        {
          "id": "naughty",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 11,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 14,
            "specialAttack": 0,
            "specialDefense": 20,
            "speed": 0
          }
        },
        {
          "percent": 3,
          "points": {
            "hp": 30,
            "attack": 0,
            "defense": 20,
            "specialAttack": 0,
            "specialDefense": 14,
            "speed": 2
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 32,
            "attack": 5,
            "defense": 8,
            "specialAttack": 0,
            "specialDefense": 11,
            "speed": 10
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 11,
            "specialAttack": 0,
            "specialDefense": 20,
            "speed": 3
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 30,
            "attack": 0,
            "defense": 14,
            "specialAttack": 0,
            "specialDefense": 20,
            "speed": 2
          }
        },
        {
          "percent": 1.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 20,
            "specialAttack": 0,
            "specialDefense": 14,
            "speed": 0
          }
        },
        {
          "percent": 1.6,
          "points": {
            "hp": 32,
            "attack": 25,
            "defense": 5,
            "specialAttack": 0,
            "specialDefense": 4,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "raichu",
        "sneasler",
        "primarina",
        "whimsicott",
        "basculegion",
        "garchomp",
        "farigiraf",
        "gengar"
      ]
    },
    {
      "pokemonId": "basculegion",
      "usageRank": 12,
      "moveUsage": [
        {
          "id": "last-respects",
          "percent": 99.9
        },
        {
          "id": "aqua-jet",
          "percent": 93.9
        },
        {
          "id": "wave-crash",
          "percent": 83.5
        },
        {
          "id": "flip-turn",
          "percent": 54.1
        },
        {
          "id": "protect",
          "percent": 43.9
        },
        {
          "id": "liquidation",
          "percent": 16
        },
        {
          "id": "psychic-fangs",
          "percent": 2.3
        },
        {
          "id": "ice-fang",
          "percent": 1.3
        },
        {
          "id": "soak",
          "percent": 1.2
        },
        {
          "id": "head-smash",
          "percent": 0.8
        }
      ],
      "itemUsage": [
        {
          "id": "choice-scarf",
          "percent": 40.1
        },
        {
          "id": "focus-sash",
          "percent": 18.6
        },
        {
          "id": "choice-band",
          "percent": 14.9
        },
        {
          "id": "life-orb",
          "percent": 13
        },
        {
          "id": "mystic-water",
          "percent": 7
        },
        {
          "id": "sitrus-berry",
          "percent": 1.9
        },
        {
          "id": "colbur-berry",
          "percent": 1.5
        },
        {
          "id": "rindo-berry",
          "percent": 0.8
        },
        {
          "id": "assault-vest",
          "percent": 0.7
        },
        {
          "id": "quick-claw",
          "percent": 0.3
        }
      ],
      "abilityUsage": [
        {
          "id": "adaptability",
          "percent": 94.5
        },
        {
          "id": "swift-swim",
          "percent": 5.3
        },
        {
          "id": "mold-breaker",
          "percent": 0.1
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 54.1
        },
        {
          "id": "jolly",
          "percent": 44.3
        },
        {
          "id": "brave",
          "percent": 0.7
        },
        {
          "id": "lonely",
          "percent": 0.3
        },
        {
          "id": "impish",
          "percent": 0.1
        },
        {
          "id": "naughty",
          "percent": 0.1
        },
        {
          "id": "timid",
          "percent": 0.1
        },
        {
          "id": "naive",
          "percent": 0.1
        },
        {
          "id": "modest",
          "percent": 0.1
        },
        {
          "id": "hasty",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 33.5,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 15.8,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 7.8,
          "points": {
            "hp": 0,
            "attack": 20,
            "defense": 14,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.7,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 0,
            "attack": 21,
            "defense": 13,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.6,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 1,
          "points": {
            "hp": 16,
            "attack": 18,
            "defense": 7,
            "specialAttack": 0,
            "specialDefense": 7,
            "speed": 18
          }
        },
        {
          "percent": 0.9,
          "points": {
            "hp": 14,
            "attack": 18,
            "defense": 7,
            "specialAttack": 0,
            "specialDefense": 9,
            "speed": 18
          }
        },
        {
          "percent": 0.9,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 0.7,
          "points": {
            "hp": 1,
            "attack": 20,
            "defense": 13,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "heatran",
        "sneasler",
        "whimsicott",
        "garchomp",
        "regidrago",
        "raichu",
        "regieleki"
      ]
    },
    {
      "pokemonId": "farigiraf",
      "usageRank": 13,
      "moveUsage": [
        {
          "id": "trick-room",
          "percent": 95
        },
        {
          "id": "helping-hand",
          "percent": 69.4
        },
        {
          "id": "psychic",
          "percent": 64.7
        },
        {
          "id": "protect",
          "percent": 57.7
        },
        {
          "id": "thunderbolt",
          "percent": 20.5
        },
        {
          "id": "hyper-voice",
          "percent": 14.3
        },
        {
          "id": "imprison",
          "percent": 12.6
        },
        {
          "id": "twin-beam",
          "percent": 11.6
        },
        {
          "id": "expanding-force",
          "percent": 11.4
        },
        {
          "id": "ally-switch",
          "percent": 7.8
        }
      ],
      "itemUsage": [
        {
          "id": "sitrus-berry",
          "percent": 78
        },
        {
          "id": "colbur-berry",
          "percent": 9.3
        },
        {
          "id": "focus-sash",
          "percent": 2.1
        },
        {
          "id": "leftovers",
          "percent": 2.1
        },
        {
          "id": "mental-herb",
          "percent": 1.8
        },
        {
          "id": "grassy-seed",
          "percent": 1.6
        },
        {
          "id": "choice-scarf",
          "percent": 1.2
        },
        {
          "id": "life-orb",
          "percent": 1
        },
        {
          "id": "rocky-helmet",
          "percent": 0.7
        },
        {
          "id": "psychic-seed",
          "percent": 0.2
        }
      ],
      "abilityUsage": [
        {
          "id": "armor-tail",
          "percent": 99.2
        },
        {
          "id": "sap-sipper",
          "percent": 0.5
        },
        {
          "id": "cud-chew",
          "percent": 0.3
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "bold",
          "percent": 28.4
        },
        {
          "id": "calm",
          "percent": 24.9
        },
        {
          "id": "relaxed",
          "percent": 15.2
        },
        {
          "id": "sassy",
          "percent": 12.5
        },
        {
          "id": "quiet",
          "percent": 8.6
        },
        {
          "id": "modest",
          "percent": 7.8
        },
        {
          "id": "timid",
          "percent": 1.7
        },
        {
          "id": "adamant",
          "percent": 0.2
        },
        {
          "id": "impish",
          "percent": 0.2
        },
        {
          "id": "careful",
          "percent": 0.2
        }
      ],
      "statPointsUsage": [
        {
          "percent": 7.4,
          "points": {
            "hp": 29,
            "attack": 0,
            "defense": 14,
            "specialAttack": 0,
            "specialDefense": 23,
            "speed": 0
          }
        },
        {
          "percent": 5.9,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 20,
            "specialAttack": 0,
            "specialDefense": 14,
            "speed": 0
          }
        },
        {
          "percent": 4.9,
          "points": {
            "hp": 31,
            "attack": 0,
            "defense": 15,
            "specialAttack": 0,
            "specialDefense": 20,
            "speed": 0
          }
        },
        {
          "percent": 3.6,
          "points": {
            "hp": 27,
            "attack": 0,
            "defense": 20,
            "specialAttack": 0,
            "specialDefense": 19,
            "speed": 0
          }
        },
        {
          "percent": 3.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 14,
            "specialAttack": 0,
            "specialDefense": 20,
            "speed": 0
          }
        },
        {
          "percent": 3.3,
          "points": {
            "hp": 29,
            "attack": 0,
            "defense": 20,
            "specialAttack": 0,
            "specialDefense": 17,
            "speed": 0
          }
        },
        {
          "percent": 3.1,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 29,
            "attack": 0,
            "defense": 17,
            "specialAttack": 0,
            "specialDefense": 20,
            "speed": 0
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 17,
            "attack": 0,
            "defense": 19,
            "specialAttack": 0,
            "specialDefense": 30,
            "speed": 0
          }
        },
        {
          "percent": 1.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 17,
            "specialAttack": 0,
            "specialDefense": 17,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "heatran",
        "primarina",
        "regidrago",
        "whimsicott",
        "sneasler",
        "incineroar",
        "camerupt",
        "raichu",
        "sylveon"
      ]
    },
    {
      "pokemonId": "charizard",
      "usageRank": 14,
      "moveUsage": [
        {
          "id": "protect",
          "percent": 96.8
        },
        {
          "id": "heat-wave",
          "percent": 96.3
        },
        {
          "id": "weather-ball",
          "percent": 80
        },
        {
          "id": "solar-beam",
          "percent": 53.4
        },
        {
          "id": "scorching-sands",
          "percent": 41.4
        },
        {
          "id": "ancient-power",
          "percent": 10.3
        },
        {
          "id": "air-slash",
          "percent": 3.3
        },
        {
          "id": "hurricane",
          "percent": 2.6
        },
        {
          "id": "dragon-pulse",
          "percent": 2.5
        },
        {
          "id": "dragon-claw",
          "percent": 1.5
        }
      ],
      "itemUsage": [
        {
          "id": "charizardite-y",
          "percent": 97.1
        },
        {
          "id": "charizardite-x",
          "percent": 2.2
        },
        {
          "id": "charcoal",
          "percent": 0.1
        },
        {
          "id": "sitrus-berry",
          "percent": 0.1
        },
        {
          "id": "choice-scarf",
          "percent": 0.1
        },
        {
          "id": "choice-specs",
          "percent": 0.1
        }
      ],
      "abilityUsage": [
        {
          "id": "blaze",
          "percent": 83
        },
        {
          "id": "solar-power",
          "percent": 17
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "modest",
          "percent": 72.7
        },
        {
          "id": "timid",
          "percent": 22.5
        },
        {
          "id": "adamant",
          "percent": 1.4
        },
        {
          "id": "quiet",
          "percent": 1.1
        },
        {
          "id": "bold",
          "percent": 0.9
        },
        {
          "id": "jolly",
          "percent": 0.6
        },
        {
          "id": "brave",
          "percent": 0.2
        },
        {
          "id": "hasty",
          "percent": 0.2
        },
        {
          "id": "calm",
          "percent": 0.1
        },
        {
          "id": "mild",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 19.2,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 15.1,
          "points": {
            "hp": 28,
            "attack": 0,
            "defense": 14,
            "specialAttack": 3,
            "specialDefense": 0,
            "speed": 21
          }
        },
        {
          "percent": 3.6,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.3,
          "points": {
            "hp": 21,
            "attack": 0,
            "defense": 15,
            "specialAttack": 11,
            "specialDefense": 0,
            "speed": 19
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 22,
            "attack": 0,
            "defense": 20,
            "specialAttack": 11,
            "specialDefense": 0,
            "speed": 13
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 20,
            "attack": 0,
            "defense": 32,
            "specialAttack": 1,
            "specialDefense": 0,
            "speed": 13
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 15,
            "attack": 0,
            "defense": 18,
            "specialAttack": 1,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "whimsicott",
        "regidrago",
        "sneasler",
        "rillaboom",
        "gholdengo",
        "garchomp",
        "kingambit",
        "basculegion",
        "farigiraf"
      ]
    },
    {
      "pokemonId": "gholdengo",
      "usageRank": 16,
      "moveUsage": [
        {
          "id": "make-it-rain",
          "percent": 99.6
        },
        {
          "id": "shadow-ball",
          "percent": 99.4
        },
        {
          "id": "power-gem",
          "percent": 49.3
        },
        {
          "id": "protect",
          "percent": 45.1
        },
        {
          "id": "nasty-plot",
          "percent": 39.5
        },
        {
          "id": "trick",
          "percent": 33.7
        },
        {
          "id": "thunderbolt",
          "percent": 16
        },
        {
          "id": "dazzling-gleam",
          "percent": 3.7
        },
        {
          "id": "steel-beam",
          "percent": 3.7
        },
        {
          "id": "focus-blast",
          "percent": 2.6
        }
      ],
      "itemUsage": [
        {
          "id": "choice-specs",
          "percent": 47.6
        },
        {
          "id": "life-orb",
          "percent": 33.8
        },
        {
          "id": "choice-scarf",
          "percent": 6.9
        },
        {
          "id": "metal-coat",
          "percent": 5
        },
        {
          "id": "white-herb",
          "percent": 1.6
        },
        {
          "id": "leftovers",
          "percent": 0.9
        },
        {
          "id": "focus-sash",
          "percent": 0.8
        },
        {
          "id": "air-balloon",
          "percent": 0.5
        },
        {
          "id": "assault-vest",
          "percent": 0.5
        },
        {
          "id": "sitrus-berry",
          "percent": 0.4
        }
      ],
      "abilityUsage": [
        {
          "id": "good-as-gold",
          "percent": 100
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "modest",
          "percent": 74
        },
        {
          "id": "timid",
          "percent": 21.5
        },
        {
          "id": "calm",
          "percent": 3.2
        },
        {
          "id": "quiet",
          "percent": 0.4
        },
        {
          "id": "bold",
          "percent": 0.4
        },
        {
          "id": "mild",
          "percent": 0.1
        },
        {
          "id": "hasty",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 21.1,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 18.5,
          "points": {
            "hp": 27,
            "attack": 0,
            "defense": 9,
            "specialAttack": 17,
            "specialDefense": 1,
            "speed": 12
          }
        },
        {
          "percent": 4,
          "points": {
            "hp": 7,
            "attack": 0,
            "defense": 0,
            "specialAttack": 27,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 3.7,
          "points": {
            "hp": 17,
            "attack": 0,
            "defense": 0,
            "specialAttack": 17,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.8,
          "points": {
            "hp": 27,
            "attack": 0,
            "defense": 0,
            "specialAttack": 6,
            "specialDefense": 19,
            "speed": 14
          }
        },
        {
          "percent": 2.3,
          "points": {
            "hp": 27,
            "attack": 0,
            "defense": 12,
            "specialAttack": 0,
            "specialDefense": 17,
            "speed": 10
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 1,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 1,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 29,
            "attack": 0,
            "defense": 0,
            "specialAttack": 17,
            "specialDefense": 8,
            "speed": 12
          }
        }
      ],
      "teammatePokemonIds": [
        "whimsicott",
        "regidrago",
        "rillaboom",
        "charizard",
        "sneasler",
        "raichu",
        "incineroar",
        "staraptor",
        "garchomp",
        "primarina"
      ]
    },
    {
      "pokemonId": "kingambit",
      "usageRank": 17,
      "moveUsage": [
        {
          "id": "sucker-punch",
          "percent": 98.8
        },
        {
          "id": "kowtow-cleave",
          "percent": 97.9
        },
        {
          "id": "iron-head",
          "percent": 79.4
        },
        {
          "id": "low-kick",
          "percent": 50.1
        },
        {
          "id": "protect",
          "percent": 49.1
        },
        {
          "id": "swords-dance",
          "percent": 18.9
        },
        {
          "id": "brick-break",
          "percent": 2.7
        },
        {
          "id": "assurance",
          "percent": 0.5
        },
        {
          "id": "guillotine",
          "percent": 0.3
        },
        {
          "id": "poison-jab",
          "percent": 0.3
        }
      ],
      "itemUsage": [
        {
          "id": "assault-vest",
          "percent": 26.8
        },
        {
          "id": "life-orb",
          "percent": 24.7
        },
        {
          "id": "chople-berry",
          "percent": 19.7
        },
        {
          "id": "black-glasses",
          "percent": 13.8
        },
        {
          "id": "focus-sash",
          "percent": 8.5
        },
        {
          "id": "occa-berry",
          "percent": 2.3
        },
        {
          "id": "choice-band",
          "percent": 1.8
        },
        {
          "id": "sitrus-berry",
          "percent": 0.3
        },
        {
          "id": "expert-belt",
          "percent": 0.3
        },
        {
          "id": "weakness-policy",
          "percent": 0.3
        }
      ],
      "abilityUsage": [
        {
          "id": "defiant",
          "percent": 95.8
        },
        {
          "id": "supreme-overlord",
          "percent": 4.1
        },
        {
          "id": "pressure",
          "percent": 0.1
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 85.8
        },
        {
          "id": "brave",
          "percent": 12.1
        },
        {
          "id": "careful",
          "percent": 0.5
        },
        {
          "id": "jolly",
          "percent": 0.5
        },
        {
          "id": "impish",
          "percent": 0.4
        },
        {
          "id": "naughty",
          "percent": 0.2
        },
        {
          "id": "sassy",
          "percent": 0.1
        },
        {
          "id": "quiet",
          "percent": 0.1
        },
        {
          "id": "lonely",
          "percent": 0.1
        },
        {
          "id": "relaxed",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 18.1,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 7.3,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 5.9,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 4.6,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4.1,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 1
          }
        },
        {
          "percent": 2.3,
          "points": {
            "hp": 24,
            "attack": 16,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 6,
            "speed": 20
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 0
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 1
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 32,
            "attack": 25,
            "defense": 9,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 32,
            "attack": 25,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 6,
            "speed": 1
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "sneasler",
        "whimsicott",
        "basculegion",
        "garchomp",
        "charizard",
        "heatran",
        "regidrago",
        "farigiraf",
        "froslass"
      ]
    },
    {
      "pokemonId": "salamence",
      "usageRank": 18,
      "moveUsage": [
        {
          "id": "protect",
          "percent": 96.4
        },
        {
          "id": "hyper-voice",
          "percent": 92.5
        },
        {
          "id": "tailwind",
          "percent": 81
        },
        {
          "id": "draco-meteor",
          "percent": 76.7
        },
        {
          "id": "flamethrower",
          "percent": 12.5
        },
        {
          "id": "double-edge",
          "percent": 9.1
        },
        {
          "id": "dragon-pulse",
          "percent": 6.8
        },
        {
          "id": "earthquake",
          "percent": 3.9
        },
        {
          "id": "heat-wave",
          "percent": 3.1
        },
        {
          "id": "dragon-claw",
          "percent": 3.1
        }
      ],
      "itemUsage": [
        {
          "id": "salamencite",
          "percent": 98.3
        },
        {
          "id": "life-orb",
          "percent": 0.3
        },
        {
          "id": "choice-scarf",
          "percent": 0.2
        },
        {
          "id": "focus-sash",
          "percent": 0.2
        },
        {
          "id": "sitrus-berry",
          "percent": 0.1
        },
        {
          "id": "rocky-helmet",
          "percent": 0.1
        },
        {
          "id": "white-herb",
          "percent": 0.1
        },
        {
          "id": "haban-berry",
          "percent": 0.1
        },
        {
          "id": "expert-belt",
          "percent": 0.1
        }
      ],
      "abilityUsage": [
        {
          "id": "intimidate",
          "percent": 99.3
        },
        {
          "id": "moxie",
          "percent": 0.7
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "timid",
          "percent": 63.4
        },
        {
          "id": "modest",
          "percent": 24.1
        },
        {
          "id": "jolly",
          "percent": 3.4
        },
        {
          "id": "hasty",
          "percent": 3.4
        },
        {
          "id": "adamant",
          "percent": 2.4
        },
        {
          "id": "naive",
          "percent": 1.9
        },
        {
          "id": "lonely",
          "percent": 0.3
        },
        {
          "id": "mild",
          "percent": 0.3
        },
        {
          "id": "calm",
          "percent": 0.1
        },
        {
          "id": "careful",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 39,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4.4,
          "points": {
            "hp": 19,
            "attack": 0,
            "defense": 0,
            "specialAttack": 20,
            "specialDefense": 3,
            "speed": 24
          }
        },
        {
          "percent": 4.3,
          "points": {
            "hp": 1,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 3.7,
          "points": {
            "hp": 13,
            "attack": 0,
            "defense": 0,
            "specialAttack": 15,
            "specialDefense": 6,
            "speed": 32
          }
        },
        {
          "percent": 2.7,
          "points": {
            "hp": 7,
            "attack": 0,
            "defense": 0,
            "specialAttack": 17,
            "specialDefense": 10,
            "speed": 32
          }
        },
        {
          "percent": 2.6,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.5,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 1,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 21,
            "attack": 0,
            "defense": 0,
            "specialAttack": 20,
            "specialDefense": 2,
            "speed": 23
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "heatran",
        "sneasler",
        "primarina",
        "basculegion",
        "tyranitar",
        "raichu",
        "excadrill",
        "regieleki",
        "farigiraf"
      ]
    },
    {
      "pokemonId": "staraptor",
      "usageRank": 19,
      "moveUsage": [
        {
          "id": "close-combat",
          "percent": 99.1
        },
        {
          "id": "protect",
          "percent": 92.3
        },
        {
          "id": "brave-bird",
          "percent": 89.8
        },
        {
          "id": "roost",
          "percent": 50
        },
        {
          "id": "tailwind",
          "percent": 44.1
        },
        {
          "id": "dual-wingbeat",
          "percent": 10
        },
        {
          "id": "final-gambit",
          "percent": 5.3
        },
        {
          "id": "u-turn",
          "percent": 3.8
        },
        {
          "id": "blaze-kick",
          "percent": 2.6
        },
        {
          "id": "steel-wing",
          "percent": 0.6
        }
      ],
      "itemUsage": [
        {
          "id": "staraptite",
          "percent": 95.1
        },
        {
          "id": "choice-scarf",
          "percent": 4.3
        },
        {
          "id": "iron-ball",
          "percent": 0.1
        },
        {
          "id": "life-orb",
          "percent": 0.1
        },
        {
          "id": "choice-band",
          "percent": 0.1
        },
        {
          "id": "focus-sash",
          "percent": 0.1
        }
      ],
      "abilityUsage": [
        {
          "id": "intimidate",
          "percent": 98
        },
        {
          "id": "reckless",
          "percent": 2
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "jolly",
          "percent": 79.8
        },
        {
          "id": "adamant",
          "percent": 16.7
        },
        {
          "id": "careful",
          "percent": 1.9
        },
        {
          "id": "impish",
          "percent": 0.5
        },
        {
          "id": "brave",
          "percent": 0.4
        },
        {
          "id": "hasty",
          "percent": 0.2
        },
        {
          "id": "naive",
          "percent": 0.1
        },
        {
          "id": "naughty",
          "percent": 0.1
        },
        {
          "id": "sassy",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 14.2,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 11.5,
          "points": {
            "hp": 29,
            "attack": 1,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 4,
            "speed": 32
          }
        },
        {
          "percent": 8,
          "points": {
            "hp": 32,
            "attack": 2,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 3.7,
          "points": {
            "hp": 4,
            "attack": 28,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 3.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2.6,
          "points": {
            "hp": 15,
            "attack": 19,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 31,
            "attack": 1,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 31,
            "attack": 0,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 3,
            "speed": 32
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "heatran",
        "rillaboom",
        "whimsicott",
        "regidrago",
        "raichu",
        "primarina",
        "farigiraf",
        "gholdengo",
        "basculegion"
      ]
    },
    {
      "pokemonId": "dondozo",
      "usageRank": 21,
      "moveUsage": [
        {
          "id": "order-up",
          "percent": 87.8
        },
        {
          "id": "protect",
          "percent": 83
        },
        {
          "id": "wave-crash",
          "percent": 81.4
        },
        {
          "id": "earthquake",
          "percent": 74.5
        },
        {
          "id": "body-press",
          "percent": 15.3
        },
        {
          "id": "liquidation",
          "percent": 9.3
        },
        {
          "id": "rock-slide",
          "percent": 9.2
        },
        {
          "id": "avalanche",
          "percent": 7.8
        },
        {
          "id": "heavy-slam",
          "percent": 5.2
        },
        {
          "id": "stomping-tantrum",
          "percent": 4.3
        }
      ],
      "itemUsage": [
        {
          "id": "leftovers",
          "percent": 79.1
        },
        {
          "id": "assault-vest",
          "percent": 8.4
        },
        {
          "id": "life-orb",
          "percent": 3.2
        },
        {
          "id": "sitrus-berry",
          "percent": 2.3
        },
        {
          "id": "choice-band",
          "percent": 1.7
        },
        {
          "id": "weakness-policy",
          "percent": 1.3
        },
        {
          "id": "rocky-helmet",
          "percent": 0.9
        },
        {
          "id": "chesto-berry",
          "percent": 0.9
        },
        {
          "id": "lum-berry",
          "percent": 0.3
        },
        {
          "id": "white-herb",
          "percent": 0.3
        }
      ],
      "abilityUsage": [
        {
          "id": "unaware",
          "percent": 82.1
        },
        {
          "id": "oblivious",
          "percent": 16.8
        },
        {
          "id": "water-veil",
          "percent": 1.1
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 59
        },
        {
          "id": "jolly",
          "percent": 15
        },
        {
          "id": "careful",
          "percent": 11.5
        },
        {
          "id": "impish",
          "percent": 9.7
        },
        {
          "id": "brave",
          "percent": 2.5
        },
        {
          "id": "sassy",
          "percent": 0.5
        },
        {
          "id": "lonely",
          "percent": 0.4
        },
        {
          "id": "relaxed",
          "percent": 0.3
        },
        {
          "id": "modest",
          "percent": 0.2
        },
        {
          "id": "naughty",
          "percent": 0.2
        }
      ],
      "statPointsUsage": [
        {
          "percent": 11.6,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 7.3,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 5.6,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 3.5,
          "points": {
            "hp": 15,
            "attack": 10,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 9,
            "speed": 32
          }
        },
        {
          "percent": 2.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 2.4,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 2.3,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 32,
            "attack": 2,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "tatsugiri",
        "rillaboom",
        "whimsicott",
        "heatran",
        "incineroar",
        "regieleki",
        "sneasler",
        "glimmora",
        "regidrago"
      ]
    },
    {
      "pokemonId": "sylveon",
      "usageRank": 23,
      "moveUsage": [
        {
          "id": "hyper-voice",
          "percent": 99.7
        },
        {
          "id": "hyper-beam",
          "percent": 59.8
        },
        {
          "id": "detect",
          "percent": 53.7
        },
        {
          "id": "quick-attack",
          "percent": 46.3
        },
        {
          "id": "moonblast",
          "percent": 30.9
        },
        {
          "id": "protect",
          "percent": 23.7
        },
        {
          "id": "mystical-fire",
          "percent": 18.1
        },
        {
          "id": "calm-mind",
          "percent": 17.8
        },
        {
          "id": "yawn",
          "percent": 16.9
        },
        {
          "id": "shadow-ball",
          "percent": 7.9
        }
      ],
      "itemUsage": [
        {
          "id": "fairy-feather",
          "percent": 64.9
        },
        {
          "id": "choice-specs",
          "percent": 21
        },
        {
          "id": "life-orb",
          "percent": 5.2
        },
        {
          "id": "leftovers",
          "percent": 2.7
        },
        {
          "id": "sitrus-berry",
          "percent": 1.4
        },
        {
          "id": "assault-vest",
          "percent": 1
        },
        {
          "id": "quick-claw",
          "percent": 0.7
        },
        {
          "id": "choice-scarf",
          "percent": 0.5
        },
        {
          "id": "focus-sash",
          "percent": 0.5
        },
        {
          "id": "grassy-seed",
          "percent": 0.4
        }
      ],
      "abilityUsage": [
        {
          "id": "pixilate",
          "percent": 99.9
        },
        {
          "id": "cute-charm",
          "percent": 0.1
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "modest",
          "percent": 78.3
        },
        {
          "id": "quiet",
          "percent": 16
        },
        {
          "id": "bold",
          "percent": 2
        },
        {
          "id": "timid",
          "percent": 1.6
        },
        {
          "id": "calm",
          "percent": 0.9
        },
        {
          "id": "relaxed",
          "percent": 0.6
        },
        {
          "id": "mild",
          "percent": 0.2
        },
        {
          "id": "sassy",
          "percent": 0.1
        },
        {
          "id": "rash",
          "percent": 0.1
        },
        {
          "id": "jolly",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 13.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 4.8,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 4.3,
          "points": {
            "hp": 7,
            "attack": 0,
            "defense": 32,
            "specialAttack": 20,
            "specialDefense": 0,
            "speed": 7
          }
        },
        {
          "percent": 3.1,
          "points": {
            "hp": 22,
            "attack": 0,
            "defense": 14,
            "specialAttack": 20,
            "specialDefense": 0,
            "speed": 10
          }
        },
        {
          "percent": 2.6,
          "points": {
            "hp": 9,
            "attack": 0,
            "defense": 22,
            "specialAttack": 20,
            "specialDefense": 0,
            "speed": 15
          }
        },
        {
          "percent": 2.6,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 2.5,
          "points": {
            "hp": 7,
            "attack": 0,
            "defense": 23,
            "specialAttack": 20,
            "specialDefense": 0,
            "speed": 16
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 32,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 32,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "farigiraf",
        "heatran",
        "sneasler",
        "incineroar",
        "garchomp",
        "basculegion",
        "raichu",
        "charizard",
        "regieleki"
      ]
    },
    {
      "pokemonId": "tatsugiri",
      "usageRank": 24,
      "moveUsage": [
        {
          "id": "muddy-water",
          "percent": 84.3
        },
        {
          "id": "protect",
          "percent": 82
        },
        {
          "id": "draco-meteor",
          "percent": 67.9
        },
        {
          "id": "icy-wind",
          "percent": 56.8
        },
        {
          "id": "dragon-pulse",
          "percent": 46.3
        },
        {
          "id": "hydro-pump",
          "percent": 12.8
        },
        {
          "id": "nasty-plot",
          "percent": 12.4
        },
        {
          "id": "endure",
          "percent": 10.3
        },
        {
          "id": "surf",
          "percent": 6.5
        },
        {
          "id": "taunt",
          "percent": 5.9
        }
      ],
      "itemUsage": [
        {
          "id": "tatsugirinite",
          "percent": 74
        },
        {
          "id": "toxic-orb",
          "percent": 9.6
        },
        {
          "id": "choice-scarf",
          "percent": 6.6
        },
        {
          "id": "focus-sash",
          "percent": 5.6
        },
        {
          "id": "choice-specs",
          "percent": 0.9
        },
        {
          "id": "assault-vest",
          "percent": 0.7
        },
        {
          "id": "life-orb",
          "percent": 0.5
        },
        {
          "id": "sitrus-berry",
          "percent": 0.4
        },
        {
          "id": "haban-berry",
          "percent": 0.3
        },
        {
          "id": "flame-orb",
          "percent": 0.2
        }
      ],
      "abilityUsage": [
        {
          "id": "commander",
          "percent": 82.8
        },
        {
          "id": "storm-drain",
          "percent": 17.2
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "timid",
          "percent": 53.5
        },
        {
          "id": "modest",
          "percent": 38.4
        },
        {
          "id": "bold",
          "percent": 2.1
        },
        {
          "id": "hasty",
          "percent": 2.1
        },
        {
          "id": "calm",
          "percent": 1.2
        },
        {
          "id": "mild",
          "percent": 0.9
        },
        {
          "id": "quiet",
          "percent": 0.7
        },
        {
          "id": "rash",
          "percent": 0.2
        },
        {
          "id": "naive",
          "percent": 0.2
        },
        {
          "id": "relaxed",
          "percent": 0.2
        }
      ],
      "statPointsUsage": [
        {
          "percent": 48,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 5.7,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4.7,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 3.1,
          "points": {
            "hp": 27,
            "attack": 0,
            "defense": 1,
            "specialAttack": 5,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 10,
            "attack": 0,
            "defense": 3,
            "specialAttack": 31,
            "specialDefense": 1,
            "speed": 21
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 2,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 29,
            "attack": 0,
            "defense": 0,
            "specialAttack": 5,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 0.9,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 2
          }
        }
      ],
      "teammatePokemonIds": [
        "dondozo",
        "rillaboom",
        "whimsicott",
        "incineroar",
        "sneasler",
        "heatran",
        "regieleki",
        "regidrago",
        "gengar"
      ]
    },
    {
      "pokemonId": "archaludon",
      "usageRank": 25,
      "moveUsage": [
        {
          "id": "electro-shot",
          "percent": 93.4
        },
        {
          "id": "dragon-pulse",
          "percent": 74
        },
        {
          "id": "flash-cannon",
          "percent": 73
        },
        {
          "id": "snarl",
          "percent": 51.8
        },
        {
          "id": "protect",
          "percent": 44.9
        },
        {
          "id": "aura-sphere",
          "percent": 30.3
        },
        {
          "id": "draco-meteor",
          "percent": 21
        },
        {
          "id": "thunderbolt",
          "percent": 4.4
        },
        {
          "id": "dark-pulse",
          "percent": 1.3
        },
        {
          "id": "steel-beam",
          "percent": 1.2
        }
      ],
      "itemUsage": [
        {
          "id": "assault-vest",
          "percent": 51.7
        },
        {
          "id": "leftovers",
          "percent": 39.3
        },
        {
          "id": "sitrus-berry",
          "percent": 1.8
        },
        {
          "id": "choice-scarf",
          "percent": 1.2
        },
        {
          "id": "chople-berry",
          "percent": 1
        },
        {
          "id": "weakness-policy",
          "percent": 0.9
        },
        {
          "id": "choice-specs",
          "percent": 0.6
        },
        {
          "id": "magnet",
          "percent": 0.5
        },
        {
          "id": "white-herb",
          "percent": 0.5
        },
        {
          "id": "life-orb",
          "percent": 0.4
        }
      ],
      "abilityUsage": [
        {
          "id": "stamina",
          "percent": 95.7
        },
        {
          "id": "sturdy",
          "percent": 2.7
        },
        {
          "id": "stalwart",
          "percent": 1.5
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "modest",
          "percent": 44.8
        },
        {
          "id": "calm",
          "percent": 34.6
        },
        {
          "id": "bold",
          "percent": 12.5
        },
        {
          "id": "timid",
          "percent": 4.6
        },
        {
          "id": "quiet",
          "percent": 1.8
        },
        {
          "id": "sassy",
          "percent": 1
        },
        {
          "id": "adamant",
          "percent": 0.2
        },
        {
          "id": "lonely",
          "percent": 0.1
        },
        {
          "id": "serious",
          "percent": 0.1
        },
        {
          "id": "relaxed",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 3.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 2
          }
        },
        {
          "percent": 3.3,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 2,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 2.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 2.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 2.4,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 1,
            "specialDefense": 25,
            "speed": 8
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 1,
            "specialDefense": 29,
            "speed": 4
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 1,
            "specialAttack": 1,
            "specialDefense": 21,
            "speed": 11
          }
        },
        {
          "percent": 1.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 2
          }
        }
      ],
      "teammatePokemonIds": [
        "pelipper",
        "golisopod",
        "rillaboom",
        "swampert",
        "sneasler",
        "raichu",
        "grimmsnarl",
        "basculegion",
        "politoed",
        "sinistcha"
      ]
    },
    {
      "pokemonId": "pelipper",
      "usageRank": 26,
      "moveUsage": [
        {
          "id": "hurricane",
          "percent": 97.8
        },
        {
          "id": "weather-ball",
          "percent": 81.9
        },
        {
          "id": "wide-guard",
          "percent": 69.1
        },
        {
          "id": "tailwind",
          "percent": 68.7
        },
        {
          "id": "protect",
          "percent": 27.5
        },
        {
          "id": "muddy-water",
          "percent": 14.4
        },
        {
          "id": "helping-hand",
          "percent": 12.2
        },
        {
          "id": "ice-beam",
          "percent": 8.3
        },
        {
          "id": "rain-dance",
          "percent": 4.2
        },
        {
          "id": "u-turn",
          "percent": 3.7
        }
      ],
      "itemUsage": [
        {
          "id": "focus-sash",
          "percent": 39.2
        },
        {
          "id": "sitrus-berry",
          "percent": 22
        },
        {
          "id": "damp-rock",
          "percent": 21.2
        },
        {
          "id": "choice-scarf",
          "percent": 5.3
        },
        {
          "id": "life-orb",
          "percent": 3.7
        },
        {
          "id": "mystic-water",
          "percent": 1.2
        },
        {
          "id": "leftovers",
          "percent": 1
        },
        {
          "id": "rocky-helmet",
          "percent": 0.8
        },
        {
          "id": "quick-claw",
          "percent": 0.8
        },
        {
          "id": "wacan-berry",
          "percent": 0.8
        }
      ],
      "abilityUsage": [
        {
          "id": "drizzle",
          "percent": 99.9
        },
        {
          "id": "keen-eye",
          "percent": 0.1
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "modest",
          "percent": 46.2
        },
        {
          "id": "timid",
          "percent": 22.6
        },
        {
          "id": "bold",
          "percent": 18.1
        },
        {
          "id": "calm",
          "percent": 7.7
        },
        {
          "id": "quiet",
          "percent": 4.2
        },
        {
          "id": "relaxed",
          "percent": 0.4
        },
        {
          "id": "sassy",
          "percent": 0.3
        },
        {
          "id": "mild",
          "percent": 0.2
        },
        {
          "id": "naive",
          "percent": 0.1
        },
        {
          "id": "jolly",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 26.7,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 3.6,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 3.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 10,
            "specialAttack": 17,
            "specialDefense": 7,
            "speed": 0
          }
        },
        {
          "percent": 2.8,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 1,
            "specialAttack": 5,
            "specialDefense": 17,
            "speed": 11
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "archaludon",
        "golisopod",
        "rillaboom",
        "swampert",
        "sneasler",
        "raichu",
        "basculegion",
        "regieleki",
        "grimmsnarl",
        "garchomp"
      ]
    },
    {
      "pokemonId": "metagross",
      "usageRank": 27,
      "moveUsage": [
        {
          "id": "psychic-fangs",
          "percent": 92.9
        },
        {
          "id": "stomping-tantrum",
          "percent": 68.8
        },
        {
          "id": "protect",
          "percent": 61.7
        },
        {
          "id": "iron-head",
          "percent": 45.3
        },
        {
          "id": "bullet-punch",
          "percent": 38.5
        },
        {
          "id": "steel-roller",
          "percent": 36.3
        },
        {
          "id": "ice-punch",
          "percent": 14.7
        },
        {
          "id": "meteor-mash",
          "percent": 10.5
        },
        {
          "id": "body-press",
          "percent": 4.9
        },
        {
          "id": "explosion",
          "percent": 4.7
        }
      ],
      "itemUsage": [
        {
          "id": "metagrossite",
          "percent": 87.9
        },
        {
          "id": "assault-vest",
          "percent": 3.8
        },
        {
          "id": "choice-band",
          "percent": 2.5
        },
        {
          "id": "life-orb",
          "percent": 1.1
        },
        {
          "id": "weakness-policy",
          "percent": 1.1
        },
        {
          "id": "normal-gem",
          "percent": 0.8
        },
        {
          "id": "choice-scarf",
          "percent": 0.5
        },
        {
          "id": "leftovers",
          "percent": 0.3
        },
        {
          "id": "sitrus-berry",
          "percent": 0.2
        },
        {
          "id": "metal-coat",
          "percent": 0.2
        }
      ],
      "abilityUsage": [
        {
          "id": "clear-body",
          "percent": 99.6
        },
        {
          "id": "light-metal",
          "percent": 0.4
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 56
        },
        {
          "id": "jolly",
          "percent": 39.7
        },
        {
          "id": "brave",
          "percent": 1.3
        },
        {
          "id": "careful",
          "percent": 1.2
        },
        {
          "id": "impish",
          "percent": 1
        },
        {
          "id": "relaxed",
          "percent": 0.2
        },
        {
          "id": "lonely",
          "percent": 0.1
        },
        {
          "id": "naive",
          "percent": 0.1
        },
        {
          "id": "sassy",
          "percent": 0.1
        },
        {
          "id": "hasty",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 27.4,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 14.3,
          "points": {
            "hp": 31,
            "attack": 25,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 8
          }
        },
        {
          "percent": 3.3,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 2.6,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 14,
            "attack": 20,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 1.1,
          "points": {
            "hp": 22,
            "attack": 12,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.1,
          "points": {
            "hp": 9,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 25
          }
        }
      ],
      "teammatePokemonIds": [
        "whimsicott",
        "regidrago",
        "sneasler",
        "rillaboom",
        "charizard",
        "garchomp",
        "incineroar",
        "regieleki"
      ]
    },
    {
      "pokemonId": "tyranitar",
      "usageRank": 28,
      "moveUsage": [
        {
          "id": "rock-slide",
          "percent": 97.8
        },
        {
          "id": "knock-off",
          "percent": 95.5
        },
        {
          "id": "protect",
          "percent": 79.3
        },
        {
          "id": "low-kick",
          "percent": 37.7
        },
        {
          "id": "dragon-dance",
          "percent": 31.1
        },
        {
          "id": "ice-punch",
          "percent": 18.3
        },
        {
          "id": "high-horsepower",
          "percent": 13.2
        },
        {
          "id": "earthquake",
          "percent": 3.4
        },
        {
          "id": "crunch",
          "percent": 2.9
        },
        {
          "id": "fire-punch",
          "percent": 2.8
        }
      ],
      "itemUsage": [
        {
          "id": "tyranitarite",
          "percent": 67
        },
        {
          "id": "assault-vest",
          "percent": 14.4
        },
        {
          "id": "weakness-policy",
          "percent": 5.6
        },
        {
          "id": "choice-scarf",
          "percent": 2.8
        },
        {
          "id": "chople-berry",
          "percent": 2.4
        },
        {
          "id": "focus-sash",
          "percent": 1.9
        },
        {
          "id": "choice-band",
          "percent": 1.4
        },
        {
          "id": "life-orb",
          "percent": 1.3
        },
        {
          "id": "leftovers",
          "percent": 0.4
        },
        {
          "id": "sitrus-berry",
          "percent": 0.4
        }
      ],
      "abilityUsage": [
        {
          "id": "sand-stream",
          "percent": 99.4
        },
        {
          "id": "unnerve",
          "percent": 0.6
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 46.1
        },
        {
          "id": "jolly",
          "percent": 42.5
        },
        {
          "id": "brave",
          "percent": 5.8
        },
        {
          "id": "careful",
          "percent": 2.1
        },
        {
          "id": "impish",
          "percent": 2
        },
        {
          "id": "relaxed",
          "percent": 0.4
        },
        {
          "id": "sassy",
          "percent": 0.3
        },
        {
          "id": "modest",
          "percent": 0.2
        },
        {
          "id": "quiet",
          "percent": 0.1
        },
        {
          "id": "serious",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 16.5,
          "points": {
            "hp": 18,
            "attack": 16,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 13.5,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 7.9,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 4.8,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 3.6,
          "points": {
            "hp": 17,
            "attack": 17,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.4,
          "points": {
            "hp": 16,
            "attack": 18,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 1.6,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 0.9,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "excadrill",
        "rillaboom",
        "salamence",
        "heatran",
        "sneasler",
        "milotic",
        "primarina",
        "sinistcha",
        "staraptor",
        "gholdengo"
      ]
    },
    {
      "pokemonId": "latias",
      "usageRank": 29,
      "moveUsage": [
        {
          "id": "mist-ball",
          "percent": 93
        },
        {
          "id": "tailwind",
          "percent": 63.3
        },
        {
          "id": "protect",
          "percent": 54.6
        },
        {
          "id": "draco-meteor",
          "percent": 53.4
        },
        {
          "id": "dragon-pulse",
          "percent": 30.3
        },
        {
          "id": "recover",
          "percent": 29.4
        },
        {
          "id": "calm-mind",
          "percent": 22.1
        },
        {
          "id": "aura-sphere",
          "percent": 12.4
        },
        {
          "id": "icy-wind",
          "percent": 4.8
        },
        {
          "id": "psych-up",
          "percent": 4.3
        }
      ],
      "itemUsage": [
        {
          "id": "latiasite",
          "percent": 51.3
        },
        {
          "id": "sitrus-berry",
          "percent": 14.6
        },
        {
          "id": "haban-berry",
          "percent": 12.3
        },
        {
          "id": "leftovers",
          "percent": 4.5
        },
        {
          "id": "rocky-helmet",
          "percent": 4.3
        },
        {
          "id": "grassy-seed",
          "percent": 2
        },
        {
          "id": "life-orb",
          "percent": 1.7
        },
        {
          "id": "weakness-policy",
          "percent": 1.2
        },
        {
          "id": "choice-scarf",
          "percent": 1.1
        },
        {
          "id": "colbur-berry",
          "percent": 1.1
        }
      ],
      "abilityUsage": [
        {
          "id": "levitate",
          "percent": 100
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "timid",
          "percent": 68.4
        },
        {
          "id": "modest",
          "percent": 13.2
        },
        {
          "id": "calm",
          "percent": 11.4
        },
        {
          "id": "bold",
          "percent": 6.6
        },
        {
          "id": "adamant",
          "percent": 0.1
        },
        {
          "id": "impish",
          "percent": 0.1
        },
        {
          "id": "hasty",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 15.4,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 8.4,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 17,
            "specialAttack": 0,
            "specialDefense": 10,
            "speed": 7
          }
        },
        {
          "percent": 4.8,
          "points": {
            "hp": 28,
            "attack": 0,
            "defense": 10,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 28
          }
        },
        {
          "percent": 4,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 2,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 31,
            "attack": 0,
            "defense": 3,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 6,
            "specialDefense": 0,
            "speed": 26
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 22,
            "attack": 0,
            "defense": 0,
            "specialAttack": 15,
            "specialDefense": 1,
            "speed": 28
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 28,
            "attack": 0,
            "defense": 3,
            "specialAttack": 7,
            "specialDefense": 3,
            "speed": 25
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 20,
            "attack": 0,
            "defense": 2,
            "specialAttack": 12,
            "specialDefense": 0,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "heatran",
        "sneasler",
        "primarina",
        "regieleki",
        "incineroar",
        "froslass",
        "raichu",
        "kingambit"
      ]
    },
    {
      "pokemonId": "golisopod",
      "usageRank": 30,
      "moveUsage": [
        {
          "id": "leech-life",
          "percent": 94.8
        },
        {
          "id": "iron-head",
          "percent": 74.2
        },
        {
          "id": "sucker-punch",
          "percent": 63
        },
        {
          "id": "protect",
          "percent": 59.4
        },
        {
          "id": "drill-run",
          "percent": 26.7
        },
        {
          "id": "swords-dance",
          "percent": 22.9
        },
        {
          "id": "first-impression",
          "percent": 19.2
        },
        {
          "id": "liquidation",
          "percent": 11.6
        },
        {
          "id": "wide-guard",
          "percent": 6.4
        },
        {
          "id": "aqua-jet",
          "percent": 6.3
        }
      ],
      "itemUsage": [
        {
          "id": "golisopite",
          "percent": 96.8
        },
        {
          "id": "life-orb",
          "percent": 1.1
        },
        {
          "id": "assault-vest",
          "percent": 0.6
        },
        {
          "id": "sitrus-berry",
          "percent": 0.4
        },
        {
          "id": "choice-band",
          "percent": 0.3
        },
        {
          "id": "silver-powder",
          "percent": 0.1
        },
        {
          "id": "psychic-seed",
          "percent": 0.1
        },
        {
          "id": "mystic-water",
          "percent": 0.1
        },
        {
          "id": "quick-claw",
          "percent": 0.1
        }
      ],
      "abilityUsage": [
        {
          "id": "emergency-exit",
          "percent": 100
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 66
        },
        {
          "id": "brave",
          "percent": 28.3
        },
        {
          "id": "careful",
          "percent": 2.8
        },
        {
          "id": "sassy",
          "percent": 1
        },
        {
          "id": "jolly",
          "percent": 0.7
        },
        {
          "id": "impish",
          "percent": 0.5
        },
        {
          "id": "relaxed",
          "percent": 0.4
        },
        {
          "id": "serious",
          "percent": 0.2
        },
        {
          "id": "naughty",
          "percent": 0.2
        },
        {
          "id": "lonely",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 39.2,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 6.4,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 3.4,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 1
          }
        },
        {
          "percent": 3.4,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 2.7,
          "points": {
            "hp": 31,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 3,
            "speed": 0
          }
        },
        {
          "percent": 2.4,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 32,
            "attack": 30,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 4,
            "speed": 0
          }
        },
        {
          "percent": 1.6,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 32,
            "attack": 31,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 2
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "pelipper",
        "archaludon",
        "rillaboom",
        "farigiraf",
        "sneasler",
        "heatran",
        "primarina",
        "regieleki",
        "raichu"
      ]
    },
    {
      "pokemonId": "latios",
      "usageRank": 31,
      "moveUsage": [
        {
          "id": "luster-purge",
          "percent": 94.9
        },
        {
          "id": "draco-meteor",
          "percent": 78.3
        },
        {
          "id": "protect",
          "percent": 51
        },
        {
          "id": "tailwind",
          "percent": 39.3
        },
        {
          "id": "aura-sphere",
          "percent": 35.1
        },
        {
          "id": "flip-turn",
          "percent": 16.7
        },
        {
          "id": "dragon-pulse",
          "percent": 16.5
        },
        {
          "id": "ice-beam",
          "percent": 10.7
        },
        {
          "id": "trick",
          "percent": 10.6
        },
        {
          "id": "simple-beam",
          "percent": 8.9
        }
      ],
      "itemUsage": [
        {
          "id": "latiosite",
          "percent": 28
        },
        {
          "id": "choice-scarf",
          "percent": 25.9
        },
        {
          "id": "life-orb",
          "percent": 21.1
        },
        {
          "id": "choice-specs",
          "percent": 7.2
        },
        {
          "id": "focus-sash",
          "percent": 7.1
        },
        {
          "id": "haban-berry",
          "percent": 2
        },
        {
          "id": "sitrus-berry",
          "percent": 1.9
        },
        {
          "id": "assault-vest",
          "percent": 0.9
        },
        {
          "id": "colbur-berry",
          "percent": 0.9
        },
        {
          "id": "white-herb",
          "percent": 0.8
        }
      ],
      "abilityUsage": [
        {
          "id": "levitate",
          "percent": 100
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "timid",
          "percent": 77
        },
        {
          "id": "modest",
          "percent": 21
        },
        {
          "id": "bold",
          "percent": 0.7
        },
        {
          "id": "calm",
          "percent": 0.5
        },
        {
          "id": "quiet",
          "percent": 0.2
        },
        {
          "id": "jolly",
          "percent": 0.1
        },
        {
          "id": "hasty",
          "percent": 0.1
        },
        {
          "id": "adamant",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 66.9,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 6,
          "points": {
            "hp": 4,
            "attack": 0,
            "defense": 17,
            "specialAttack": 20,
            "specialDefense": 0,
            "speed": 25
          }
        },
        {
          "percent": 2.5,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.1,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 1.1,
          "points": {
            "hp": 4,
            "attack": 0,
            "defense": 0,
            "specialAttack": 30,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 2,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 0.7,
          "points": {
            "hp": 1,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 0.7,
          "points": {
            "hp": 14,
            "attack": 0,
            "defense": 0,
            "specialAttack": 20,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 0.6,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "heatran",
        "sneasler",
        "raichu",
        "primarina",
        "whimsicott",
        "regieleki",
        "armarouge"
      ]
    },
    {
      "pokemonId": "sinistcha",
      "usageRank": 32,
      "moveUsage": [
        {
          "id": "matcha-gotcha",
          "percent": 97.5
        },
        {
          "id": "rage-powder",
          "percent": 93.5
        },
        {
          "id": "trick-room",
          "percent": 56.6
        },
        {
          "id": "protect",
          "percent": 51
        },
        {
          "id": "life-dew",
          "percent": 40.7
        },
        {
          "id": "strength-sap",
          "percent": 28
        },
        {
          "id": "shadow-ball",
          "percent": 19.6
        },
        {
          "id": "psych-up",
          "percent": 3.1
        },
        {
          "id": "scald",
          "percent": 2.1
        },
        {
          "id": "calm-mind",
          "percent": 1.2
        }
      ],
      "itemUsage": [
        {
          "id": "sitrus-berry",
          "percent": 32.8
        },
        {
          "id": "rocky-helmet",
          "percent": 14.9
        },
        {
          "id": "colbur-berry",
          "percent": 9.6
        },
        {
          "id": "leftovers",
          "percent": 9.2
        },
        {
          "id": "occa-berry",
          "percent": 8.4
        },
        {
          "id": "kasib-berry",
          "percent": 6.1
        },
        {
          "id": "focus-sash",
          "percent": 3.9
        },
        {
          "id": "big-root",
          "percent": 2.2
        },
        {
          "id": "eject-button",
          "percent": 2.1
        },
        {
          "id": "bright-powder",
          "percent": 1.5
        }
      ],
      "abilityUsage": [
        {
          "id": "hospitality",
          "percent": 96.9
        },
        {
          "id": "heatproof",
          "percent": 3.1
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "bold",
          "percent": 45.5
        },
        {
          "id": "calm",
          "percent": 24.7
        },
        {
          "id": "modest",
          "percent": 9.3
        },
        {
          "id": "relaxed",
          "percent": 7.8
        },
        {
          "id": "sassy",
          "percent": 6.4
        },
        {
          "id": "quiet",
          "percent": 3.9
        },
        {
          "id": "timid",
          "percent": 1.5
        },
        {
          "id": "lax",
          "percent": 0.2
        },
        {
          "id": "mild",
          "percent": 0.1
        },
        {
          "id": "serious",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 14.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 14,
            "specialAttack": 0,
            "specialDefense": 20,
            "speed": 0
          }
        },
        {
          "percent": 9.4,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 4,
            "specialAttack": 0,
            "specialDefense": 30,
            "speed": 0
          }
        },
        {
          "percent": 7.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 6.3,
          "points": {
            "hp": 29,
            "attack": 0,
            "defense": 14,
            "specialAttack": 0,
            "specialDefense": 23,
            "speed": 0
          }
        },
        {
          "percent": 3.4,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 24,
            "specialAttack": 0,
            "specialDefense": 10,
            "speed": 0
          }
        },
        {
          "percent": 3.2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 14,
            "specialAttack": 0,
            "specialDefense": 19,
            "speed": 1
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 2,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "incineroar",
        "heatran",
        "tyranitar",
        "staraptor",
        "sneasler",
        "archaludon",
        "excadrill",
        "pelipper",
        "primarina",
        "grimmsnarl"
      ]
    },
    {
      "pokemonId": "armarouge",
      "usageRank": 33,
      "moveUsage": [
        {
          "id": "expanding-force",
          "percent": 93.2
        },
        {
          "id": "armor-cannon",
          "percent": 59.3
        },
        {
          "id": "protect",
          "percent": 47.1
        },
        {
          "id": "heat-wave",
          "percent": 44
        },
        {
          "id": "wide-guard",
          "percent": 40.9
        },
        {
          "id": "endure",
          "percent": 31.5
        },
        {
          "id": "aura-sphere",
          "percent": 29.4
        },
        {
          "id": "stored-power",
          "percent": 14.8
        },
        {
          "id": "trick-room",
          "percent": 13.4
        },
        {
          "id": "scorching-sands",
          "percent": 8.4
        }
      ],
      "itemUsage": [
        {
          "id": "weakness-policy",
          "percent": 58.8
        },
        {
          "id": "life-orb",
          "percent": 16.3
        },
        {
          "id": "focus-sash",
          "percent": 14.7
        },
        {
          "id": "psychic-seed",
          "percent": 1.9
        },
        {
          "id": "colbur-berry",
          "percent": 1.2
        },
        {
          "id": "sitrus-berry",
          "percent": 1.1
        },
        {
          "id": "twisted-spoon",
          "percent": 0.9
        },
        {
          "id": "assault-vest",
          "percent": 0.8
        },
        {
          "id": "choice-specs",
          "percent": 0.5
        },
        {
          "id": "charcoal",
          "percent": 0.5
        }
      ],
      "abilityUsage": [
        {
          "id": "weak-armor",
          "percent": 69.5
        },
        {
          "id": "flash-fire",
          "percent": 30.5
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "modest",
          "percent": 70.7
        },
        {
          "id": "timid",
          "percent": 16.8
        },
        {
          "id": "quiet",
          "percent": 10
        },
        {
          "id": "sassy",
          "percent": 0.7
        },
        {
          "id": "bold",
          "percent": 0.6
        },
        {
          "id": "calm",
          "percent": 0.6
        },
        {
          "id": "mild",
          "percent": 0.3
        },
        {
          "id": "relaxed",
          "percent": 0.2
        }
      ],
      "statPointsUsage": [
        {
          "percent": 33.8,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 6.8,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 4.9,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4.8,
          "points": {
            "hp": 1,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4.3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 3.9,
          "points": {
            "hp": 1,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 2.8,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2.6,
          "points": {
            "hp": 17,
            "attack": 0,
            "defense": 0,
            "specialAttack": 25,
            "specialDefense": 0,
            "speed": 24
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 9,
            "attack": 0,
            "defense": 0,
            "specialAttack": 25,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1,
          "points": {
            "hp": 9,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 1,
            "speed": 23
          }
        }
      ],
      "teammatePokemonIds": [
        "sneasler",
        "whimsicott",
        "gardevoir",
        "regidrago",
        "primarina",
        "latios",
        "garchomp",
        "raichu",
        "basculegion"
      ]
    },
    {
      "pokemonId": "gardevoir",
      "usageRank": 34,
      "moveUsage": [
        {
          "id": "hyper-voice",
          "percent": 93.8
        },
        {
          "id": "protect",
          "percent": 93.1
        },
        {
          "id": "expanding-force",
          "percent": 86.5
        },
        {
          "id": "thunderbolt",
          "percent": 28.9
        },
        {
          "id": "aura-sphere",
          "percent": 13.9
        },
        {
          "id": "trick-room",
          "percent": 13.4
        },
        {
          "id": "mystical-fire",
          "percent": 12.5
        },
        {
          "id": "calm-mind",
          "percent": 11.2
        },
        {
          "id": "moonblast",
          "percent": 9.8
        },
        {
          "id": "psychic",
          "percent": 8.5
        }
      ],
      "itemUsage": [
        {
          "id": "gardevoirite",
          "percent": 95
        },
        {
          "id": "choice-scarf",
          "percent": 1.4
        },
        {
          "id": "focus-sash",
          "percent": 1
        },
        {
          "id": "life-orb",
          "percent": 0.5
        },
        {
          "id": "fairy-feather",
          "percent": 0.3
        },
        {
          "id": "choice-specs",
          "percent": 0.3
        },
        {
          "id": "assault-vest",
          "percent": 0.3
        },
        {
          "id": "kebia-berry",
          "percent": 0.3
        },
        {
          "id": "sitrus-berry",
          "percent": 0.2
        },
        {
          "id": "bright-powder",
          "percent": 0.1
        }
      ],
      "abilityUsage": [
        {
          "id": "trace",
          "percent": 72.2
        },
        {
          "id": "telepathy",
          "percent": 17.3
        },
        {
          "id": "synchronize",
          "percent": 10.5
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "modest",
          "percent": 69
        },
        {
          "id": "timid",
          "percent": 23.8
        },
        {
          "id": "quiet",
          "percent": 5.2
        },
        {
          "id": "bold",
          "percent": 1.2
        },
        {
          "id": "calm",
          "percent": 0.4
        },
        {
          "id": "mild",
          "percent": 0.2
        },
        {
          "id": "relaxed",
          "percent": 0.2
        },
        {
          "id": "hasty",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 27.4,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 7.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 4.6,
          "points": {
            "hp": 8,
            "attack": 0,
            "defense": 1,
            "specialAttack": 25,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4.5,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.6,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 2.6,
          "points": {
            "hp": 1,
            "attack": 0,
            "defense": 2,
            "specialAttack": 31,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 29,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 5
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "sneasler",
        "regidrago",
        "whimsicott",
        "armarouge",
        "heatran",
        "garchomp",
        "basculegion",
        "rillaboom",
        "incineroar"
      ]
    },
    {
      "pokemonId": "terrakion",
      "usageRank": 35,
      "moveUsage": [
        {
          "id": "rock-slide",
          "percent": 96
        },
        {
          "id": "protect",
          "percent": 73.9
        },
        {
          "id": "sacred-sword",
          "percent": 62.3
        },
        {
          "id": "close-combat",
          "percent": 40.8
        },
        {
          "id": "high-horsepower",
          "percent": 40
        },
        {
          "id": "earthquake",
          "percent": 19.4
        },
        {
          "id": "iron-head",
          "percent": 14.8
        },
        {
          "id": "poison-jab",
          "percent": 14.3
        },
        {
          "id": "upper-hand",
          "percent": 8.2
        },
        {
          "id": "head-smash",
          "percent": 7.3
        }
      ],
      "itemUsage": [
        {
          "id": "life-orb",
          "percent": 45.8
        },
        {
          "id": "choice-band",
          "percent": 12.4
        },
        {
          "id": "focus-sash",
          "percent": 8.8
        },
        {
          "id": "choice-scarf",
          "percent": 5.6
        },
        {
          "id": "assault-vest",
          "percent": 5
        },
        {
          "id": "chople-berry",
          "percent": 4.7
        },
        {
          "id": "sitrus-berry",
          "percent": 2.5
        },
        {
          "id": "white-herb",
          "percent": 2.1
        },
        {
          "id": "hard-stone",
          "percent": 2.1
        },
        {
          "id": "rindo-berry",
          "percent": 1.6
        }
      ],
      "abilityUsage": [
        {
          "id": "justified",
          "percent": 100
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "jolly",
          "percent": 77.1
        },
        {
          "id": "adamant",
          "percent": 19.9
        },
        {
          "id": "impish",
          "percent": 1.8
        },
        {
          "id": "brave",
          "percent": 0.7
        },
        {
          "id": "careful",
          "percent": 0.2
        },
        {
          "id": "timid",
          "percent": 0.1
        },
        {
          "id": "sassy",
          "percent": 0.1
        },
        {
          "id": "relaxed",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 64.6,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4.5,
          "points": {
            "hp": 1,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 3,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 1,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.1,
          "points": {
            "hp": 7,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 27
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 3,
            "attack": 31,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 30,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 4
          }
        },
        {
          "percent": 0.7,
          "points": {
            "hp": 32,
            "attack": 2,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 0.7,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 0.7,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        }
      ],
      "teammatePokemonIds": [
        "whimsicott",
        "rillaboom",
        "regidrago",
        "charizard",
        "heatran",
        "gholdengo",
        "farigiraf",
        "raichu",
        "froslass",
        "incineroar"
      ]
    },
    {
      "pokemonId": "milotic",
      "usageRank": 36,
      "moveUsage": [
        {
          "id": "protect",
          "percent": 71.6
        },
        {
          "id": "scald",
          "percent": 70.4
        },
        {
          "id": "ice-beam",
          "percent": 58.4
        },
        {
          "id": "haze",
          "percent": 39.9
        },
        {
          "id": "icy-wind",
          "percent": 39.8
        },
        {
          "id": "muddy-water",
          "percent": 29.9
        },
        {
          "id": "recover",
          "percent": 20.4
        },
        {
          "id": "coil",
          "percent": 19.7
        },
        {
          "id": "hypnosis",
          "percent": 18.5
        },
        {
          "id": "life-dew",
          "percent": 10.7
        }
      ],
      "itemUsage": [
        {
          "id": "leftovers",
          "percent": 55.6
        },
        {
          "id": "sitrus-berry",
          "percent": 21.1
        },
        {
          "id": "rindo-berry",
          "percent": 7.9
        },
        {
          "id": "flame-orb",
          "percent": 2.7
        },
        {
          "id": "choice-scarf",
          "percent": 2.2
        },
        {
          "id": "grassy-seed",
          "percent": 1.4
        },
        {
          "id": "assault-vest",
          "percent": 1.3
        },
        {
          "id": "mystic-water",
          "percent": 0.9
        },
        {
          "id": "psychic-seed",
          "percent": 0.8
        }
      ],
      "abilityUsage": [
        {
          "id": "competitive",
          "percent": 96.5
        },
        {
          "id": "marvel-scale",
          "percent": 3.2
        },
        {
          "id": "cute-charm",
          "percent": 0.2
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "calm",
          "percent": 39
        },
        {
          "id": "modest",
          "percent": 28.9
        },
        {
          "id": "bold",
          "percent": 24.2
        },
        {
          "id": "timid",
          "percent": 3.3
        },
        {
          "id": "quiet",
          "percent": 2.1
        },
        {
          "id": "sassy",
          "percent": 0.9
        },
        {
          "id": "relaxed",
          "percent": 0.8
        },
        {
          "id": "bashful",
          "percent": 0.2
        },
        {
          "id": "mild",
          "percent": 0.1
        },
        {
          "id": "gentle",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 7.1,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 17,
            "specialAttack": 8,
            "specialDefense": 5,
            "speed": 4
          }
        },
        {
          "percent": 5.9,
          "points": {
            "hp": 30,
            "attack": 0,
            "defense": 27,
            "specialAttack": 5,
            "specialDefense": 0,
            "speed": 4
          }
        },
        {
          "percent": 4.9,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 2.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 2,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 30,
            "attack": 0,
            "defense": 11,
            "specialAttack": 0,
            "specialDefense": 25,
            "speed": 0
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 29,
            "specialAttack": 0,
            "specialDefense": 5,
            "speed": 0
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 24,
            "attack": 0,
            "defense": 26,
            "specialAttack": 11,
            "specialDefense": 0,
            "speed": 5
          }
        },
        {
          "percent": 1.1,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "heatran",
        "tyranitar",
        "excadrill",
        "sneasler",
        "salamence",
        "whimsicott",
        "garchomp",
        "incineroar",
        "gholdengo"
      ]
    },
    {
      "pokemonId": "excadrill",
      "usageRank": 37,
      "moveUsage": [
        {
          "id": "iron-head",
          "percent": 98.8
        },
        {
          "id": "protect",
          "percent": 93.4
        },
        {
          "id": "high-horsepower",
          "percent": 91.3
        },
        {
          "id": "rock-slide",
          "percent": 79.3
        },
        {
          "id": "earthquake",
          "percent": 18.5
        },
        {
          "id": "poison-jab",
          "percent": 5
        },
        {
          "id": "megahorn",
          "percent": 2.5
        },
        {
          "id": "swords-dance",
          "percent": 2
        },
        {
          "id": "rock-tomb",
          "percent": 1.7
        },
        {
          "id": "drill-run",
          "percent": 1.4
        }
      ],
      "itemUsage": [
        {
          "id": "focus-sash",
          "percent": 84.2
        },
        {
          "id": "life-orb",
          "percent": 5.6
        },
        {
          "id": "excadrite",
          "percent": 3.7
        },
        {
          "id": "choice-scarf",
          "percent": 2.4
        },
        {
          "id": "choice-band",
          "percent": 2.2
        },
        {
          "id": "assault-vest",
          "percent": 0.5
        },
        {
          "id": "expert-belt",
          "percent": 0.3
        },
        {
          "id": "sitrus-berry",
          "percent": 0.1
        },
        {
          "id": "mirror-herb",
          "percent": 0.1
        },
        {
          "id": "chople-berry",
          "percent": 0.1
        }
      ],
      "abilityUsage": [
        {
          "id": "sand-rush",
          "percent": 94.1
        },
        {
          "id": "mold-breaker",
          "percent": 4.6
        },
        {
          "id": "sand-force",
          "percent": 1.3
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 63.7
        },
        {
          "id": "jolly",
          "percent": 34.4
        },
        {
          "id": "lonely",
          "percent": 0.6
        },
        {
          "id": "brave",
          "percent": 0.4
        },
        {
          "id": "naughty",
          "percent": 0.4
        },
        {
          "id": "hasty",
          "percent": 0.2
        },
        {
          "id": "impish",
          "percent": 0.1
        },
        {
          "id": "timid",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 52,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 23.1,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 8.1,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 4.7,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 1.6,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 1,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 0.4,
          "points": {
            "hp": 1,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 0.4,
          "points": {
            "hp": 9,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 25
          }
        },
        {
          "percent": 0.3,
          "points": {
            "hp": 1,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 0.3,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        }
      ],
      "teammatePokemonIds": [
        "tyranitar",
        "salamence",
        "rillaboom",
        "milotic",
        "heatran",
        "primarina",
        "sneasler",
        "sinistcha",
        "staraptor",
        "gholdengo"
      ]
    },
    {
      "pokemonId": "gengar",
      "usageRank": 38,
      "moveUsage": [
        {
          "id": "shadow-ball",
          "percent": 95.4
        },
        {
          "id": "protect",
          "percent": 93.5
        },
        {
          "id": "sludge-bomb",
          "percent": 83.4
        },
        {
          "id": "perish-song",
          "percent": 57.4
        },
        {
          "id": "disable",
          "percent": 17.3
        },
        {
          "id": "icy-wind",
          "percent": 13.4
        },
        {
          "id": "substitute",
          "percent": 5.7
        },
        {
          "id": "destiny-bond",
          "percent": 4.7
        },
        {
          "id": "sludge-wave",
          "percent": 3.7
        },
        {
          "id": "psychic",
          "percent": 2.7
        }
      ],
      "itemUsage": [
        {
          "id": "gengarite",
          "percent": 91.2
        },
        {
          "id": "focus-sash",
          "percent": 5.9
        },
        {
          "id": "choice-scarf",
          "percent": 0.9
        },
        {
          "id": "life-orb",
          "percent": 0.3
        },
        {
          "id": "choice-specs",
          "percent": 0.3
        },
        {
          "id": "quick-claw",
          "percent": 0.2
        },
        {
          "id": "air-balloon",
          "percent": 0.1
        },
        {
          "id": "colbur-berry",
          "percent": 0.1
        },
        {
          "id": "focus-band",
          "percent": 0.1
        },
        {
          "id": "sitrus-berry",
          "percent": 0.1
        }
      ],
      "abilityUsage": [
        {
          "id": "cursed-body",
          "percent": 100
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "timid",
          "percent": 53.4
        },
        {
          "id": "modest",
          "percent": 40.9
        },
        {
          "id": "calm",
          "percent": 2.7
        },
        {
          "id": "bold",
          "percent": 1.4
        },
        {
          "id": "quiet",
          "percent": 0.6
        },
        {
          "id": "hasty",
          "percent": 0.3
        },
        {
          "id": "jolly",
          "percent": 0.2
        },
        {
          "id": "relaxed",
          "percent": 0.2
        },
        {
          "id": "adamant",
          "percent": 0.1
        },
        {
          "id": "naive",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 19.9,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 5.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 1,
            "specialAttack": 1,
            "specialDefense": 24,
            "speed": 8
          }
        },
        {
          "percent": 3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 9,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 25
          }
        },
        {
          "percent": 2.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 2,
            "specialDefense": 21,
            "speed": 11
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 5,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 29
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 26,
            "speed": 8
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 11,
            "specialAttack": 0,
            "specialDefense": 16,
            "speed": 7
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "incineroar",
        "regidrago",
        "dondozo",
        "whimsicott",
        "tatsugiri",
        "sneasler",
        "primarina",
        "heatran",
        "politoed"
      ]
    },
    {
      "pokemonId": "zangoose",
      "usageRank": 39,
      "moveUsage": [
        {
          "id": "facade",
          "percent": 98.1
        },
        {
          "id": "fake-out",
          "percent": 90.6
        },
        {
          "id": "close-combat",
          "percent": 59
        },
        {
          "id": "knock-off",
          "percent": 57.2
        },
        {
          "id": "protect",
          "percent": 23.8
        },
        {
          "id": "feint",
          "percent": 17.9
        },
        {
          "id": "detect",
          "percent": 16.2
        },
        {
          "id": "quick-attack",
          "percent": 10.6
        },
        {
          "id": "throat-chop",
          "percent": 6.6
        },
        {
          "id": "rock-slide",
          "percent": 2.4
        }
      ],
      "itemUsage": [
        {
          "id": "toxic-orb",
          "percent": 97.9
        },
        {
          "id": "choice-scarf",
          "percent": 1.2
        },
        {
          "id": "iron-ball",
          "percent": 0.2
        },
        {
          "id": "life-orb",
          "percent": 0.1
        },
        {
          "id": "sitrus-berry",
          "percent": 0.1
        },
        {
          "id": "assault-vest",
          "percent": 0.1
        },
        {
          "id": "focus-sash",
          "percent": 0.1
        },
        {
          "id": "silk-scarf",
          "percent": 0.1
        }
      ],
      "abilityUsage": [
        {
          "id": "toxic-boost",
          "percent": 99.8
        },
        {
          "id": "immunity",
          "percent": 0.2
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 47.7
        },
        {
          "id": "jolly",
          "percent": 33.3
        },
        {
          "id": "brave",
          "percent": 17
        },
        {
          "id": "naughty",
          "percent": 0.4
        },
        {
          "id": "impish",
          "percent": 0.3
        },
        {
          "id": "lonely",
          "percent": 0.3
        },
        {
          "id": "hasty",
          "percent": 0.3
        },
        {
          "id": "naive",
          "percent": 0.2
        },
        {
          "id": "relaxed",
          "percent": 0.2
        },
        {
          "id": "sassy",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 35.8,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 10.1,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 7.2,
          "points": {
            "hp": 29,
            "attack": 25,
            "defense": 8,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 4
          }
        },
        {
          "percent": 6.5,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 5.1,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 0
          }
        },
        {
          "percent": 4.7,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 2.9,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 1,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "heatran",
        "farigiraf",
        "whimsicott",
        "regidrago",
        "regieleki",
        "primarina",
        "kingambit",
        "salamence",
        "garchomp"
      ]
    },
    {
      "pokemonId": "talonflame",
      "usageRank": 40,
      "moveUsage": [
        {
          "id": "tailwind",
          "percent": 98.7
        },
        {
          "id": "flare-blitz",
          "percent": 70.6
        },
        {
          "id": "protect",
          "percent": 59.2
        },
        {
          "id": "dual-wingbeat",
          "percent": 49.8
        },
        {
          "id": "brave-bird",
          "percent": 39.9
        },
        {
          "id": "quick-guard",
          "percent": 30.1
        },
        {
          "id": "taunt",
          "percent": 13.1
        },
        {
          "id": "acrobatics",
          "percent": 7.7
        },
        {
          "id": "will-o-wisp",
          "percent": 6.5
        },
        {
          "id": "upper-hand",
          "percent": 5.5
        }
      ],
      "itemUsage": [
        {
          "id": "sharp-beak",
          "percent": 43
        },
        {
          "id": "focus-sash",
          "percent": 23.9
        },
        {
          "id": "life-orb",
          "percent": 10.4
        },
        {
          "id": "expert-belt",
          "percent": 6.2
        },
        {
          "id": "charcoal",
          "percent": 1.2
        },
        {
          "id": "mental-herb",
          "percent": 1
        },
        {
          "id": "wide-lens",
          "percent": 1
        },
        {
          "id": "eject-button",
          "percent": 0.9
        },
        {
          "id": "leftovers",
          "percent": 0.9
        },
        {
          "id": "choice-band",
          "percent": 0.8
        }
      ],
      "abilityUsage": [
        {
          "id": "gale-wings",
          "percent": 99.4
        },
        {
          "id": "flame-body",
          "percent": 0.6
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "jolly",
          "percent": 77.6
        },
        {
          "id": "adamant",
          "percent": 15.5
        },
        {
          "id": "timid",
          "percent": 2.2
        },
        {
          "id": "naive",
          "percent": 1.4
        },
        {
          "id": "modest",
          "percent": 0.9
        },
        {
          "id": "hasty",
          "percent": 0.9
        },
        {
          "id": "lonely",
          "percent": 0.5
        },
        {
          "id": "careful",
          "percent": 0.3
        },
        {
          "id": "naughty",
          "percent": 0.3
        },
        {
          "id": "impish",
          "percent": 0.2
        }
      ],
      "statPointsUsage": [
        {
          "percent": 57.6,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 5.3,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 4.3,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 3.8,
          "points": {
            "hp": 3,
            "attack": 31,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 3.6,
          "points": {
            "hp": 7,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 27
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 6,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 28
          }
        },
        {
          "percent": 1.6,
          "points": {
            "hp": 11,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 23
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "regidrago",
        "rillaboom",
        "garchomp",
        "sneasler",
        "raichu",
        "basculegion",
        "heatran",
        "regieleki",
        "froslass"
      ]
    },
    {
      "pokemonId": "glimmora",
      "usageRank": 41,
      "moveUsage": [
        {
          "id": "power-gem",
          "percent": 95.2
        },
        {
          "id": "spiky-shield",
          "percent": 92.1
        },
        {
          "id": "earth-power",
          "percent": 90.9
        },
        {
          "id": "sludge-bomb",
          "percent": 87.5
        },
        {
          "id": "mortal-spin",
          "percent": 17.9
        },
        {
          "id": "sludge-wave",
          "percent": 5.1
        },
        {
          "id": "toxic-spikes",
          "percent": 3.1
        },
        {
          "id": "energy-ball",
          "percent": 1.7
        },
        {
          "id": "venoshock",
          "percent": 1.1
        },
        {
          "id": "toxic",
          "percent": 1
        }
      ],
      "itemUsage": [
        {
          "id": "glimmoranite",
          "percent": 42.9
        },
        {
          "id": "focus-sash",
          "percent": 35.6
        },
        {
          "id": "life-orb",
          "percent": 10.4
        },
        {
          "id": "assault-vest",
          "percent": 3.6
        },
        {
          "id": "air-balloon",
          "percent": 2.1
        },
        {
          "id": "shuca-berry",
          "percent": 2
        },
        {
          "id": "choice-scarf",
          "percent": 0.7
        },
        {
          "id": "red-card",
          "percent": 0.5
        },
        {
          "id": "sitrus-berry",
          "percent": 0.5
        },
        {
          "id": "expert-belt",
          "percent": 0.3
        }
      ],
      "abilityUsage": [
        {
          "id": "toxic-debris",
          "percent": 98.5
        },
        {
          "id": "corrosion",
          "percent": 1.5
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "modest",
          "percent": 55.1
        },
        {
          "id": "timid",
          "percent": 40.6
        },
        {
          "id": "calm",
          "percent": 1.9
        },
        {
          "id": "bold",
          "percent": 1
        },
        {
          "id": "quiet",
          "percent": 0.3
        },
        {
          "id": "adamant",
          "percent": 0.2
        },
        {
          "id": "jolly",
          "percent": 0.2
        },
        {
          "id": "hasty",
          "percent": 0.2
        },
        {
          "id": "sassy",
          "percent": 0.1
        },
        {
          "id": "brave",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 38.3,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 13.1,
          "points": {
            "hp": 1,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 9.5,
          "points": {
            "hp": 1,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4.5,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 3.3,
          "points": {
            "hp": 19,
            "attack": 0,
            "defense": 0,
            "specialAttack": 20,
            "specialDefense": 0,
            "speed": 27
          }
        },
        {
          "percent": 2.3,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 10,
            "specialDefense": 6,
            "speed": 18
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "whimsicott",
        "rillaboom",
        "dondozo",
        "regidrago",
        "tatsugiri",
        "primarina",
        "heatran",
        "staraptor",
        "garchomp",
        "charizard"
      ]
    },
    {
      "pokemonId": "grimmsnarl",
      "usageRank": 42,
      "moveUsage": [
        {
          "id": "light-screen",
          "percent": 85.7
        },
        {
          "id": "parting-shot",
          "percent": 85.3
        },
        {
          "id": "reflect",
          "percent": 80.2
        },
        {
          "id": "spirit-break",
          "percent": 79.2
        },
        {
          "id": "fake-out",
          "percent": 24.4
        },
        {
          "id": "scary-face",
          "percent": 8.6
        },
        {
          "id": "sucker-punch",
          "percent": 7.7
        },
        {
          "id": "fake-tears",
          "percent": 5.7
        },
        {
          "id": "taunt",
          "percent": 3.9
        },
        {
          "id": "foul-play",
          "percent": 3.4
        }
      ],
      "itemUsage": [
        {
          "id": "light-clay",
          "percent": 80.9
        },
        {
          "id": "sitrus-berry",
          "percent": 4.8
        },
        {
          "id": "roseli-berry",
          "percent": 3.7
        },
        {
          "id": "life-orb",
          "percent": 2.1
        },
        {
          "id": "leftovers",
          "percent": 1.3
        },
        {
          "id": "rocky-helmet",
          "percent": 1.3
        },
        {
          "id": "focus-sash",
          "percent": 0.9
        },
        {
          "id": "black-glasses",
          "percent": 0.7
        },
        {
          "id": "fairy-feather",
          "percent": 0.5
        },
        {
          "id": "babiri-berry",
          "percent": 0.5
        }
      ],
      "abilityUsage": [
        {
          "id": "prankster",
          "percent": 98.9
        },
        {
          "id": "frisk",
          "percent": 1
        },
        {
          "id": "pickpocket",
          "percent": 0.2
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "careful",
          "percent": 44.9
        },
        {
          "id": "impish",
          "percent": 23.8
        },
        {
          "id": "adamant",
          "percent": 11.3
        },
        {
          "id": "sassy",
          "percent": 9
        },
        {
          "id": "calm",
          "percent": 2.4
        },
        {
          "id": "brave",
          "percent": 2.3
        },
        {
          "id": "relaxed",
          "percent": 2.3
        },
        {
          "id": "jolly",
          "percent": 1.8
        },
        {
          "id": "bold",
          "percent": 1.4
        },
        {
          "id": "naughty",
          "percent": 0.2
        }
      ],
      "statPointsUsage": [
        {
          "percent": 17.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 19,
            "specialAttack": 0,
            "specialDefense": 15,
            "speed": 0
          }
        },
        {
          "percent": 4,
          "points": {
            "hp": 29,
            "attack": 0,
            "defense": 22,
            "specialAttack": 0,
            "specialDefense": 15,
            "speed": 0
          }
        },
        {
          "percent": 3.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 17,
            "specialAttack": 0,
            "specialDefense": 17,
            "speed": 0
          }
        },
        {
          "percent": 2.9,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 2.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 15,
            "specialAttack": 0,
            "specialDefense": 19,
            "speed": 0
          }
        },
        {
          "percent": 2.6,
          "points": {
            "hp": 31,
            "attack": 0,
            "defense": 20,
            "specialAttack": 0,
            "specialDefense": 15,
            "speed": 0
          }
        },
        {
          "percent": 2.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 25,
            "specialAttack": 0,
            "specialDefense": 9,
            "speed": 0
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 27,
            "specialAttack": 0,
            "specialDefense": 7,
            "speed": 0
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "archaludon",
        "rillaboom",
        "pelipper",
        "sinistcha",
        "heatran",
        "incineroar",
        "charizard",
        "staraptor",
        "garchomp",
        "venusaur"
      ]
    },
    {
      "pokemonId": "camerupt",
      "usageRank": 43,
      "moveUsage": [
        {
          "id": "earth-power",
          "percent": 98.7
        },
        {
          "id": "protect",
          "percent": 94.2
        },
        {
          "id": "heat-wave",
          "percent": 88.4
        },
        {
          "id": "ancient-power",
          "percent": 82.4
        },
        {
          "id": "eruption",
          "percent": 23.6
        },
        {
          "id": "flamethrower",
          "percent": 2.9
        },
        {
          "id": "flash-cannon",
          "percent": 1.8
        },
        {
          "id": "rock-slide",
          "percent": 1.3
        },
        {
          "id": "earthquake",
          "percent": 1
        },
        {
          "id": "temper-flare",
          "percent": 0.8
        }
      ],
      "itemUsage": [
        {
          "id": "cameruptite",
          "percent": 98.2
        },
        {
          "id": "life-orb",
          "percent": 1
        },
        {
          "id": "shuca-berry",
          "percent": 0.2
        },
        {
          "id": "quick-claw",
          "percent": 0.1
        },
        {
          "id": "choice-scarf",
          "percent": 0.1
        },
        {
          "id": "weakness-policy",
          "percent": 0.1
        },
        {
          "id": "passho-berry",
          "percent": 0.1
        },
        {
          "id": "assault-vest",
          "percent": 0.1
        }
      ],
      "abilityUsage": [
        {
          "id": "solid-rock",
          "percent": 92.6
        },
        {
          "id": "magma-armor",
          "percent": 3.9
        },
        {
          "id": "anger-point",
          "percent": 3.6
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "quiet",
          "percent": 90
        },
        {
          "id": "modest",
          "percent": 8.2
        },
        {
          "id": "brave",
          "percent": 0.9
        },
        {
          "id": "sassy",
          "percent": 0.3
        },
        {
          "id": "relaxed",
          "percent": 0.2
        },
        {
          "id": "calm",
          "percent": 0.1
        },
        {
          "id": "mild",
          "percent": 0.1
        },
        {
          "id": "timid",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 58.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 15.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 7.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 1,
            "speed": 0
          }
        },
        {
          "percent": 1.1,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 1,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 0.7,
          "points": {
            "hp": 30,
            "attack": 0,
            "defense": 11,
            "specialAttack": 25,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 0.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 4,
            "specialAttack": 30,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 0.5,
          "points": {
            "hp": 30,
            "attack": 30,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 5,
            "speed": 0
          }
        },
        {
          "percent": 0.5,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 0.5,
          "points": {
            "hp": 31,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 1,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "farigiraf",
        "rillaboom",
        "primarina",
        "incineroar",
        "raichu",
        "sylveon",
        "kingambit",
        "zangoose",
        "sneasler",
        "regidrago"
      ]
    },
    {
      "pokemonId": "dragonite",
      "usageRank": 44,
      "moveUsage": [
        {
          "id": "protect",
          "percent": 49.3
        },
        {
          "id": "extreme-speed",
          "percent": 46.9
        },
        {
          "id": "dragon-pulse",
          "percent": 35.8
        },
        {
          "id": "tailwind",
          "percent": 33.8
        },
        {
          "id": "dragon-claw",
          "percent": 26.6
        },
        {
          "id": "heat-wave",
          "percent": 23.7
        },
        {
          "id": "stomping-tantrum",
          "percent": 19.3
        },
        {
          "id": "ice-spinner",
          "percent": 18.7
        },
        {
          "id": "haze",
          "percent": 14.4
        },
        {
          "id": "low-kick",
          "percent": 14
        }
      ],
      "itemUsage": [
        {
          "id": "dragoninite",
          "percent": 46.6
        },
        {
          "id": "choice-band",
          "percent": 16.8
        },
        {
          "id": "life-orb",
          "percent": 13
        },
        {
          "id": "weakness-policy",
          "percent": 5.5
        },
        {
          "id": "assault-vest",
          "percent": 4.5
        },
        {
          "id": "leftovers",
          "percent": 2.2
        },
        {
          "id": "haban-berry",
          "percent": 1.3
        },
        {
          "id": "sitrus-berry",
          "percent": 1.2
        },
        {
          "id": "yache-berry",
          "percent": 1.1
        },
        {
          "id": "silk-scarf",
          "percent": 1
        }
      ],
      "abilityUsage": [
        {
          "id": "inner-focus",
          "percent": 52.7
        },
        {
          "id": "multiscale",
          "percent": 47.3
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 45
        },
        {
          "id": "modest",
          "percent": 40.9
        },
        {
          "id": "timid",
          "percent": 4.9
        },
        {
          "id": "jolly",
          "percent": 4.5
        },
        {
          "id": "brave",
          "percent": 1.1
        },
        {
          "id": "quiet",
          "percent": 0.8
        },
        {
          "id": "mild",
          "percent": 0.5
        },
        {
          "id": "careful",
          "percent": 0.5
        },
        {
          "id": "calm",
          "percent": 0.4
        },
        {
          "id": "lonely",
          "percent": 0.3
        }
      ],
      "statPointsUsage": [
        {
          "percent": 18.5,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 15.9,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4.2,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.8,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 2.3,
          "points": {
            "hp": 9,
            "attack": 0,
            "defense": 0,
            "specialAttack": 25,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 1,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 29,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 5
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 1,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "sneasler",
        "heatran",
        "basculegion",
        "regieleki",
        "whimsicott",
        "kingambit",
        "incineroar",
        "primarina",
        "raichu"
      ]
    },
    {
      "pokemonId": "venusaur",
      "usageRank": 45,
      "moveUsage": [
        {
          "id": "sludge-bomb",
          "percent": 90.9
        },
        {
          "id": "protect",
          "percent": 82.2
        },
        {
          "id": "earth-power",
          "percent": 74.6
        },
        {
          "id": "giga-drain",
          "percent": 51.6
        },
        {
          "id": "sleep-powder",
          "percent": 40
        },
        {
          "id": "leaf-storm",
          "percent": 25.7
        },
        {
          "id": "energy-ball",
          "percent": 7.9
        },
        {
          "id": "leech-seed",
          "percent": 6.4
        },
        {
          "id": "solar-beam",
          "percent": 6.2
        },
        {
          "id": "sludge-wave",
          "percent": 3.6
        }
      ],
      "itemUsage": [
        {
          "id": "venusaurite",
          "percent": 46.3
        },
        {
          "id": "focus-sash",
          "percent": 20.6
        },
        {
          "id": "life-orb",
          "percent": 13.9
        },
        {
          "id": "wide-lens",
          "percent": 8
        },
        {
          "id": "assault-vest",
          "percent": 1.9
        },
        {
          "id": "sitrus-berry",
          "percent": 1.7
        },
        {
          "id": "leftovers",
          "percent": 1.4
        },
        {
          "id": "choice-specs",
          "percent": 0.9
        },
        {
          "id": "miracle-seed",
          "percent": 0.8
        },
        {
          "id": "occa-berry",
          "percent": 0.8
        }
      ],
      "abilityUsage": [
        {
          "id": "chlorophyll",
          "percent": 95.2
        },
        {
          "id": "overgrow",
          "percent": 4.8
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "modest",
          "percent": 70.6
        },
        {
          "id": "timid",
          "percent": 14.1
        },
        {
          "id": "quiet",
          "percent": 6
        },
        {
          "id": "calm",
          "percent": 4.8
        },
        {
          "id": "bold",
          "percent": 3.6
        },
        {
          "id": "sassy",
          "percent": 0.2
        },
        {
          "id": "mild",
          "percent": 0.2
        },
        {
          "id": "hasty",
          "percent": 0.1
        },
        {
          "id": "adamant",
          "percent": 0.1
        },
        {
          "id": "serious",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 26.8,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 7.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 4.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 2.8,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.5,
          "points": {
            "hp": 1,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 2.3,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 8,
            "specialAttack": 18,
            "specialDefense": 0,
            "speed": 8
          }
        },
        {
          "percent": 1,
          "points": {
            "hp": 22,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 12
          }
        },
        {
          "percent": 1,
          "points": {
            "hp": 4,
            "attack": 0,
            "defense": 0,
            "specialAttack": 30,
            "specialDefense": 0,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "charizard",
        "farigiraf",
        "garchomp",
        "whimsicott",
        "incineroar",
        "primarina",
        "regidrago",
        "grimmsnarl",
        "archaludon",
        "pelipper"
      ]
    },
    {
      "pokemonId": "annihilape",
      "usageRank": 46,
      "moveUsage": [
        {
          "id": "rage-fist",
          "percent": 76.6
        },
        {
          "id": "drain-punch",
          "percent": 65.8
        },
        {
          "id": "protect",
          "percent": 59.2
        },
        {
          "id": "bulk-up",
          "percent": 45.5
        },
        {
          "id": "close-combat",
          "percent": 27.4
        },
        {
          "id": "ice-punch",
          "percent": 21.9
        },
        {
          "id": "rock-slide",
          "percent": 19.3
        },
        {
          "id": "phantom-force",
          "percent": 12.9
        },
        {
          "id": "storm-throw",
          "percent": 10.8
        },
        {
          "id": "shadow-claw",
          "percent": 10.3
        }
      ],
      "itemUsage": [
        {
          "id": "sitrus-berry",
          "percent": 27.2
        },
        {
          "id": "leftovers",
          "percent": 19.4
        },
        {
          "id": "choice-scarf",
          "percent": 15.6
        },
        {
          "id": "assault-vest",
          "percent": 14.3
        },
        {
          "id": "life-orb",
          "percent": 4.7
        },
        {
          "id": "expert-belt",
          "percent": 3.5
        },
        {
          "id": "choice-band",
          "percent": 2.6
        },
        {
          "id": "focus-sash",
          "percent": 2.2
        },
        {
          "id": "spell-tag",
          "percent": 1.1
        }
      ],
      "abilityUsage": [
        {
          "id": "defiant",
          "percent": 99
        },
        {
          "id": "inner-focus",
          "percent": 0.7
        },
        {
          "id": "vital-spirit",
          "percent": 0.3
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 48
        },
        {
          "id": "careful",
          "percent": 26.8
        },
        {
          "id": "jolly",
          "percent": 16.2
        },
        {
          "id": "brave",
          "percent": 6.6
        },
        {
          "id": "impish",
          "percent": 1.3
        },
        {
          "id": "sassy",
          "percent": 0.3
        },
        {
          "id": "calm",
          "percent": 0.3
        },
        {
          "id": "relaxed",
          "percent": 0.2
        },
        {
          "id": "naive",
          "percent": 0.2
        }
      ],
      "statPointsUsage": [
        {
          "percent": 16.7,
          "points": {
            "hp": 29,
            "attack": 1,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 30,
            "speed": 6
          }
        },
        {
          "percent": 12.8,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4.2,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 3.6,
          "points": {
            "hp": 24,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 10,
            "speed": 0
          }
        },
        {
          "percent": 3,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 1.6,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 32,
            "attack": 2,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "heatran",
        "raichu",
        "latios",
        "whimsicott",
        "primarina",
        "incineroar",
        "regieleki"
      ]
    },
    {
      "pokemonId": "sableye",
      "usageRank": 47,
      "moveUsage": [
        {
          "id": "encore",
          "percent": 59.2
        },
        {
          "id": "light-screen",
          "percent": 43.2
        },
        {
          "id": "fake-out",
          "percent": 37.2
        },
        {
          "id": "will-o-wisp",
          "percent": 35.6
        },
        {
          "id": "disable",
          "percent": 35.4
        },
        {
          "id": "reflect",
          "percent": 33
        },
        {
          "id": "rain-dance",
          "percent": 32.9
        },
        {
          "id": "foul-play",
          "percent": 26
        },
        {
          "id": "quash",
          "percent": 25.6
        },
        {
          "id": "sunny-day",
          "percent": 9.2
        }
      ],
      "itemUsage": [
        {
          "id": "light-clay",
          "percent": 30.3
        },
        {
          "id": "roseli-berry",
          "percent": 24.2
        },
        {
          "id": "sitrus-berry",
          "percent": 11.9
        },
        {
          "id": "focus-sash",
          "percent": 10.1
        },
        {
          "id": "wide-lens",
          "percent": 7.3
        },
        {
          "id": "leftovers",
          "percent": 3.5
        },
        {
          "id": "sablenite",
          "percent": 2.6
        },
        {
          "id": "eject-button",
          "percent": 2.3
        },
        {
          "id": "rocky-helmet",
          "percent": 1.8
        },
        {
          "id": "bright-powder",
          "percent": 1.3
        }
      ],
      "abilityUsage": [
        {
          "id": "prankster",
          "percent": 99.8
        },
        {
          "id": "stall",
          "percent": 0.1
        },
        {
          "id": "keen-eye",
          "percent": 0.1
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "careful",
          "percent": 32.3
        },
        {
          "id": "impish",
          "percent": 17.8
        },
        {
          "id": "calm",
          "percent": 16.9
        },
        {
          "id": "bold",
          "percent": 12.2
        },
        {
          "id": "sassy",
          "percent": 12
        },
        {
          "id": "relaxed",
          "percent": 4.1
        },
        {
          "id": "adamant",
          "percent": 1.7
        },
        {
          "id": "jolly",
          "percent": 1.3
        },
        {
          "id": "timid",
          "percent": 1.1
        },
        {
          "id": "brave",
          "percent": 0.2
        }
      ],
      "statPointsUsage": [
        {
          "percent": 18.2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 9,
            "specialAttack": 0,
            "specialDefense": 25,
            "speed": 0
          }
        },
        {
          "percent": 16.1,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 5.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 17,
            "specialAttack": 0,
            "specialDefense": 17,
            "speed": 0
          }
        },
        {
          "percent": 5.3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 15,
            "specialAttack": 0,
            "specialDefense": 19,
            "speed": 0
          }
        },
        {
          "percent": 5.2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 5,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 4.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 5,
            "specialAttack": 0,
            "specialDefense": 29,
            "speed": 0
          }
        },
        {
          "percent": 2.8,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 19,
            "specialAttack": 0,
            "specialDefense": 15,
            "speed": 0
          }
        },
        {
          "percent": 2.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 7,
            "specialAttack": 0,
            "specialDefense": 27,
            "speed": 0
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 16,
            "specialAttack": 0,
            "specialDefense": 18,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "archaludon",
        "sneasler",
        "heatran",
        "pelipper",
        "golisopod",
        "primarina",
        "incineroar",
        "garchomp",
        "raichu"
      ]
    },
    {
      "pokemonId": "indeedee",
      "usageRank": 48,
      "moveUsage": [
        {
          "id": "expanding-force",
          "percent": 99.2
        },
        {
          "id": "trick-room",
          "percent": 43.1
        },
        {
          "id": "mystical-fire",
          "percent": 39
        },
        {
          "id": "hyper-voice",
          "percent": 32.3
        },
        {
          "id": "protect",
          "percent": 32
        },
        {
          "id": "imprison",
          "percent": 30.3
        },
        {
          "id": "trick",
          "percent": 29.4
        },
        {
          "id": "dazzling-gleam",
          "percent": 28.9
        },
        {
          "id": "shadow-ball",
          "percent": 13.3
        },
        {
          "id": "helping-hand",
          "percent": 11.7
        }
      ],
      "itemUsage": [
        {
          "id": "choice-scarf",
          "percent": 36
        },
        {
          "id": "focus-sash",
          "percent": 24.6
        },
        {
          "id": "choice-specs",
          "percent": 15.8
        },
        {
          "id": "psychic-seed",
          "percent": 7.8
        },
        {
          "id": "life-orb",
          "percent": 3.3
        },
        {
          "id": "twisted-spoon",
          "percent": 3.1
        },
        {
          "id": "colbur-berry",
          "percent": 2
        },
        {
          "id": "sitrus-berry",
          "percent": 1.8
        },
        {
          "id": "terrain-extender",
          "percent": 0.8
        },
        {
          "id": "mirror-herb",
          "percent": 0.6
        }
      ],
      "abilityUsage": [
        {
          "id": "psychic-surge",
          "percent": 99.8
        },
        {
          "id": "inner-focus",
          "percent": 0.2
        },
        {
          "id": "synchronize",
          "percent": 0.1
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "timid",
          "percent": 45.6
        },
        {
          "id": "modest",
          "percent": 43.2
        },
        {
          "id": "quiet",
          "percent": 4.3
        },
        {
          "id": "bold",
          "percent": 2.4
        },
        {
          "id": "relaxed",
          "percent": 1.2
        },
        {
          "id": "sassy",
          "percent": 0.8
        },
        {
          "id": "mild",
          "percent": 0.7
        },
        {
          "id": "calm",
          "percent": 0.6
        },
        {
          "id": "hasty",
          "percent": 0.4
        },
        {
          "id": "rash",
          "percent": 0.3
        }
      ],
      "statPointsUsage": [
        {
          "percent": 54.9,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 8.3,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 8.1,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2.4,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 32,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 1,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "whimsicott",
        "sneasler",
        "regidrago",
        "charizard",
        "garchomp",
        "rillaboom",
        "regieleki",
        "heatran",
        "terrakion",
        "gardevoir"
      ]
    },
    {
      "pokemonId": "flamigo",
      "usageRank": 49,
      "moveUsage": [
        {
          "id": "close-combat",
          "percent": 96
        },
        {
          "id": "brave-bird",
          "percent": 54.9
        },
        {
          "id": "wide-guard",
          "percent": 39.5
        },
        {
          "id": "dual-wingbeat",
          "percent": 35.1
        },
        {
          "id": "throat-chop",
          "percent": 33
        },
        {
          "id": "detect",
          "percent": 32.3
        },
        {
          "id": "u-turn",
          "percent": 20.7
        },
        {
          "id": "protect",
          "percent": 19.1
        },
        {
          "id": "tailwind",
          "percent": 15.3
        },
        {
          "id": "feint",
          "percent": 14.6
        }
      ],
      "itemUsage": [
        {
          "id": "focus-sash",
          "percent": 36.9
        },
        {
          "id": "choice-scarf",
          "percent": 20.6
        },
        {
          "id": "sitrus-berry",
          "percent": 14.5
        },
        {
          "id": "life-orb",
          "percent": 10.1
        },
        {
          "id": "white-herb",
          "percent": 5.2
        },
        {
          "id": "assault-vest",
          "percent": 1.8
        },
        {
          "id": "choice-band",
          "percent": 1.2
        },
        {
          "id": "sharp-beak",
          "percent": 0.8
        },
        {
          "id": "expert-belt",
          "percent": 0.8
        },
        {
          "id": "shell-bell",
          "percent": 0.7
        }
      ],
      "abilityUsage": [
        {
          "id": "scrappy",
          "percent": 52.7
        },
        {
          "id": "costar",
          "percent": 47.1
        },
        {
          "id": "tangled-feet",
          "percent": 0.2
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "jolly",
          "percent": 54.6
        },
        {
          "id": "adamant",
          "percent": 40.6
        },
        {
          "id": "brave",
          "percent": 1.4
        },
        {
          "id": "careful",
          "percent": 1.3
        },
        {
          "id": "naughty",
          "percent": 0.4
        },
        {
          "id": "impish",
          "percent": 0.4
        },
        {
          "id": "lonely",
          "percent": 0.4
        },
        {
          "id": "timid",
          "percent": 0.3
        },
        {
          "id": "sassy",
          "percent": 0.2
        },
        {
          "id": "hasty",
          "percent": 0.2
        }
      ],
      "statPointsUsage": [
        {
          "percent": 42.4,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 21.6,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4.7,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2.3,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 31,
            "attack": 1,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 1.6,
          "points": {
            "hp": 32,
            "attack": 2,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 31,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 2
          }
        },
        {
          "percent": 0.9,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "dondozo",
        "heatran",
        "primarina",
        "tatsugiri",
        "farigiraf",
        "raichu",
        "salamence",
        "regieleki"
      ]
    },
    {
      "pokemonId": "swampert",
      "usageRank": 50,
      "moveUsage": [
        {
          "id": "protect",
          "percent": 86.8
        },
        {
          "id": "wave-crash",
          "percent": 82.3
        },
        {
          "id": "ice-punch",
          "percent": 75.5
        },
        {
          "id": "high-horsepower",
          "percent": 54.8
        },
        {
          "id": "earthquake",
          "percent": 42
        },
        {
          "id": "wide-guard",
          "percent": 10.3
        },
        {
          "id": "liquidation",
          "percent": 8.1
        },
        {
          "id": "flip-turn",
          "percent": 6.3
        },
        {
          "id": "rock-slide",
          "percent": 4.5
        },
        {
          "id": "yawn",
          "percent": 3.9
        }
      ],
      "itemUsage": [
        {
          "id": "swampertite",
          "percent": 85.6
        },
        {
          "id": "sitrus-berry",
          "percent": 3.4
        },
        {
          "id": "leftovers",
          "percent": 3.4
        },
        {
          "id": "life-orb",
          "percent": 1.8
        },
        {
          "id": "rindo-berry",
          "percent": 1.5
        },
        {
          "id": "assault-vest",
          "percent": 1.3
        },
        {
          "id": "expert-belt",
          "percent": 0.5
        },
        {
          "id": "quick-claw",
          "percent": 0.4
        },
        {
          "id": "rocky-helmet",
          "percent": 0.4
        },
        {
          "id": "focus-sash",
          "percent": 0.4
        }
      ],
      "abilityUsage": [
        {
          "id": "torrent",
          "percent": 64.4
        },
        {
          "id": "damp",
          "percent": 35.6
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 82.5
        },
        {
          "id": "jolly",
          "percent": 7
        },
        {
          "id": "brave",
          "percent": 2.7
        },
        {
          "id": "modest",
          "percent": 2.6
        },
        {
          "id": "careful",
          "percent": 1.3
        },
        {
          "id": "impish",
          "percent": 1.2
        },
        {
          "id": "relaxed",
          "percent": 0.6
        },
        {
          "id": "naughty",
          "percent": 0.4
        },
        {
          "id": "bold",
          "percent": 0.3
        },
        {
          "id": "lonely",
          "percent": 0.3
        }
      ],
      "statPointsUsage": [
        {
          "percent": 27.6,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4.1,
          "points": {
            "hp": 1,
            "attack": 30,
            "defense": 6,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 29
          }
        },
        {
          "percent": 3.9,
          "points": {
            "hp": 12,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 22
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 18,
            "attack": 30,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 18
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 8,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 26
          }
        }
      ],
      "teammatePokemonIds": [
        "pelipper",
        "archaludon",
        "rillaboom",
        "incineroar",
        "golisopod",
        "sneasler",
        "grimmsnarl",
        "regieleki",
        "politoed",
        "sinistcha"
      ]
    },
    {
      "pokemonId": "dragapult",
      "usageRank": 51,
      "moveUsage": [
        {
          "id": "dragon-darts",
          "percent": 49.4
        },
        {
          "id": "phantom-force",
          "percent": 49.2
        },
        {
          "id": "u-turn",
          "percent": 44.5
        },
        {
          "id": "shadow-ball",
          "percent": 41.8
        },
        {
          "id": "draco-meteor",
          "percent": 41.3
        },
        {
          "id": "will-o-wisp",
          "percent": 23.2
        },
        {
          "id": "psychic-fangs",
          "percent": 22.7
        },
        {
          "id": "protect",
          "percent": 21
        },
        {
          "id": "sucker-punch",
          "percent": 12.8
        },
        {
          "id": "dragon-pulse",
          "percent": 12.2
        }
      ],
      "itemUsage": [
        {
          "id": "choice-band",
          "percent": 29.4
        },
        {
          "id": "life-orb",
          "percent": 23.6
        },
        {
          "id": "choice-specs",
          "percent": 18.3
        },
        {
          "id": "focus-sash",
          "percent": 15.4
        },
        {
          "id": "choice-scarf",
          "percent": 3.8
        },
        {
          "id": "colbur-berry",
          "percent": 1.5
        },
        {
          "id": "light-clay",
          "percent": 1.1
        },
        {
          "id": "dragon-fang",
          "percent": 1
        },
        {
          "id": "expert-belt",
          "percent": 0.9
        },
        {
          "id": "wide-lens",
          "percent": 0.7
        }
      ],
      "abilityUsage": [
        {
          "id": "clear-body",
          "percent": 78.3
        },
        {
          "id": "infiltrator",
          "percent": 14.1
        },
        {
          "id": "cursed-body",
          "percent": 7.6
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "modest",
          "percent": 26.6
        },
        {
          "id": "adamant",
          "percent": 25.6
        },
        {
          "id": "jolly",
          "percent": 25.1
        },
        {
          "id": "timid",
          "percent": 17.3
        },
        {
          "id": "naughty",
          "percent": 1.9
        },
        {
          "id": "hasty",
          "percent": 1.1
        },
        {
          "id": "naive",
          "percent": 1
        },
        {
          "id": "lonely",
          "percent": 0.7
        },
        {
          "id": "brave",
          "percent": 0.2
        },
        {
          "id": "mild",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 32.7,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 28.6,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4.3,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.7,
          "points": {
            "hp": 1,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.4,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 2.3,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 6,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 28
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "sneasler",
        "heatran",
        "primarina",
        "regieleki",
        "whimsicott",
        "staraptor",
        "farigiraf",
        "raichu"
      ]
    },
    {
      "pokemonId": "volcarona",
      "usageRank": 52,
      "moveUsage": [
        {
          "id": "protect",
          "percent": 63.6
        },
        {
          "id": "struggle-bug",
          "percent": 57.7
        },
        {
          "id": "quiver-dance",
          "percent": 56.8
        },
        {
          "id": "heat-wave",
          "percent": 52.1
        },
        {
          "id": "rage-powder",
          "percent": 43.1
        },
        {
          "id": "tailwind",
          "percent": 27.6
        },
        {
          "id": "fiery-dance",
          "percent": 23.2
        },
        {
          "id": "giga-drain",
          "percent": 21.3
        },
        {
          "id": "bug-buzz",
          "percent": 20.9
        },
        {
          "id": "overheat",
          "percent": 18.7
        }
      ],
      "itemUsage": [
        {
          "id": "leftovers",
          "percent": 26.2
        },
        {
          "id": "sitrus-berry",
          "percent": 18.2
        },
        {
          "id": "grassy-seed",
          "percent": 17.5
        },
        {
          "id": "rocky-helmet",
          "percent": 15.6
        },
        {
          "id": "focus-sash",
          "percent": 5.7
        },
        {
          "id": "charti-berry",
          "percent": 5.7
        },
        {
          "id": "life-orb",
          "percent": 2.9
        },
        {
          "id": "choice-specs",
          "percent": 1
        },
        {
          "id": "charcoal",
          "percent": 1
        },
        {
          "id": "electric-seed",
          "percent": 0.8
        }
      ],
      "abilityUsage": [
        {
          "id": "flame-body",
          "percent": 98.1
        },
        {
          "id": "swarm",
          "percent": 1.9
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "modest",
          "percent": 43
        },
        {
          "id": "bold",
          "percent": 28.3
        },
        {
          "id": "timid",
          "percent": 24
        },
        {
          "id": "calm",
          "percent": 4.2
        },
        {
          "id": "quiet",
          "percent": 0.2
        },
        {
          "id": "hasty",
          "percent": 0.2
        },
        {
          "id": "relaxed",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 8.1,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 4.9,
          "points": {
            "hp": 13,
            "attack": 0,
            "defense": 30,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 23
          }
        },
        {
          "percent": 4.8,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.9,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 12,
            "specialAttack": 5,
            "specialDefense": 0,
            "speed": 17
          }
        },
        {
          "percent": 2.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 4,
            "specialAttack": 5,
            "specialDefense": 1,
            "speed": 24
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 2,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 25,
            "specialAttack": 0,
            "specialDefense": 9,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "raichu",
        "sneasler",
        "primarina",
        "garchomp",
        "incineroar",
        "basculegion",
        "whimsicott",
        "regieleki",
        "regidrago"
      ]
    },
    {
      "pokemonId": "torkoal",
      "usageRank": 53,
      "moveUsage": [
        {
          "id": "eruption",
          "percent": 88.8
        },
        {
          "id": "protect",
          "percent": 64.1
        },
        {
          "id": "earth-power",
          "percent": 63.4
        },
        {
          "id": "weather-ball",
          "percent": 58.3
        },
        {
          "id": "heat-wave",
          "percent": 41.6
        },
        {
          "id": "solar-beam",
          "percent": 25
        },
        {
          "id": "helping-hand",
          "percent": 15.5
        },
        {
          "id": "clear-smog",
          "percent": 9
        },
        {
          "id": "yawn",
          "percent": 6.6
        },
        {
          "id": "flamethrower",
          "percent": 4.3
        }
      ],
      "itemUsage": [
        {
          "id": "charcoal",
          "percent": 55.4
        },
        {
          "id": "choice-specs",
          "percent": 19.7
        },
        {
          "id": "life-orb",
          "percent": 5.9
        },
        {
          "id": "sitrus-berry",
          "percent": 4.3
        },
        {
          "id": "assault-vest",
          "percent": 2.8
        },
        {
          "id": "leftovers",
          "percent": 2.7
        },
        {
          "id": "heat-rock",
          "percent": 1.7
        },
        {
          "id": "shuca-berry",
          "percent": 1
        },
        {
          "id": "expert-belt",
          "percent": 0.9
        },
        {
          "id": "quick-claw",
          "percent": 0.8
        }
      ],
      "abilityUsage": [
        {
          "id": "drought",
          "percent": 99.6
        },
        {
          "id": "white-smoke",
          "percent": 0.3
        },
        {
          "id": "shell-armor",
          "percent": 0.1
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "quiet",
          "percent": 82.3
        },
        {
          "id": "modest",
          "percent": 11.4
        },
        {
          "id": "relaxed",
          "percent": 2.3
        },
        {
          "id": "sassy",
          "percent": 1.3
        },
        {
          "id": "bold",
          "percent": 0.9
        },
        {
          "id": "calm",
          "percent": 0.8
        },
        {
          "id": "mild",
          "percent": 0.5
        },
        {
          "id": "timid",
          "percent": 0.3
        },
        {
          "id": "brave",
          "percent": 0.1
        },
        {
          "id": "bashful",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 41.2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 15.9,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 5.9,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 1,
            "speed": 0
          }
        },
        {
          "percent": 2.9,
          "points": {
            "hp": 24,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 10,
            "speed": 0
          }
        },
        {
          "percent": 2.3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 5,
            "specialDefense": 29,
            "speed": 0
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 30,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 4,
            "speed": 0
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 32,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 32,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "farigiraf",
        "rillaboom",
        "sneasler",
        "armarouge",
        "regidrago",
        "garchomp",
        "kingambit",
        "heatran",
        "gardevoir"
      ]
    },
    {
      "pokemonId": "delphox",
      "usageRank": 54,
      "moveUsage": [
        {
          "id": "heat-wave",
          "percent": 94.1
        },
        {
          "id": "protect",
          "percent": 93.7
        },
        {
          "id": "psychic",
          "percent": 72.2
        },
        {
          "id": "nasty-plot",
          "percent": 49.9
        },
        {
          "id": "scorching-sands",
          "percent": 15.2
        },
        {
          "id": "encore",
          "percent": 11.6
        },
        {
          "id": "expanding-force",
          "percent": 11.3
        },
        {
          "id": "psyshock",
          "percent": 10.1
        },
        {
          "id": "dazzling-gleam",
          "percent": 7.1
        },
        {
          "id": "flamethrower",
          "percent": 4
        }
      ],
      "itemUsage": [
        {
          "id": "delphoxite",
          "percent": 96.1
        },
        {
          "id": "life-orb",
          "percent": 1.1
        },
        {
          "id": "choice-scarf",
          "percent": 0.5
        },
        {
          "id": "focus-sash",
          "percent": 0.4
        },
        {
          "id": "electric-seed",
          "percent": 0.3
        },
        {
          "id": "psychic-seed",
          "percent": 0.3
        },
        {
          "id": "choice-specs",
          "percent": 0.3
        },
        {
          "id": "charcoal",
          "percent": 0.2
        },
        {
          "id": "sitrus-berry",
          "percent": 0.2
        },
        {
          "id": "assault-vest",
          "percent": 0.1
        }
      ],
      "abilityUsage": [
        {
          "id": "blaze",
          "percent": 85.1
        },
        {
          "id": "magician",
          "percent": 14.9
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "timid",
          "percent": 83.7
        },
        {
          "id": "modest",
          "percent": 14.9
        },
        {
          "id": "hasty",
          "percent": 0.5
        },
        {
          "id": "bold",
          "percent": 0.5
        },
        {
          "id": "mild",
          "percent": 0.2
        },
        {
          "id": "quiet",
          "percent": 0.2
        },
        {
          "id": "calm",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 28.2,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 8.7,
          "points": {
            "hp": 9,
            "attack": 0,
            "defense": 21,
            "specialAttack": 4,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 5.6,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 3.7,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 3.3,
          "points": {
            "hp": 10,
            "attack": 0,
            "defense": 9,
            "specialAttack": 15,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 3.2,
          "points": {
            "hp": 1,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 9,
            "attack": 0,
            "defense": 14,
            "specialAttack": 11,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 5,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 29
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 11,
            "attack": 0,
            "defense": 4,
            "specialAttack": 19,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.1,
          "points": {
            "hp": 23,
            "attack": 0,
            "defense": 11,
            "specialAttack": 1,
            "specialDefense": 0,
            "speed": 31
          }
        }
      ],
      "teammatePokemonIds": [
        "sneasler",
        "garchomp",
        "rillaboom",
        "kingambit",
        "whimsicott",
        "basculegion",
        "regidrago",
        "primarina",
        "regieleki",
        "farigiraf"
      ]
    },
    {
      "pokemonId": "regice",
      "usageRank": 56,
      "moveUsage": [
        {
          "id": "blizzard",
          "percent": 79.4
        },
        {
          "id": "thunderbolt",
          "percent": 78.3
        },
        {
          "id": "ice-beam",
          "percent": 60.3
        },
        {
          "id": "focus-blast",
          "percent": 53.4
        },
        {
          "id": "protect",
          "percent": 25.2
        },
        {
          "id": "flash-cannon",
          "percent": 25.1
        },
        {
          "id": "mirror-coat",
          "percent": 23.7
        },
        {
          "id": "icy-wind",
          "percent": 18.1
        },
        {
          "id": "ancient-power",
          "percent": 14.2
        },
        {
          "id": "charge-beam",
          "percent": 5.6
        }
      ],
      "itemUsage": [
        {
          "id": "assault-vest",
          "percent": 36.7
        },
        {
          "id": "choice-specs",
          "percent": 28.7
        },
        {
          "id": "leftovers",
          "percent": 11.9
        },
        {
          "id": "weakness-policy",
          "percent": 11
        },
        {
          "id": "never-melt-ice",
          "percent": 2.6
        },
        {
          "id": "sitrus-berry",
          "percent": 1.9
        },
        {
          "id": "life-orb",
          "percent": 1.9
        },
        {
          "id": "grassy-seed",
          "percent": 1.3
        },
        {
          "id": "wise-glasses",
          "percent": 0.7
        },
        {
          "id": "occa-berry",
          "percent": 0.5
        }
      ],
      "abilityUsage": [
        {
          "id": "ice-body",
          "percent": 70.2
        },
        {
          "id": "clear-body",
          "percent": 29.8
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "modest",
          "percent": 77.9
        },
        {
          "id": "bold",
          "percent": 7.7
        },
        {
          "id": "calm",
          "percent": 6.3
        },
        {
          "id": "quiet",
          "percent": 5.7
        },
        {
          "id": "relaxed",
          "percent": 1.2
        },
        {
          "id": "timid",
          "percent": 0.7
        },
        {
          "id": "sassy",
          "percent": 0.5
        },
        {
          "id": "impish",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 37.8,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 14.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 3.2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 2.5,
          "points": {
            "hp": 22,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 12
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 4,
            "specialAttack": 30,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 1,
            "specialAttack": 2,
            "specialDefense": 10,
            "speed": 21
          }
        },
        {
          "percent": 1.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 2,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 20,
            "specialAttack": 10,
            "specialDefense": 0,
            "speed": 4
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 32,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 24,
            "specialAttack": 10,
            "specialDefense": 0,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "froslass",
        "rillaboom",
        "heatran",
        "sneasler",
        "regieleki",
        "primarina",
        "garchomp",
        "basculegion",
        "regidrago"
      ]
    },
    {
      "pokemonId": "registeel",
      "usageRank": 58,
      "moveUsage": [
        {
          "id": "body-press",
          "percent": 95
        },
        {
          "id": "iron-defense",
          "percent": 88.4
        },
        {
          "id": "protect",
          "percent": 79.4
        },
        {
          "id": "heavy-slam",
          "percent": 64.3
        },
        {
          "id": "amnesia",
          "percent": 24.4
        },
        {
          "id": "iron-head",
          "percent": 6.4
        },
        {
          "id": "metal-burst",
          "percent": 4.1
        },
        {
          "id": "rest",
          "percent": 4.1
        },
        {
          "id": "earthquake",
          "percent": 3.7
        },
        {
          "id": "hammer-arm",
          "percent": 3.1
        }
      ],
      "itemUsage": [
        {
          "id": "leftovers",
          "percent": 77.8
        },
        {
          "id": "grassy-seed",
          "percent": 6.4
        },
        {
          "id": "assault-vest",
          "percent": 2.6
        },
        {
          "id": "sitrus-berry",
          "percent": 2.5
        },
        {
          "id": "weakness-policy",
          "percent": 2
        },
        {
          "id": "chesto-berry",
          "percent": 1.7
        },
        {
          "id": "rocky-helmet",
          "percent": 1.5
        },
        {
          "id": "psychic-seed",
          "percent": 1.1
        },
        {
          "id": "choice-band",
          "percent": 0.6
        },
        {
          "id": "normal-gem",
          "percent": 0.4
        }
      ],
      "abilityUsage": [
        {
          "id": "clear-body",
          "percent": 99.5
        },
        {
          "id": "light-metal",
          "percent": 0.5
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "impish",
          "percent": 42.2
        },
        {
          "id": "careful",
          "percent": 25.6
        },
        {
          "id": "relaxed",
          "percent": 9.1
        },
        {
          "id": "adamant",
          "percent": 8.8
        },
        {
          "id": "bold",
          "percent": 7.3
        },
        {
          "id": "sassy",
          "percent": 4.4
        },
        {
          "id": "calm",
          "percent": 1
        },
        {
          "id": "brave",
          "percent": 0.9
        },
        {
          "id": "modest",
          "percent": 0.2
        },
        {
          "id": "jolly",
          "percent": 0.2
        }
      ],
      "statPointsUsage": [
        {
          "percent": 14.4,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 10,
          "points": {
            "hp": 26,
            "attack": 7,
            "defense": 22,
            "specialAttack": 0,
            "specialDefense": 11,
            "speed": 0
          }
        },
        {
          "percent": 5.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 10,
            "specialAttack": 0,
            "specialDefense": 24,
            "speed": 0
          }
        },
        {
          "percent": 5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 4.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 20,
            "specialAttack": 0,
            "specialDefense": 14,
            "speed": 0
          }
        },
        {
          "percent": 3.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 21,
            "specialAttack": 0,
            "specialDefense": 10,
            "speed": 3
          }
        },
        {
          "percent": 3.4,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 3.2,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 3,
            "specialAttack": 0,
            "specialDefense": 10,
            "speed": 21
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 17,
            "specialAttack": 0,
            "specialDefense": 17,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "incineroar",
        "primarina",
        "raichu",
        "regidrago",
        "basculegion",
        "regieleki",
        "garchomp",
        "latias",
        "sneasler"
      ]
    },
    {
      "pokemonId": "politoed",
      "usageRank": 59,
      "moveUsage": [
        {
          "id": "protect",
          "percent": 79.1
        },
        {
          "id": "weather-ball",
          "percent": 76.8
        },
        {
          "id": "muddy-water",
          "percent": 49.6
        },
        {
          "id": "ice-beam",
          "percent": 46.8
        },
        {
          "id": "perish-song",
          "percent": 42.8
        },
        {
          "id": "icy-wind",
          "percent": 17.5
        },
        {
          "id": "hypnosis",
          "percent": 15.8
        },
        {
          "id": "encore",
          "percent": 14.6
        },
        {
          "id": "haze",
          "percent": 12.8
        },
        {
          "id": "helping-hand",
          "percent": 9.8
        }
      ],
      "itemUsage": [
        {
          "id": "sitrus-berry",
          "percent": 45.5
        },
        {
          "id": "mystic-water",
          "percent": 11.5
        },
        {
          "id": "leftovers",
          "percent": 7.8
        },
        {
          "id": "life-orb",
          "percent": 6.4
        },
        {
          "id": "choice-specs",
          "percent": 4.8
        },
        {
          "id": "choice-scarf",
          "percent": 4.7
        },
        {
          "id": "damp-rock",
          "percent": 4.5
        },
        {
          "id": "eject-button",
          "percent": 2.6
        },
        {
          "id": "bright-powder",
          "percent": 2.5
        },
        {
          "id": "focus-sash",
          "percent": 1.9
        }
      ],
      "abilityUsage": [
        {
          "id": "drizzle",
          "percent": 99.5
        },
        {
          "id": "water-absorb",
          "percent": 0.5
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "modest",
          "percent": 36.1
        },
        {
          "id": "bold",
          "percent": 24.4
        },
        {
          "id": "calm",
          "percent": 22
        },
        {
          "id": "quiet",
          "percent": 6.4
        },
        {
          "id": "timid",
          "percent": 6.3
        },
        {
          "id": "sassy",
          "percent": 2.8
        },
        {
          "id": "relaxed",
          "percent": 1.5
        },
        {
          "id": "mild",
          "percent": 0.2
        },
        {
          "id": "brave",
          "percent": 0.2
        }
      ],
      "statPointsUsage": [
        {
          "percent": 11.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 4.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 22,
            "specialAttack": 11,
            "specialDefense": 1,
            "speed": 0
          }
        },
        {
          "percent": 4.4,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 3.9,
          "points": {
            "hp": 31,
            "attack": 0,
            "defense": 23,
            "specialAttack": 0,
            "specialDefense": 12,
            "speed": 0
          }
        },
        {
          "percent": 3.2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 2.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 24,
            "specialAttack": 0,
            "specialDefense": 10,
            "speed": 0
          }
        },
        {
          "percent": 2.3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 25,
            "specialAttack": 0,
            "specialDefense": 9,
            "speed": 0
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 1
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 31,
            "attack": 0,
            "defense": 25,
            "specialAttack": 0,
            "specialDefense": 10,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "archaludon",
        "rillaboom",
        "incineroar",
        "gengar",
        "golisopod",
        "swampert",
        "farigiraf",
        "sneasler",
        "whimsicott",
        "charizard"
      ]
    },
    {
      "pokemonId": "regigigas",
      "usageRank": 60,
      "moveUsage": [
        {
          "id": "drain-punch",
          "percent": 63
        },
        {
          "id": "crush-grip",
          "percent": 63
        },
        {
          "id": "protect",
          "percent": 60
        },
        {
          "id": "knock-off",
          "percent": 52
        },
        {
          "id": "high-horsepower",
          "percent": 23.3
        },
        {
          "id": "wide-guard",
          "percent": 22.5
        },
        {
          "id": "earthquake",
          "percent": 13.1
        },
        {
          "id": "rock-slide",
          "percent": 11.7
        },
        {
          "id": "darkest-lariat",
          "percent": 11.6
        },
        {
          "id": "double-edge",
          "percent": 10.9
        }
      ],
      "itemUsage": [
        {
          "id": "leftovers",
          "percent": 27
        },
        {
          "id": "life-orb",
          "percent": 17.7
        },
        {
          "id": "assault-vest",
          "percent": 16.5
        },
        {
          "id": "sitrus-berry",
          "percent": 12.1
        },
        {
          "id": "chople-berry",
          "percent": 11.6
        },
        {
          "id": "weakness-policy",
          "percent": 2.5
        },
        {
          "id": "white-herb",
          "percent": 1.4
        },
        {
          "id": "choice-band",
          "percent": 1.3
        },
        {
          "id": "mirror-herb",
          "percent": 1.3
        },
        {
          "id": "shell-bell",
          "percent": 1.1
        }
      ],
      "abilityUsage": [
        {
          "id": "slow-start",
          "percent": 100
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 68.7
        },
        {
          "id": "jolly",
          "percent": 15.2
        },
        {
          "id": "impish",
          "percent": 7.9
        },
        {
          "id": "careful",
          "percent": 3.1
        },
        {
          "id": "brave",
          "percent": 3
        },
        {
          "id": "relaxed",
          "percent": 0.6
        },
        {
          "id": "bold",
          "percent": 0.6
        },
        {
          "id": "modest",
          "percent": 0.2
        },
        {
          "id": "sassy",
          "percent": 0.1
        },
        {
          "id": "calm",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 20.4,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 14.7,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 3.8,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 0
          }
        },
        {
          "percent": 3.8,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 2.5,
          "points": {
            "hp": 31,
            "attack": 0,
            "defense": 20,
            "specialAttack": 0,
            "specialDefense": 15,
            "speed": 0
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 14,
            "attack": 20,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "whimsicott",
        "starmie",
        "rillaboom",
        "sinistcha",
        "regidrago",
        "heatran",
        "regieleki",
        "incineroar",
        "grafaiai"
      ]
    },
    {
      "pokemonId": "aerodactyl",
      "usageRank": 61,
      "moveUsage": [
        {
          "id": "rock-slide",
          "percent": 97.3
        },
        {
          "id": "tailwind",
          "percent": 88.7
        },
        {
          "id": "dual-wingbeat",
          "percent": 82.4
        },
        {
          "id": "wide-guard",
          "percent": 50.3
        },
        {
          "id": "protect",
          "percent": 46.5
        },
        {
          "id": "ice-fang",
          "percent": 7.4
        },
        {
          "id": "taunt",
          "percent": 6
        },
        {
          "id": "earthquake",
          "percent": 5.2
        },
        {
          "id": "psychic-fangs",
          "percent": 1.9
        },
        {
          "id": "fire-fang",
          "percent": 1.7
        }
      ],
      "itemUsage": [
        {
          "id": "focus-sash",
          "percent": 63.7
        },
        {
          "id": "aerodactylite",
          "percent": 27.1
        },
        {
          "id": "kings-rock",
          "percent": 1.7
        },
        {
          "id": "life-orb",
          "percent": 1.6
        },
        {
          "id": "wide-lens",
          "percent": 1.2
        },
        {
          "id": "sitrus-berry",
          "percent": 0.7
        },
        {
          "id": "choice-band",
          "percent": 0.5
        },
        {
          "id": "hard-stone",
          "percent": 0.5
        },
        {
          "id": "leftovers",
          "percent": 0.4
        },
        {
          "id": "mirror-herb",
          "percent": 0.3
        }
      ],
      "abilityUsage": [
        {
          "id": "unnerve",
          "percent": 95.9
        },
        {
          "id": "pressure",
          "percent": 2.7
        },
        {
          "id": "rock-head",
          "percent": 1.5
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "jolly",
          "percent": 87
        },
        {
          "id": "adamant",
          "percent": 10.5
        },
        {
          "id": "naive",
          "percent": 0.7
        },
        {
          "id": "lonely",
          "percent": 0.5
        },
        {
          "id": "hasty",
          "percent": 0.5
        },
        {
          "id": "impish",
          "percent": 0.2
        },
        {
          "id": "timid",
          "percent": 0.1
        },
        {
          "id": "brave",
          "percent": 0.1
        },
        {
          "id": "lax",
          "percent": 0.1
        },
        {
          "id": "naughty",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 45.2,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 26.8,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 6.6,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 29,
            "attack": 4,
            "defense": 4,
            "specialAttack": 0,
            "specialDefense": 12,
            "speed": 17
          }
        },
        {
          "percent": 0.7,
          "points": {
            "hp": 1,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 0.6,
          "points": {
            "hp": 16,
            "attack": 13,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 5,
            "speed": 32
          }
        },
        {
          "percent": 0.5,
          "points": {
            "hp": 1,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 0.5,
          "points": {
            "hp": 32,
            "attack": 17,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 17
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "heatran",
        "farigiraf",
        "garchomp",
        "latios",
        "sneasler",
        "charizard",
        "kingambit",
        "regidrago"
      ]
    },
    {
      "pokemonId": "meowscarada",
      "usageRank": 63,
      "moveUsage": [
        {
          "id": "flower-trick",
          "percent": 98.4
        },
        {
          "id": "triple-axel",
          "percent": 67.9
        },
        {
          "id": "knock-off",
          "percent": 63.8
        },
        {
          "id": "u-turn",
          "percent": 41.5
        },
        {
          "id": "low-kick",
          "percent": 25.9
        },
        {
          "id": "protect",
          "percent": 19
        },
        {
          "id": "play-rough",
          "percent": 17
        },
        {
          "id": "sucker-punch",
          "percent": 16.1
        },
        {
          "id": "throat-chop",
          "percent": 12.6
        },
        {
          "id": "brick-break",
          "percent": 7.7
        }
      ],
      "itemUsage": [
        {
          "id": "choice-band",
          "percent": 38.6
        },
        {
          "id": "choice-scarf",
          "percent": 17.8
        },
        {
          "id": "life-orb",
          "percent": 15.4
        },
        {
          "id": "focus-sash",
          "percent": 13.8
        },
        {
          "id": "expert-belt",
          "percent": 4
        },
        {
          "id": "wide-lens",
          "percent": 2
        },
        {
          "id": "assault-vest",
          "percent": 1.7
        },
        {
          "id": "miracle-seed",
          "percent": 0.9
        },
        {
          "id": "sitrus-berry",
          "percent": 0.9
        },
        {
          "id": "mirror-herb",
          "percent": 0.8
        }
      ],
      "abilityUsage": [
        {
          "id": "protean",
          "percent": 88.7
        },
        {
          "id": "overgrow",
          "percent": 11.3
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "jolly",
          "percent": 67.7
        },
        {
          "id": "adamant",
          "percent": 28.3
        },
        {
          "id": "naive",
          "percent": 0.9
        },
        {
          "id": "timid",
          "percent": 0.7
        },
        {
          "id": "hasty",
          "percent": 0.4
        },
        {
          "id": "lonely",
          "percent": 0.4
        },
        {
          "id": "brave",
          "percent": 0.4
        },
        {
          "id": "impish",
          "percent": 0.3
        },
        {
          "id": "modest",
          "percent": 0.3
        },
        {
          "id": "rash",
          "percent": 0.2
        }
      ],
      "statPointsUsage": [
        {
          "percent": 62,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 7.2,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 7.1,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.7,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 1,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 4,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 30
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 9,
            "attack": 25,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.1,
          "points": {
            "hp": 1,
            "attack": 32,
            "defense": 3,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 30
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 7,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 27
          }
        }
      ],
      "teammatePokemonIds": [
        "whimsicott",
        "sneasler",
        "heatran",
        "garchomp",
        "raichu",
        "regidrago",
        "primarina",
        "farigiraf",
        "talonflame"
      ]
    },
    {
      "pokemonId": "tsareena",
      "usageRank": 64,
      "moveUsage": [
        {
          "id": "triple-axel",
          "percent": 86.9
        },
        {
          "id": "power-whip",
          "percent": 65.9
        },
        {
          "id": "protect",
          "percent": 44.2
        },
        {
          "id": "high-jump-kick",
          "percent": 37.9
        },
        {
          "id": "trop-kick",
          "percent": 32.4
        },
        {
          "id": "low-kick",
          "percent": 30.8
        },
        {
          "id": "taunt",
          "percent": 21.8
        },
        {
          "id": "u-turn",
          "percent": 18.4
        },
        {
          "id": "zen-headbutt",
          "percent": 16
        },
        {
          "id": "knock-off",
          "percent": 13
        }
      ],
      "itemUsage": [
        {
          "id": "wide-lens",
          "percent": 38.3
        },
        {
          "id": "choice-scarf",
          "percent": 19.6
        },
        {
          "id": "focus-sash",
          "percent": 11.6
        },
        {
          "id": "assault-vest",
          "percent": 8.6
        },
        {
          "id": "life-orb",
          "percent": 5.1
        },
        {
          "id": "sitrus-berry",
          "percent": 3.5
        },
        {
          "id": "choice-band",
          "percent": 2.7
        },
        {
          "id": "expert-belt",
          "percent": 2.2
        },
        {
          "id": "occa-berry",
          "percent": 2
        },
        {
          "id": "miracle-seed",
          "percent": 1.7
        }
      ],
      "abilityUsage": [
        {
          "id": "queenly-majesty",
          "percent": 99.6
        },
        {
          "id": "leaf-guard",
          "percent": 0.3
        },
        {
          "id": "sweet-veil",
          "percent": 0.1
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 56.7
        },
        {
          "id": "jolly",
          "percent": 36.6
        },
        {
          "id": "brave",
          "percent": 3.3
        },
        {
          "id": "impish",
          "percent": 0.9
        },
        {
          "id": "careful",
          "percent": 0.7
        },
        {
          "id": "naughty",
          "percent": 0.6
        },
        {
          "id": "lonely",
          "percent": 0.6
        },
        {
          "id": "relaxed",
          "percent": 0.2
        },
        {
          "id": "naive",
          "percent": 0.2
        },
        {
          "id": "sassy",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 38,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 5.8,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 5.2,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4.5,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 2.6,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 0
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1,
          "points": {
            "hp": 4,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 28
          }
        },
        {
          "percent": 1,
          "points": {
            "hp": 18,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 16
          }
        },
        {
          "percent": 0.9,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        }
      ],
      "teammatePokemonIds": [
        "whimsicott",
        "regidrago",
        "primarina",
        "regieleki",
        "raichu",
        "heatran",
        "glimmora",
        "sneasler",
        "gholdengo"
      ]
    },
    {
      "pokemonId": "regirock",
      "usageRank": 65,
      "moveUsage": [
        {
          "id": "body-press",
          "percent": 88.6
        },
        {
          "id": "rock-slide",
          "percent": 87.6
        },
        {
          "id": "protect",
          "percent": 79.4
        },
        {
          "id": "iron-defense",
          "percent": 71.6
        },
        {
          "id": "ice-punch",
          "percent": 13.6
        },
        {
          "id": "heavy-slam",
          "percent": 11.1
        },
        {
          "id": "stone-edge",
          "percent": 11
        },
        {
          "id": "stomping-tantrum",
          "percent": 5.6
        },
        {
          "id": "drain-punch",
          "percent": 5
        },
        {
          "id": "explosion",
          "percent": 4.8
        }
      ],
      "itemUsage": [
        {
          "id": "grassy-seed",
          "percent": 62.7
        },
        {
          "id": "leftovers",
          "percent": 8.5
        },
        {
          "id": "assault-vest",
          "percent": 8
        },
        {
          "id": "weakness-policy",
          "percent": 5.9
        },
        {
          "id": "choice-band",
          "percent": 5.5
        },
        {
          "id": "sitrus-berry",
          "percent": 2
        },
        {
          "id": "rocky-helmet",
          "percent": 1.7
        },
        {
          "id": "life-orb",
          "percent": 1.3
        },
        {
          "id": "normal-gem",
          "percent": 0.8
        },
        {
          "id": "electric-seed",
          "percent": 0.6
        }
      ],
      "abilityUsage": [
        {
          "id": "clear-body",
          "percent": 95.2
        },
        {
          "id": "sturdy",
          "percent": 4.8
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "impish",
          "percent": 61
        },
        {
          "id": "adamant",
          "percent": 21.3
        },
        {
          "id": "brave",
          "percent": 5.6
        },
        {
          "id": "careful",
          "percent": 5.1
        },
        {
          "id": "relaxed",
          "percent": 4.2
        },
        {
          "id": "sassy",
          "percent": 1.5
        },
        {
          "id": "bold",
          "percent": 0.6
        },
        {
          "id": "jolly",
          "percent": 0.5
        },
        {
          "id": "calm",
          "percent": 0.2
        }
      ],
      "statPointsUsage": [
        {
          "percent": 34.1,
          "points": {
            "hp": 25,
            "attack": 0,
            "defense": 30,
            "specialAttack": 0,
            "specialDefense": 10,
            "speed": 1
          }
        },
        {
          "percent": 6.3,
          "points": {
            "hp": 32,
            "attack": 2,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 6.2,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 5.8,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 4.8,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 3.9,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 2.4,
          "points": {
            "hp": 32,
            "attack": 2,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 2.4,
          "points": {
            "hp": 32,
            "attack": 11,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 22
          }
        },
        {
          "percent": 1.6,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "incineroar",
        "raichu",
        "basculegion",
        "farigiraf",
        "regidrago",
        "heatran",
        "regieleki",
        "regice"
      ]
    },
    {
      "pokemonId": "meganium",
      "usageRank": 66,
      "moveUsage": [
        {
          "id": "solar-beam",
          "percent": 98.7
        },
        {
          "id": "weather-ball",
          "percent": 89.5
        },
        {
          "id": "dazzling-gleam",
          "percent": 86.3
        },
        {
          "id": "protect",
          "percent": 86
        },
        {
          "id": "earth-power",
          "percent": 30.3
        },
        {
          "id": "synthesis",
          "percent": 4.5
        },
        {
          "id": "curse",
          "percent": 1.4
        },
        {
          "id": "pollen-puff",
          "percent": 0.9
        },
        {
          "id": "ancient-power",
          "percent": 0.6
        },
        {
          "id": "giga-drain",
          "percent": 0.5
        }
      ],
      "itemUsage": [
        {
          "id": "meganiumite",
          "percent": 99.8
        }
      ],
      "abilityUsage": [
        {
          "id": "leaf-guard",
          "percent": 53
        },
        {
          "id": "overgrow",
          "percent": 47
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "modest",
          "percent": 79.7
        },
        {
          "id": "quiet",
          "percent": 9.2
        },
        {
          "id": "timid",
          "percent": 9.1
        },
        {
          "id": "calm",
          "percent": 1
        },
        {
          "id": "bold",
          "percent": 0.4
        },
        {
          "id": "sassy",
          "percent": 0.4
        }
      ],
      "statPointsUsage": [
        {
          "percent": 14.2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 8.3,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 6.9,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 1,
            "speed": 0
          }
        },
        {
          "percent": 6.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 5.2,
          "points": {
            "hp": 20,
            "attack": 0,
            "defense": 0,
            "specialAttack": 27,
            "specialDefense": 3,
            "speed": 16
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 15,
            "specialAttack": 7,
            "specialDefense": 0,
            "speed": 12
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 26,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 8
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 4,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 30
          }
        },
        {
          "percent": 1.1,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 32,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "sneasler",
        "pelipper",
        "farigiraf",
        "basculegion",
        "heatran",
        "archaludon",
        "regieleki",
        "garchomp",
        "kingambit"
      ]
    },
    {
      "pokemonId": "mawile",
      "usageRank": 67,
      "moveUsage": [
        {
          "id": "play-rough",
          "percent": 94
        },
        {
          "id": "sucker-punch",
          "percent": 89.1
        },
        {
          "id": "protect",
          "percent": 73.6
        },
        {
          "id": "iron-head",
          "percent": 63.3
        },
        {
          "id": "rock-slide",
          "percent": 40.8
        },
        {
          "id": "swords-dance",
          "percent": 12.2
        },
        {
          "id": "brick-break",
          "percent": 10.4
        },
        {
          "id": "fire-fang",
          "percent": 3.6
        },
        {
          "id": "knock-off",
          "percent": 3.5
        },
        {
          "id": "psych-up",
          "percent": 3.2
        }
      ],
      "itemUsage": [
        {
          "id": "mawilite",
          "percent": 99.6
        },
        {
          "id": "red-card",
          "percent": 0.2
        },
        {
          "id": "focus-band",
          "percent": 0.1
        },
        {
          "id": "assault-vest",
          "percent": 0.1
        }
      ],
      "abilityUsage": [
        {
          "id": "intimidate",
          "percent": 66.2
        },
        {
          "id": "hyper-cutter",
          "percent": 32.2
        },
        {
          "id": "sheer-force",
          "percent": 1.6
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "brave",
          "percent": 60
        },
        {
          "id": "adamant",
          "percent": 37.9
        },
        {
          "id": "careful",
          "percent": 0.7
        },
        {
          "id": "jolly",
          "percent": 0.4
        },
        {
          "id": "sassy",
          "percent": 0.4
        },
        {
          "id": "impish",
          "percent": 0.4
        },
        {
          "id": "relaxed",
          "percent": 0.1
        },
        {
          "id": "serious",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 40.8,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 12.9,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 6,
          "points": {
            "hp": 16,
            "attack": 32,
            "defense": 5,
            "specialAttack": 0,
            "specialDefense": 13,
            "speed": 0
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 16,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 16,
            "speed": 0
          }
        },
        {
          "percent": 1.6,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 0
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 32,
            "attack": 25,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 9,
            "speed": 0
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 1,
          "points": {
            "hp": 32,
            "attack": 15,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 19,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "farigiraf",
        "rillaboom",
        "regidrago",
        "incineroar",
        "sneasler",
        "torkoal",
        "pelipper",
        "primarina",
        "spiritomb"
      ]
    },
    {
      "pokemonId": "blaziken",
      "usageRank": 68,
      "moveUsage": [
        {
          "id": "close-combat",
          "percent": 76.7
        },
        {
          "id": "flare-blitz",
          "percent": 75.1
        },
        {
          "id": "detect",
          "percent": 70.9
        },
        {
          "id": "rock-slide",
          "percent": 53.9
        },
        {
          "id": "protect",
          "percent": 27.3
        },
        {
          "id": "aura-sphere",
          "percent": 16.4
        },
        {
          "id": "heat-wave",
          "percent": 16.4
        },
        {
          "id": "coaching",
          "percent": 13
        },
        {
          "id": "swords-dance",
          "percent": 6.1
        },
        {
          "id": "thunder-punch",
          "percent": 4.9
        }
      ],
      "itemUsage": [
        {
          "id": "blazikenite",
          "percent": 65.7
        },
        {
          "id": "focus-sash",
          "percent": 17
        },
        {
          "id": "life-orb",
          "percent": 8.9
        },
        {
          "id": "white-herb",
          "percent": 1
        },
        {
          "id": "sitrus-berry",
          "percent": 1
        },
        {
          "id": "expert-belt",
          "percent": 0.9
        },
        {
          "id": "charcoal",
          "percent": 0.8
        },
        {
          "id": "muscle-band",
          "percent": 0.8
        },
        {
          "id": "wide-lens",
          "percent": 0.5
        },
        {
          "id": "choice-band",
          "percent": 0.4
        }
      ],
      "abilityUsage": [
        {
          "id": "speed-boost",
          "percent": 97.8
        },
        {
          "id": "blaze",
          "percent": 2.2
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 68.9
        },
        {
          "id": "modest",
          "percent": 14.3
        },
        {
          "id": "jolly",
          "percent": 10.7
        },
        {
          "id": "timid",
          "percent": 1.8
        },
        {
          "id": "hasty",
          "percent": 1
        },
        {
          "id": "naughty",
          "percent": 1
        },
        {
          "id": "careful",
          "percent": 0.7
        },
        {
          "id": "rash",
          "percent": 0.5
        },
        {
          "id": "naive",
          "percent": 0.3
        },
        {
          "id": "serious",
          "percent": 0.2
        }
      ],
      "statPointsUsage": [
        {
          "percent": 38.5,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 10.3,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4.1,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.4,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.4,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 4,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 30
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 10,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 23
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 14,
            "attack": 24,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 26
          }
        },
        {
          "percent": 1,
          "points": {
            "hp": 12,
            "attack": 20,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 4,
            "speed": 30
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "kingambit",
        "whimsicott",
        "primarina",
        "regieleki",
        "farigiraf",
        "regidrago",
        "sneasler",
        "garchomp",
        "basculegion"
      ]
    },
    {
      "pokemonId": "baxcalibur",
      "usageRank": 69,
      "moveUsage": [
        {
          "id": "glaive-rush",
          "percent": 91.9
        },
        {
          "id": "ice-shard",
          "percent": 91
        },
        {
          "id": "protect",
          "percent": 68.8
        },
        {
          "id": "high-horsepower",
          "percent": 62.3
        },
        {
          "id": "icicle-crash",
          "percent": 34
        },
        {
          "id": "swords-dance",
          "percent": 13.8
        },
        {
          "id": "earthquake",
          "percent": 9.7
        },
        {
          "id": "dragon-dance",
          "percent": 6.8
        },
        {
          "id": "icicle-spear",
          "percent": 4.6
        },
        {
          "id": "iron-head",
          "percent": 3.2
        }
      ],
      "itemUsage": [
        {
          "id": "baxcalibrite",
          "percent": 55.8
        },
        {
          "id": "assault-vest",
          "percent": 16.3
        },
        {
          "id": "life-orb",
          "percent": 12
        },
        {
          "id": "choice-band",
          "percent": 4.8
        },
        {
          "id": "focus-sash",
          "percent": 1.9
        },
        {
          "id": "leftovers",
          "percent": 1.7
        },
        {
          "id": "choice-scarf",
          "percent": 1.4
        },
        {
          "id": "never-melt-ice",
          "percent": 1.4
        },
        {
          "id": "weakness-policy",
          "percent": 1.1
        },
        {
          "id": "dragon-fang",
          "percent": 0.7
        }
      ],
      "abilityUsage": [
        {
          "id": "thermal-exchange",
          "percent": 92.5
        },
        {
          "id": "ice-body",
          "percent": 7.5
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 82.2
        },
        {
          "id": "jolly",
          "percent": 9.7
        },
        {
          "id": "brave",
          "percent": 3.6
        },
        {
          "id": "impish",
          "percent": 1.8
        },
        {
          "id": "careful",
          "percent": 1
        },
        {
          "id": "naive",
          "percent": 0.7
        },
        {
          "id": "sassy",
          "percent": 0.4
        },
        {
          "id": "lonely",
          "percent": 0.1
        },
        {
          "id": "hasty",
          "percent": 0.1
        },
        {
          "id": "quirky",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 11.4,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 8.6,
          "points": {
            "hp": 25,
            "attack": 15,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 24
          }
        },
        {
          "percent": 5.7,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 5.2,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 4.3,
          "points": {
            "hp": 18,
            "attack": 25,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 17,
            "speed": 5
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 29,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 5
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 1,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "heatran",
        "regieleki",
        "sneasler",
        "raichu",
        "basculegion",
        "whimsicott",
        "incineroar",
        "primarina"
      ]
    },
    {
      "pokemonId": "gliscor",
      "usageRank": 70,
      "moveUsage": [
        {
          "id": "high-horsepower",
          "percent": 85.2
        },
        {
          "id": "protect",
          "percent": 82.6
        },
        {
          "id": "tailwind",
          "percent": 50.3
        },
        {
          "id": "dual-wingbeat",
          "percent": 49.3
        },
        {
          "id": "swords-dance",
          "percent": 17.5
        },
        {
          "id": "acrobatics",
          "percent": 17
        },
        {
          "id": "rock-slide",
          "percent": 14.4
        },
        {
          "id": "earthquake",
          "percent": 13.4
        },
        {
          "id": "toxic",
          "percent": 11.2
        },
        {
          "id": "knock-off",
          "percent": 8.2
        }
      ],
      "itemUsage": [
        {
          "id": "toxic-orb",
          "percent": 63.3
        },
        {
          "id": "grassy-seed",
          "percent": 6.3
        },
        {
          "id": "psychic-seed",
          "percent": 5.3
        },
        {
          "id": "life-orb",
          "percent": 5.2
        },
        {
          "id": "focus-sash",
          "percent": 2.5
        },
        {
          "id": "expert-belt",
          "percent": 2.3
        },
        {
          "id": "assault-vest",
          "percent": 2.2
        },
        {
          "id": "choice-band",
          "percent": 2
        },
        {
          "id": "sitrus-berry",
          "percent": 1.5
        },
        {
          "id": "electric-seed",
          "percent": 1.1
        }
      ],
      "abilityUsage": [
        {
          "id": "poison-heal",
          "percent": 65
        },
        {
          "id": "hyper-cutter",
          "percent": 33.9
        },
        {
          "id": "sand-veil",
          "percent": 1
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 54.6
        },
        {
          "id": "jolly",
          "percent": 19.2
        },
        {
          "id": "careful",
          "percent": 15.9
        },
        {
          "id": "impish",
          "percent": 7.6
        },
        {
          "id": "brave",
          "percent": 1.2
        },
        {
          "id": "sassy",
          "percent": 0.4
        },
        {
          "id": "relaxed",
          "percent": 0.4
        },
        {
          "id": "naive",
          "percent": 0.2
        },
        {
          "id": "serious",
          "percent": 0.1
        },
        {
          "id": "calm",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 12.1,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 5.6,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 3.3,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 2.7,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 15,
            "attack": 25,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 26
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 7,
            "specialAttack": 0,
            "specialDefense": 27,
            "speed": 0
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 6,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 28
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 32,
            "attack": 2,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "heatran",
        "incineroar",
        "primarina",
        "regieleki",
        "froslass",
        "raichu",
        "whimsicott",
        "sneasler",
        "charizard"
      ]
    },
    {
      "pokemonId": "blastoise",
      "usageRank": 73,
      "moveUsage": [
        {
          "id": "water-spout",
          "percent": 80.1
        },
        {
          "id": "dark-pulse",
          "percent": 63
        },
        {
          "id": "protect",
          "percent": 52.9
        },
        {
          "id": "aura-sphere",
          "percent": 46.3
        },
        {
          "id": "shell-smash",
          "percent": 45.7
        },
        {
          "id": "fake-out",
          "percent": 30.4
        },
        {
          "id": "ice-beam",
          "percent": 19.2
        },
        {
          "id": "water-pulse",
          "percent": 15.6
        },
        {
          "id": "terrain-pulse",
          "percent": 13
        },
        {
          "id": "dragon-pulse",
          "percent": 8.3
        }
      ],
      "itemUsage": [
        {
          "id": "blastoisinite",
          "percent": 88.5
        },
        {
          "id": "white-herb",
          "percent": 1.8
        },
        {
          "id": "leftovers",
          "percent": 1.3
        },
        {
          "id": "mystic-water",
          "percent": 1.1
        },
        {
          "id": "assault-vest",
          "percent": 1.1
        },
        {
          "id": "sitrus-berry",
          "percent": 1
        },
        {
          "id": "choice-scarf",
          "percent": 0.5
        },
        {
          "id": "quick-claw",
          "percent": 0.4
        },
        {
          "id": "focus-sash",
          "percent": 0.4
        },
        {
          "id": "wide-lens",
          "percent": 0.3
        }
      ],
      "abilityUsage": [
        {
          "id": "rain-dish",
          "percent": 65.9
        },
        {
          "id": "torrent",
          "percent": 34.1
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "modest",
          "percent": 53.7
        },
        {
          "id": "quiet",
          "percent": 25.5
        },
        {
          "id": "timid",
          "percent": 15.6
        },
        {
          "id": "bold",
          "percent": 1.4
        },
        {
          "id": "calm",
          "percent": 1.3
        },
        {
          "id": "relaxed",
          "percent": 0.7
        },
        {
          "id": "sassy",
          "percent": 0.5
        },
        {
          "id": "brave",
          "percent": 0.3
        },
        {
          "id": "adamant",
          "percent": 0.3
        },
        {
          "id": "impish",
          "percent": 0.3
        }
      ],
      "statPointsUsage": [
        {
          "percent": 25.3,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 17.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 4.8,
          "points": {
            "hp": 1,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.5,
          "points": {
            "hp": 6,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 28
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 18,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 16
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 20,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 14
          }
        },
        {
          "percent": 1,
          "points": {
            "hp": 13,
            "attack": 0,
            "defense": 13,
            "specialAttack": 32,
            "specialDefense": 8,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "farigiraf",
        "rillaboom",
        "sneasler",
        "whimsicott",
        "regidrago",
        "kingambit",
        "incineroar",
        "armarouge",
        "garchomp"
      ]
    },
    {
      "pokemonId": "mamoswine",
      "usageRank": 74,
      "moveUsage": [
        {
          "id": "ice-shard",
          "percent": 91.3
        },
        {
          "id": "high-horsepower",
          "percent": 81
        },
        {
          "id": "protect",
          "percent": 69.6
        },
        {
          "id": "icicle-crash",
          "percent": 69.5
        },
        {
          "id": "earthquake",
          "percent": 25.6
        },
        {
          "id": "rock-slide",
          "percent": 25.2
        },
        {
          "id": "icicle-spear",
          "percent": 7.6
        },
        {
          "id": "heavy-slam",
          "percent": 4.5
        },
        {
          "id": "haze",
          "percent": 4.1
        },
        {
          "id": "iron-head",
          "percent": 3.3
        }
      ],
      "itemUsage": [
        {
          "id": "focus-sash",
          "percent": 47.2
        },
        {
          "id": "life-orb",
          "percent": 21.1
        },
        {
          "id": "choice-scarf",
          "percent": 8.2
        },
        {
          "id": "assault-vest",
          "percent": 7.4
        },
        {
          "id": "choice-band",
          "percent": 6.5
        },
        {
          "id": "expert-belt",
          "percent": 2.2
        },
        {
          "id": "chople-berry",
          "percent": 1.1
        },
        {
          "id": "never-melt-ice",
          "percent": 1
        },
        {
          "id": "leftovers",
          "percent": 0.8
        },
        {
          "id": "rindo-berry",
          "percent": 0.7
        }
      ],
      "abilityUsage": [
        {
          "id": "oblivious",
          "percent": 80.2
        },
        {
          "id": "thick-fat",
          "percent": 16.9
        },
        {
          "id": "snow-cloak",
          "percent": 3
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 74.8
        },
        {
          "id": "jolly",
          "percent": 19.2
        },
        {
          "id": "brave",
          "percent": 3.8
        },
        {
          "id": "careful",
          "percent": 1
        },
        {
          "id": "impish",
          "percent": 0.5
        },
        {
          "id": "hasty",
          "percent": 0.3
        },
        {
          "id": "lonely",
          "percent": 0.2
        },
        {
          "id": "naive",
          "percent": 0.1
        },
        {
          "id": "naughty",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 44.3,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 8,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 7.9,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 3.6,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 3.4,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 2.6,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 24,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 10
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 16,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 18
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "regieleki",
        "heatran",
        "raichu",
        "farigiraf",
        "whimsicott",
        "sneasler",
        "primarina",
        "charizard",
        "incineroar"
      ]
    },
    {
      "pokemonId": "gallade",
      "usageRank": 75,
      "moveUsage": [
        {
          "id": "sacred-sword",
          "percent": 92.9
        },
        {
          "id": "psycho-cut",
          "percent": 84.5
        },
        {
          "id": "leaf-blade",
          "percent": 41.3
        },
        {
          "id": "protect",
          "percent": 37.3
        },
        {
          "id": "wide-guard",
          "percent": 36.1
        },
        {
          "id": "trick-room",
          "percent": 23.1
        },
        {
          "id": "night-slash",
          "percent": 20.6
        },
        {
          "id": "shadow-sneak",
          "percent": 12.8
        },
        {
          "id": "rock-slide",
          "percent": 6
        },
        {
          "id": "triple-axel",
          "percent": 5.5
        }
      ],
      "itemUsage": [
        {
          "id": "focus-sash",
          "percent": 20.5
        },
        {
          "id": "galladite",
          "percent": 17.8
        },
        {
          "id": "life-orb",
          "percent": 13.8
        },
        {
          "id": "scope-lens",
          "percent": 8.5
        },
        {
          "id": "choice-scarf",
          "percent": 6.6
        },
        {
          "id": "assault-vest",
          "percent": 5.2
        },
        {
          "id": "sitrus-berry",
          "percent": 4.9
        },
        {
          "id": "iron-ball",
          "percent": 4.9
        },
        {
          "id": "expert-belt",
          "percent": 3.4
        },
        {
          "id": "white-herb",
          "percent": 3.1
        }
      ],
      "abilityUsage": [
        {
          "id": "sharpness",
          "percent": 92.7
        },
        {
          "id": "justified",
          "percent": 5.9
        },
        {
          "id": "steadfast",
          "percent": 1.4
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 56.8
        },
        {
          "id": "jolly",
          "percent": 20.5
        },
        {
          "id": "brave",
          "percent": 15.8
        },
        {
          "id": "sassy",
          "percent": 3.8
        },
        {
          "id": "careful",
          "percent": 1.3
        },
        {
          "id": "impish",
          "percent": 1.1
        },
        {
          "id": "relaxed",
          "percent": 0.5
        },
        {
          "id": "lonely",
          "percent": 0.1
        },
        {
          "id": "naughty",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 29.7,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 12.8,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 6.2,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.9,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 2.8,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 2.4,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 32,
            "attack": 17,
            "defense": 15,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 15,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 19
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 8,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 25
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "whimsicott",
        "farigiraf",
        "incineroar",
        "heatran",
        "regidrago",
        "regieleki",
        "charizard",
        "kingambit"
      ]
    },
    {
      "pokemonId": "lucario",
      "usageRank": 76,
      "moveUsage": [
        {
          "id": "aura-sphere",
          "percent": 77.2
        },
        {
          "id": "flash-cannon",
          "percent": 67.8
        },
        {
          "id": "detect",
          "percent": 52.4
        },
        {
          "id": "dark-pulse",
          "percent": 28.8
        },
        {
          "id": "protect",
          "percent": 28.1
        },
        {
          "id": "close-combat",
          "percent": 16.3
        },
        {
          "id": "nasty-plot",
          "percent": 13
        },
        {
          "id": "meteor-mash",
          "percent": 12.7
        },
        {
          "id": "steel-beam",
          "percent": 12.6
        },
        {
          "id": "vacuum-wave",
          "percent": 11.9
        }
      ],
      "itemUsage": [
        {
          "id": "lucarionite-z",
          "percent": 75.8
        },
        {
          "id": "lucarionite",
          "percent": 16.7
        },
        {
          "id": "choice-scarf",
          "percent": 3
        },
        {
          "id": "focus-sash",
          "percent": 2.3
        },
        {
          "id": "life-orb",
          "percent": 0.8
        },
        {
          "id": "choice-band",
          "percent": 0.5
        },
        {
          "id": "muscle-band",
          "percent": 0.3
        },
        {
          "id": "expert-belt",
          "percent": 0.1
        },
        {
          "id": "weakness-policy",
          "percent": 0.1
        },
        {
          "id": "mirror-herb",
          "percent": 0.1
        }
      ],
      "abilityUsage": [
        {
          "id": "inner-focus",
          "percent": 89.9
        },
        {
          "id": "steadfast",
          "percent": 5.9
        },
        {
          "id": "justified",
          "percent": 4.1
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "modest",
          "percent": 42.9
        },
        {
          "id": "timid",
          "percent": 35
        },
        {
          "id": "jolly",
          "percent": 10.2
        },
        {
          "id": "adamant",
          "percent": 8.7
        },
        {
          "id": "naive",
          "percent": 1
        },
        {
          "id": "bold",
          "percent": 0.6
        },
        {
          "id": "hasty",
          "percent": 0.4
        },
        {
          "id": "rash",
          "percent": 0.2
        },
        {
          "id": "brave",
          "percent": 0.2
        },
        {
          "id": "naughty",
          "percent": 0.2
        }
      ],
      "statPointsUsage": [
        {
          "percent": 28.8,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 9.8,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4.2,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 4.1,
          "points": {
            "hp": 4,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 30
          }
        },
        {
          "percent": 3.5,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 3.1,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 2,
            "attack": 31,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 32,
            "attack": 2,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.1,
          "points": {
            "hp": 28,
            "attack": 0,
            "defense": 10,
            "specialAttack": 8,
            "specialDefense": 0,
            "speed": 20
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "whimsicott",
        "regidrago",
        "garchomp",
        "incineroar",
        "basculegion",
        "primarina",
        "sneasler",
        "farigiraf"
      ]
    },
    {
      "pokemonId": "cobalion",
      "usageRank": 77,
      "moveUsage": [
        {
          "id": "protect",
          "percent": 79.3
        },
        {
          "id": "iron-head",
          "percent": 72.3
        },
        {
          "id": "body-press",
          "percent": 67.8
        },
        {
          "id": "iron-defense",
          "percent": 56
        },
        {
          "id": "sacred-sword",
          "percent": 29
        },
        {
          "id": "stone-edge",
          "percent": 16.3
        },
        {
          "id": "heavy-slam",
          "percent": 13.5
        },
        {
          "id": "poison-jab",
          "percent": 11.8
        },
        {
          "id": "quick-guard",
          "percent": 6.5
        },
        {
          "id": "flash-cannon",
          "percent": 5.9
        }
      ],
      "itemUsage": [
        {
          "id": "grassy-seed",
          "percent": 52.6
        },
        {
          "id": "assault-vest",
          "percent": 7.5
        },
        {
          "id": "leftovers",
          "percent": 7.2
        },
        {
          "id": "life-orb",
          "percent": 6
        },
        {
          "id": "choice-band",
          "percent": 4.4
        },
        {
          "id": "sitrus-berry",
          "percent": 4.2
        },
        {
          "id": "psychic-seed",
          "percent": 3.3
        },
        {
          "id": "electric-seed",
          "percent": 2.7
        },
        {
          "id": "expert-belt",
          "percent": 1.6
        },
        {
          "id": "rocky-helmet",
          "percent": 1.2
        }
      ],
      "abilityUsage": [
        {
          "id": "justified",
          "percent": 100
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "impish",
          "percent": 47.5
        },
        {
          "id": "jolly",
          "percent": 33.7
        },
        {
          "id": "adamant",
          "percent": 6.5
        },
        {
          "id": "bold",
          "percent": 6.3
        },
        {
          "id": "careful",
          "percent": 3.1
        },
        {
          "id": "timid",
          "percent": 0.8
        },
        {
          "id": "modest",
          "percent": 0.5
        },
        {
          "id": "brave",
          "percent": 0.5
        },
        {
          "id": "calm",
          "percent": 0.4
        },
        {
          "id": "relaxed",
          "percent": 0.3
        }
      ],
      "statPointsUsage": [
        {
          "percent": 18.3,
          "points": {
            "hp": 21,
            "attack": 0,
            "defense": 31,
            "specialAttack": 0,
            "specialDefense": 8,
            "speed": 6
          }
        },
        {
          "percent": 16.5,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 3.1,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 3,
          "points": {
            "hp": 26,
            "attack": 0,
            "defense": 11,
            "specialAttack": 0,
            "specialDefense": 6,
            "speed": 23
          }
        },
        {
          "percent": 2.3,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 21,
            "specialAttack": 0,
            "specialDefense": 13,
            "speed": 0
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 29,
            "attack": 0,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 18,
            "speed": 18
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 27,
            "attack": 0,
            "defense": 11,
            "specialAttack": 0,
            "specialDefense": 26,
            "speed": 2
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 25,
            "attack": 0,
            "defense": 11,
            "specialAttack": 0,
            "specialDefense": 28,
            "speed": 2
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "heatran",
        "latias",
        "incineroar",
        "whimsicott",
        "gengar",
        "primarina",
        "regieleki",
        "raichu"
      ]
    },
    {
      "pokemonId": "scizor",
      "usageRank": 80,
      "moveUsage": [
        {
          "id": "bullet-punch",
          "percent": 98.5
        },
        {
          "id": "bug-bite",
          "percent": 74.6
        },
        {
          "id": "protect",
          "percent": 61.2
        },
        {
          "id": "close-combat",
          "percent": 41.3
        },
        {
          "id": "swords-dance",
          "percent": 36.9
        },
        {
          "id": "u-turn",
          "percent": 23.9
        },
        {
          "id": "dual-wingbeat",
          "percent": 17.1
        },
        {
          "id": "knock-off",
          "percent": 12.3
        },
        {
          "id": "tailwind",
          "percent": 4.2
        },
        {
          "id": "iron-head",
          "percent": 3.4
        }
      ],
      "itemUsage": [
        {
          "id": "scizorite",
          "percent": 35.3
        },
        {
          "id": "life-orb",
          "percent": 24.3
        },
        {
          "id": "choice-band",
          "percent": 19.2
        },
        {
          "id": "metal-coat",
          "percent": 5.4
        },
        {
          "id": "focus-sash",
          "percent": 2.9
        },
        {
          "id": "sitrus-berry",
          "percent": 2.8
        },
        {
          "id": "assault-vest",
          "percent": 2.2
        },
        {
          "id": "expert-belt",
          "percent": 1.8
        },
        {
          "id": "occa-berry",
          "percent": 1.3
        },
        {
          "id": "mirror-herb",
          "percent": 0.9
        }
      ],
      "abilityUsage": [
        {
          "id": "technician",
          "percent": 98.6
        },
        {
          "id": "light-metal",
          "percent": 0.8
        },
        {
          "id": "swarm",
          "percent": 0.5
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 90.1
        },
        {
          "id": "brave",
          "percent": 4.6
        },
        {
          "id": "jolly",
          "percent": 2.1
        },
        {
          "id": "careful",
          "percent": 1.1
        },
        {
          "id": "impish",
          "percent": 0.8
        },
        {
          "id": "lonely",
          "percent": 0.3
        },
        {
          "id": "naughty",
          "percent": 0.2
        },
        {
          "id": "relaxed",
          "percent": 0.2
        },
        {
          "id": "sassy",
          "percent": 0.1
        },
        {
          "id": "gentle",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 22.1,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 8.6,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 7.3,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 5.3,
          "points": {
            "hp": 32,
            "attack": 30,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 4.7,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4,
          "points": {
            "hp": 30,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 4
          }
        },
        {
          "percent": 2.5,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 28,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 6
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 24,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 10
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "sneasler",
        "incineroar",
        "primarina",
        "raichu",
        "garchomp",
        "whimsicott",
        "heatran",
        "regidrago",
        "regieleki"
      ]
    },
    {
      "pokemonId": "hatterene",
      "usageRank": 81,
      "moveUsage": [
        {
          "id": "dazzling-gleam",
          "percent": 92.8
        },
        {
          "id": "trick-room",
          "percent": 87.6
        },
        {
          "id": "expanding-force",
          "percent": 72.7
        },
        {
          "id": "protect",
          "percent": 68.6
        },
        {
          "id": "psychic",
          "percent": 20.3
        },
        {
          "id": "mystical-fire",
          "percent": 13.1
        },
        {
          "id": "magic-powder",
          "percent": 12.1
        },
        {
          "id": "giga-drain",
          "percent": 4.9
        },
        {
          "id": "dark-pulse",
          "percent": 2.8
        },
        {
          "id": "psyshock",
          "percent": 2.7
        }
      ],
      "itemUsage": [
        {
          "id": "life-orb",
          "percent": 51.8
        },
        {
          "id": "focus-sash",
          "percent": 18.8
        },
        {
          "id": "sitrus-berry",
          "percent": 7.2
        },
        {
          "id": "fairy-feather",
          "percent": 3.5
        },
        {
          "id": "babiri-berry",
          "percent": 3.2
        },
        {
          "id": "psychic-seed",
          "percent": 2.4
        },
        {
          "id": "choice-specs",
          "percent": 1.6
        },
        {
          "id": "twisted-spoon",
          "percent": 1.5
        },
        {
          "id": "leftovers",
          "percent": 1.5
        },
        {
          "id": "expert-belt",
          "percent": 1.4
        }
      ],
      "abilityUsage": [
        {
          "id": "magic-bounce",
          "percent": 95.6
        },
        {
          "id": "healer",
          "percent": 3
        },
        {
          "id": "anticipation",
          "percent": 1.3
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "quiet",
          "percent": 81
        },
        {
          "id": "modest",
          "percent": 8.6
        },
        {
          "id": "bold",
          "percent": 3.3
        },
        {
          "id": "sassy",
          "percent": 3
        },
        {
          "id": "relaxed",
          "percent": 3
        },
        {
          "id": "calm",
          "percent": 0.7
        },
        {
          "id": "mild",
          "percent": 0.3
        },
        {
          "id": "careful",
          "percent": 0.1
        },
        {
          "id": "timid",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 42.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 9.3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 4.2,
          "points": {
            "hp": 27,
            "attack": 0,
            "defense": 7,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 2.9,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 2.4,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 32,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 31,
            "attack": 0,
            "defense": 3,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 1,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "golisopod",
        "camerupt",
        "torkoal",
        "heatran",
        "farigiraf",
        "rillaboom",
        "regidrago",
        "sneasler",
        "kingambit"
      ]
    },
    {
      "pokemonId": "clefable",
      "usageRank": 82,
      "moveUsage": [
        {
          "id": "moonblast",
          "percent": 81.3
        },
        {
          "id": "follow-me",
          "percent": 79.2
        },
        {
          "id": "protect",
          "percent": 52.7
        },
        {
          "id": "helping-hand",
          "percent": 31.5
        },
        {
          "id": "life-dew",
          "percent": 24.1
        },
        {
          "id": "psych-up",
          "percent": 16.5
        },
        {
          "id": "moonlight",
          "percent": 14.9
        },
        {
          "id": "stored-power",
          "percent": 10.3
        },
        {
          "id": "cosmic-power",
          "percent": 9.4
        },
        {
          "id": "dazzling-gleam",
          "percent": 8.8
        }
      ],
      "itemUsage": [
        {
          "id": "clefablite",
          "percent": 28.4
        },
        {
          "id": "sitrus-berry",
          "percent": 25.8
        },
        {
          "id": "leftovers",
          "percent": 16
        },
        {
          "id": "rocky-helmet",
          "percent": 14.3
        },
        {
          "id": "bright-powder",
          "percent": 3.3
        },
        {
          "id": "life-orb",
          "percent": 2.4
        },
        {
          "id": "babiri-berry",
          "percent": 2.4
        },
        {
          "id": "kebia-berry",
          "percent": 1.6
        },
        {
          "id": "mirror-herb",
          "percent": 1.4
        },
        {
          "id": "focus-sash",
          "percent": 1
        }
      ],
      "abilityUsage": [
        {
          "id": "unaware",
          "percent": 83.2
        },
        {
          "id": "magic-guard",
          "percent": 13.4
        },
        {
          "id": "cute-charm",
          "percent": 3.4
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "bold",
          "percent": 51.9
        },
        {
          "id": "calm",
          "percent": 18
        },
        {
          "id": "modest",
          "percent": 15.2
        },
        {
          "id": "relaxed",
          "percent": 7.4
        },
        {
          "id": "quiet",
          "percent": 4.1
        },
        {
          "id": "sassy",
          "percent": 1.7
        },
        {
          "id": "timid",
          "percent": 0.6
        },
        {
          "id": "mild",
          "percent": 0.5
        },
        {
          "id": "impish",
          "percent": 0.4
        },
        {
          "id": "careful",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 18.7,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 6.3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 20,
            "specialAttack": 0,
            "specialDefense": 14,
            "speed": 0
          }
        },
        {
          "percent": 4.9,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 27,
            "specialAttack": 0,
            "specialDefense": 7,
            "speed": 0
          }
        },
        {
          "percent": 4.1,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 2,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 24,
            "specialAttack": 0,
            "specialDefense": 10,
            "speed": 0
          }
        },
        {
          "percent": 2.7,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 2.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 17,
            "specialAttack": 0,
            "specialDefense": 17,
            "speed": 0
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 17,
            "specialAttack": 1,
            "specialDefense": 16,
            "speed": 0
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 31,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 3
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "heatran",
        "sneasler",
        "garchomp",
        "incineroar",
        "basculegion",
        "raichu",
        "farigiraf",
        "tyranitar",
        "regieleki"
      ]
    },
    {
      "pokemonId": "mimikyu",
      "usageRank": 84,
      "moveUsage": [
        {
          "id": "play-rough",
          "percent": 83.3
        },
        {
          "id": "trick-room",
          "percent": 65.6
        },
        {
          "id": "shadow-sneak",
          "percent": 59.4
        },
        {
          "id": "shadow-claw",
          "percent": 30.2
        },
        {
          "id": "swords-dance",
          "percent": 25.2
        },
        {
          "id": "will-o-wisp",
          "percent": 24.3
        },
        {
          "id": "protect",
          "percent": 21.6
        },
        {
          "id": "wood-hammer",
          "percent": 16.7
        },
        {
          "id": "curse",
          "percent": 12.2
        },
        {
          "id": "drain-punch",
          "percent": 11.8
        }
      ],
      "itemUsage": [
        {
          "id": "life-orb",
          "percent": 38
        },
        {
          "id": "mental-herb",
          "percent": 12.6
        },
        {
          "id": "sitrus-berry",
          "percent": 10.3
        },
        {
          "id": "iron-ball",
          "percent": 3.9
        },
        {
          "id": "bright-powder",
          "percent": 3.6
        },
        {
          "id": "leftovers",
          "percent": 3.2
        },
        {
          "id": "wide-lens",
          "percent": 3.1
        },
        {
          "id": "red-card",
          "percent": 2.7
        },
        {
          "id": "rocky-helmet",
          "percent": 2.3
        },
        {
          "id": "spell-tag",
          "percent": 2.1
        }
      ],
      "abilityUsage": [
        {
          "id": "disguise",
          "percent": 100
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 43.8
        },
        {
          "id": "brave",
          "percent": 27.1
        },
        {
          "id": "jolly",
          "percent": 9.4
        },
        {
          "id": "sassy",
          "percent": 6
        },
        {
          "id": "relaxed",
          "percent": 5.2
        },
        {
          "id": "impish",
          "percent": 3.1
        },
        {
          "id": "careful",
          "percent": 2.3
        },
        {
          "id": "bold",
          "percent": 0.8
        },
        {
          "id": "lonely",
          "percent": 0.6
        },
        {
          "id": "hasty",
          "percent": 0.5
        }
      ],
      "statPointsUsage": [
        {
          "percent": 17.4,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 10.8,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 6.2,
          "points": {
            "hp": 29,
            "attack": 32,
            "defense": 5,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 5.6,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 4.1,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 2.9,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 2.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 2.4,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 29,
            "attack": 0,
            "defense": 25,
            "specialAttack": 0,
            "specialDefense": 12,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "heatran",
        "garchomp",
        "golisopod",
        "incineroar",
        "charizard",
        "regieleki",
        "tyranitar",
        "camerupt",
        "sneasler"
      ]
    },
    {
      "pokemonId": "porygon-z",
      "usageRank": 85,
      "moveUsage": [
        {
          "id": "tri-attack",
          "percent": 69.7
        },
        {
          "id": "ice-beam",
          "percent": 49.9
        },
        {
          "id": "hyper-beam",
          "percent": 40
        },
        {
          "id": "protect",
          "percent": 33.7
        },
        {
          "id": "volt-switch",
          "percent": 32.5
        },
        {
          "id": "shadow-ball",
          "percent": 20.1
        },
        {
          "id": "thunderbolt",
          "percent": 19.7
        },
        {
          "id": "round",
          "percent": 19.7
        },
        {
          "id": "dark-pulse",
          "percent": 18.8
        },
        {
          "id": "self-destruct",
          "percent": 17.5
        }
      ],
      "itemUsage": [
        {
          "id": "choice-specs",
          "percent": 30.2
        },
        {
          "id": "choice-scarf",
          "percent": 22.9
        },
        {
          "id": "life-orb",
          "percent": 20.3
        },
        {
          "id": "silk-scarf",
          "percent": 6.4
        },
        {
          "id": "choice-band",
          "percent": 3.5
        },
        {
          "id": "normal-gem",
          "percent": 3.5
        },
        {
          "id": "focus-sash",
          "percent": 3.3
        },
        {
          "id": "mirror-herb",
          "percent": 1.5
        },
        {
          "id": "assault-vest",
          "percent": 1.5
        },
        {
          "id": "sitrus-berry",
          "percent": 1.3
        }
      ],
      "abilityUsage": [
        {
          "id": "adaptability",
          "percent": 81
        },
        {
          "id": "download",
          "percent": 18.4
        },
        {
          "id": "analytic",
          "percent": 0.7
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "modest",
          "percent": 50.1
        },
        {
          "id": "timid",
          "percent": 24
        },
        {
          "id": "adamant",
          "percent": 9.2
        },
        {
          "id": "quiet",
          "percent": 5.1
        },
        {
          "id": "jolly",
          "percent": 3.7
        },
        {
          "id": "hasty",
          "percent": 1.6
        },
        {
          "id": "naive",
          "percent": 1.3
        },
        {
          "id": "mild",
          "percent": 1.2
        },
        {
          "id": "bold",
          "percent": 0.9
        },
        {
          "id": "rash",
          "percent": 0.6
        }
      ],
      "statPointsUsage": [
        {
          "percent": 33.3,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 6.5,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 5.6,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 5.3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 4.1,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2.9,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 2.8,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 2.4,
          "points": {
            "hp": 16,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 18
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 1,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "regieleki",
        "whimsicott",
        "heatran",
        "sneasler",
        "garchomp",
        "primarina",
        "regidrago",
        "incineroar"
      ]
    },
    {
      "pokemonId": "sceptile",
      "usageRank": 86,
      "moveUsage": [
        {
          "id": "dragon-pulse",
          "percent": 96.6
        },
        {
          "id": "earth-power",
          "percent": 93.3
        },
        {
          "id": "detect",
          "percent": 57.7
        },
        {
          "id": "energy-ball",
          "percent": 56.4
        },
        {
          "id": "protect",
          "percent": 34.3
        },
        {
          "id": "leaf-storm",
          "percent": 28.5
        },
        {
          "id": "giga-drain",
          "percent": 12.8
        },
        {
          "id": "shed-tail",
          "percent": 3.8
        },
        {
          "id": "grass-knot",
          "percent": 1.8
        },
        {
          "id": "quick-guard",
          "percent": 1.7
        }
      ],
      "itemUsage": [
        {
          "id": "sceptilite",
          "percent": 95.2
        },
        {
          "id": "focus-sash",
          "percent": 1
        },
        {
          "id": "electric-seed",
          "percent": 0.8
        },
        {
          "id": "white-herb",
          "percent": 0.6
        },
        {
          "id": "life-orb",
          "percent": 0.3
        },
        {
          "id": "weakness-policy",
          "percent": 0.3
        },
        {
          "id": "choice-scarf",
          "percent": 0.3
        },
        {
          "id": "kings-rock",
          "percent": 0.2
        },
        {
          "id": "sitrus-berry",
          "percent": 0.2
        },
        {
          "id": "psychic-seed",
          "percent": 0.2
        }
      ],
      "abilityUsage": [
        {
          "id": "overgrow",
          "percent": 78.2
        },
        {
          "id": "unburden",
          "percent": 21.8
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "timid",
          "percent": 62.3
        },
        {
          "id": "modest",
          "percent": 34.7
        },
        {
          "id": "adamant",
          "percent": 0.7
        },
        {
          "id": "mild",
          "percent": 0.7
        },
        {
          "id": "hasty",
          "percent": 0.6
        },
        {
          "id": "jolly",
          "percent": 0.5
        },
        {
          "id": "naive",
          "percent": 0.2
        },
        {
          "id": "bold",
          "percent": 0.1
        },
        {
          "id": "gentle",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 55.8,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 7.3,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 6.1,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 5,
          "points": {
            "hp": 1,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 16,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 18
          }
        },
        {
          "percent": 1.2,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 7,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 27
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 16,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 18
          }
        },
        {
          "percent": 0.7,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 1,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "sneasler",
        "heatran",
        "talonflame",
        "jolteon",
        "tyranitar",
        "primarina",
        "whimsicott",
        "excadrill"
      ]
    },
    {
      "pokemonId": "ceruledge",
      "usageRank": 87,
      "moveUsage": [
        {
          "id": "bitter-blade",
          "percent": 99.8
        },
        {
          "id": "shadow-sneak",
          "percent": 69.3
        },
        {
          "id": "protect",
          "percent": 63.2
        },
        {
          "id": "poltergeist",
          "percent": 35.6
        },
        {
          "id": "close-combat",
          "percent": 28.2
        },
        {
          "id": "bulk-up",
          "percent": 23.6
        },
        {
          "id": "swords-dance",
          "percent": 23
        },
        {
          "id": "ally-switch",
          "percent": 8.8
        },
        {
          "id": "phantom-force",
          "percent": 7.9
        },
        {
          "id": "shadow-claw",
          "percent": 6.2
        }
      ],
      "itemUsage": [
        {
          "id": "weakness-policy",
          "percent": 18.5
        },
        {
          "id": "life-orb",
          "percent": 13.8
        },
        {
          "id": "focus-sash",
          "percent": 10.9
        },
        {
          "id": "grassy-seed",
          "percent": 10.7
        },
        {
          "id": "colbur-berry",
          "percent": 8.5
        },
        {
          "id": "assault-vest",
          "percent": 6.3
        },
        {
          "id": "choice-band",
          "percent": 4.7
        },
        {
          "id": "sitrus-berry",
          "percent": 4.1
        },
        {
          "id": "charcoal",
          "percent": 4
        },
        {
          "id": "leftovers",
          "percent": 3.7
        }
      ],
      "abilityUsage": [
        {
          "id": "flash-fire",
          "percent": 74.6
        },
        {
          "id": "weak-armor",
          "percent": 25.4
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 72
        },
        {
          "id": "jolly",
          "percent": 17.7
        },
        {
          "id": "brave",
          "percent": 4.1
        },
        {
          "id": "careful",
          "percent": 2
        },
        {
          "id": "lonely",
          "percent": 1.9
        },
        {
          "id": "impish",
          "percent": 1.7
        },
        {
          "id": "timid",
          "percent": 0.1
        },
        {
          "id": "sassy",
          "percent": 0.1
        },
        {
          "id": "relaxed",
          "percent": 0.1
        },
        {
          "id": "serious",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 17.4,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 5.4,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 4.6,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 3.9,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2.7,
          "points": {
            "hp": 31,
            "attack": 7,
            "defense": 24,
            "specialAttack": 0,
            "specialDefense": 3,
            "speed": 1
          }
        },
        {
          "percent": 2.5,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 27,
            "attack": 20,
            "defense": 18,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 0
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 26,
            "attack": 5,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 3,
            "speed": 32
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 14,
            "attack": 32,
            "defense": 20,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "raichu",
        "whimsicott",
        "garchomp",
        "sneasler",
        "primarina",
        "milotic",
        "staraptor"
      ]
    },
    {
      "pokemonId": "absol",
      "usageRank": 88,
      "moveUsage": [
        {
          "id": "night-slash",
          "percent": 91.2
        },
        {
          "id": "shadow-claw",
          "percent": 68.6
        },
        {
          "id": "close-combat",
          "percent": 57.8
        },
        {
          "id": "detect",
          "percent": 47.4
        },
        {
          "id": "protect",
          "percent": 31.3
        },
        {
          "id": "psycho-cut",
          "percent": 29.2
        },
        {
          "id": "sucker-punch",
          "percent": 27.1
        },
        {
          "id": "rock-slide",
          "percent": 8.4
        },
        {
          "id": "x-scissor",
          "percent": 6.7
        },
        {
          "id": "icy-wind",
          "percent": 4.4
        }
      ],
      "itemUsage": [
        {
          "id": "absolite-z",
          "percent": 98.3
        },
        {
          "id": "scope-lens",
          "percent": 0.8
        },
        {
          "id": "focus-sash",
          "percent": 0.4
        },
        {
          "id": "absolite",
          "percent": 0.3
        }
      ],
      "abilityUsage": [
        {
          "id": "justified",
          "percent": 56.3
        },
        {
          "id": "super-luck",
          "percent": 34.9
        },
        {
          "id": "pressure",
          "percent": 8.8
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "jolly",
          "percent": 51.3
        },
        {
          "id": "adamant",
          "percent": 46.5
        },
        {
          "id": "naive",
          "percent": 0.5
        },
        {
          "id": "timid",
          "percent": 0.4
        },
        {
          "id": "lonely",
          "percent": 0.3
        },
        {
          "id": "hasty",
          "percent": 0.3
        },
        {
          "id": "brave",
          "percent": 0.3
        },
        {
          "id": "impish",
          "percent": 0.2
        },
        {
          "id": "sassy",
          "percent": 0.1
        },
        {
          "id": "careful",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 61.8,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4.2,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 3.3,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2.7,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.5,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 2.4,
          "points": {
            "hp": 1,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.8,
          "points": {
            "hp": 1,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 1.6,
          "points": {
            "hp": 3,
            "attack": 31,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 18,
            "attack": 23,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 25
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 4,
            "attack": 30,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "sneasler",
        "whimsicott",
        "rillaboom",
        "armarouge",
        "gardevoir",
        "regieleki",
        "heatran",
        "regidrago",
        "garchomp"
      ]
    },
    {
      "pokemonId": "starmie",
      "usageRank": 89,
      "moveUsage": [
        {
          "id": "protect",
          "percent": 71.8
        },
        {
          "id": "skill-swap",
          "percent": 64.6
        },
        {
          "id": "liquidation",
          "percent": 53.8
        },
        {
          "id": "ice-spinner",
          "percent": 37.7
        },
        {
          "id": "aqua-jet",
          "percent": 23.4
        },
        {
          "id": "expanding-force",
          "percent": 19.7
        },
        {
          "id": "scald",
          "percent": 19
        },
        {
          "id": "flip-turn",
          "percent": 17.2
        },
        {
          "id": "psycho-cut",
          "percent": 16.8
        },
        {
          "id": "zen-headbutt",
          "percent": 13.9
        }
      ],
      "itemUsage": [
        {
          "id": "starminite",
          "percent": 91.5
        },
        {
          "id": "choice-scarf",
          "percent": 4.1
        },
        {
          "id": "life-orb",
          "percent": 1.2
        },
        {
          "id": "focus-sash",
          "percent": 1.2
        },
        {
          "id": "weakness-policy",
          "percent": 0.7
        },
        {
          "id": "expert-belt",
          "percent": 0.2
        },
        {
          "id": "bright-powder",
          "percent": 0.2
        },
        {
          "id": "rindo-berry",
          "percent": 0.2
        },
        {
          "id": "quick-claw",
          "percent": 0.1
        },
        {
          "id": "colbur-berry",
          "percent": 0.1
        }
      ],
      "abilityUsage": [
        {
          "id": "natural-cure",
          "percent": 67.9
        },
        {
          "id": "illuminate",
          "percent": 18.4
        },
        {
          "id": "analytic",
          "percent": 13.7
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "jolly",
          "percent": 42.3
        },
        {
          "id": "timid",
          "percent": 24.8
        },
        {
          "id": "adamant",
          "percent": 17
        },
        {
          "id": "modest",
          "percent": 5.2
        },
        {
          "id": "hasty",
          "percent": 3.5
        },
        {
          "id": "naive",
          "percent": 2.6
        },
        {
          "id": "careful",
          "percent": 0.9
        },
        {
          "id": "serious",
          "percent": 0.7
        },
        {
          "id": "relaxed",
          "percent": 0.7
        },
        {
          "id": "calm",
          "percent": 0.5
        }
      ],
      "statPointsUsage": [
        {
          "percent": 36.3,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 17.2,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 3.1,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.7,
          "points": {
            "hp": 32,
            "attack": 2,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.3,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 2,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.1,
          "points": {
            "hp": 30,
            "attack": 3,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 0.9,
          "points": {
            "hp": 10,
            "attack": 30,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 26
          }
        }
      ],
      "teammatePokemonIds": [
        "regigigas",
        "whimsicott",
        "sneasler",
        "sinistcha",
        "rillaboom",
        "incineroar",
        "regidrago",
        "armarouge",
        "regieleki"
      ]
    },
    {
      "pokemonId": "scovillain",
      "usageRank": 90,
      "moveUsage": [
        {
          "id": "rage-powder",
          "percent": 93.6
        },
        {
          "id": "protect",
          "percent": 87.8
        },
        {
          "id": "overheat",
          "percent": 54.8
        },
        {
          "id": "leech-seed",
          "percent": 54.1
        },
        {
          "id": "giga-drain",
          "percent": 50.7
        },
        {
          "id": "flamethrower",
          "percent": 31.8
        },
        {
          "id": "leaf-storm",
          "percent": 4
        },
        {
          "id": "energy-ball",
          "percent": 3
        },
        {
          "id": "burning-jealousy",
          "percent": 2.7
        },
        {
          "id": "fire-blast",
          "percent": 2
        }
      ],
      "itemUsage": [
        {
          "id": "scovillainite",
          "percent": 96.5
        },
        {
          "id": "life-orb",
          "percent": 0.7
        },
        {
          "id": "focus-sash",
          "percent": 0.6
        },
        {
          "id": "leftovers",
          "percent": 0.5
        },
        {
          "id": "choice-scarf",
          "percent": 0.5
        },
        {
          "id": "rocky-helmet",
          "percent": 0.4
        },
        {
          "id": "sitrus-berry",
          "percent": 0.3
        },
        {
          "id": "big-root",
          "percent": 0.2
        },
        {
          "id": "grassy-seed",
          "percent": 0.1
        },
        {
          "id": "charcoal",
          "percent": 0.1
        }
      ],
      "abilityUsage": [
        {
          "id": "moody",
          "percent": 82.2
        },
        {
          "id": "chlorophyll",
          "percent": 11.2
        },
        {
          "id": "insomnia",
          "percent": 6.5
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "bold",
          "percent": 41.2
        },
        {
          "id": "calm",
          "percent": 39.8
        },
        {
          "id": "modest",
          "percent": 9.6
        },
        {
          "id": "sassy",
          "percent": 2.8
        },
        {
          "id": "relaxed",
          "percent": 2.7
        },
        {
          "id": "quiet",
          "percent": 1.2
        },
        {
          "id": "timid",
          "percent": 1.2
        },
        {
          "id": "adamant",
          "percent": 0.3
        },
        {
          "id": "brave",
          "percent": 0.3
        },
        {
          "id": "serious",
          "percent": 0.3
        }
      ],
      "statPointsUsage": [
        {
          "percent": 22.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 19,
            "specialAttack": 0,
            "specialDefense": 15,
            "speed": 0
          }
        },
        {
          "percent": 9.4,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 15,
            "specialAttack": 0,
            "specialDefense": 19,
            "speed": 0
          }
        },
        {
          "percent": 3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 17,
            "specialAttack": 0,
            "specialDefense": 17,
            "speed": 0
          }
        },
        {
          "percent": 2.9,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 2.7,
          "points": {
            "hp": 31,
            "attack": 0,
            "defense": 21,
            "specialAttack": 1,
            "specialDefense": 13,
            "speed": 0
          }
        },
        {
          "percent": 2.6,
          "points": {
            "hp": 31,
            "attack": 0,
            "defense": 20,
            "specialAttack": 0,
            "specialDefense": 15,
            "speed": 0
          }
        },
        {
          "percent": 2.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 25,
            "specialAttack": 0,
            "specialDefense": 9,
            "speed": 0
          }
        },
        {
          "percent": 2.4,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 2.3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 18,
            "specialAttack": 0,
            "specialDefense": 16,
            "speed": 0
          }
        },
        {
          "percent": 2.3,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 10,
            "specialAttack": 0,
            "specialDefense": 24,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "sneasler",
        "rillaboom",
        "dondozo",
        "kingambit",
        "basculegion",
        "regidrago",
        "whimsicott",
        "grimmsnarl",
        "incineroar"
      ]
    },
    {
      "pokemonId": "conkeldurr",
      "usageRank": 91,
      "moveUsage": [
        {
          "id": "drain-punch",
          "percent": 69.9
        },
        {
          "id": "mach-punch",
          "percent": 47
        },
        {
          "id": "knock-off",
          "percent": 38.3
        },
        {
          "id": "ice-punch",
          "percent": 37.7
        },
        {
          "id": "wide-guard",
          "percent": 32.3
        },
        {
          "id": "protect",
          "percent": 27.2
        },
        {
          "id": "close-combat",
          "percent": 23
        },
        {
          "id": "thunder-punch",
          "percent": 20.4
        },
        {
          "id": "rock-slide",
          "percent": 20
        },
        {
          "id": "facade",
          "percent": 20
        }
      ],
      "itemUsage": [
        {
          "id": "flame-orb",
          "percent": 77.5
        },
        {
          "id": "life-orb",
          "percent": 11
        },
        {
          "id": "assault-vest",
          "percent": 7.4
        },
        {
          "id": "sitrus-berry",
          "percent": 1.1
        },
        {
          "id": "expert-belt",
          "percent": 0.9
        },
        {
          "id": "black-belt",
          "percent": 0.8
        },
        {
          "id": "choice-band",
          "percent": 0.4
        },
        {
          "id": "weakness-policy",
          "percent": 0.3
        },
        {
          "id": "leftovers",
          "percent": 0.2
        },
        {
          "id": "toxic-orb",
          "percent": 0.1
        }
      ],
      "abilityUsage": [
        {
          "id": "guts",
          "percent": 79.2
        },
        {
          "id": "iron-fist",
          "percent": 13.5
        },
        {
          "id": "sheer-force",
          "percent": 7.4
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "brave",
          "percent": 65.5
        },
        {
          "id": "adamant",
          "percent": 30.5
        },
        {
          "id": "careful",
          "percent": 1.3
        },
        {
          "id": "impish",
          "percent": 1.1
        },
        {
          "id": "sassy",
          "percent": 1
        },
        {
          "id": "relaxed",
          "percent": 0.4
        },
        {
          "id": "modest",
          "percent": 0.1
        },
        {
          "id": "lonely",
          "percent": 0.1
        },
        {
          "id": "jolly",
          "percent": 0.1
        },
        {
          "id": "docile",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 35.3,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 14.9,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 5.7,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 3.3,
          "points": {
            "hp": 19,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 15,
            "speed": 0
          }
        },
        {
          "percent": 2.3,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 10,
            "attack": 32,
            "defense": 5,
            "specialAttack": 0,
            "specialDefense": 19,
            "speed": 0
          }
        },
        {
          "percent": 1.1,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 16,
            "specialAttack": 0,
            "specialDefense": 16,
            "speed": 0
          }
        },
        {
          "percent": 1,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 0
          }
        },
        {
          "percent": 0.9,
          "points": {
            "hp": 21,
            "attack": 30,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 15,
            "speed": 0
          }
        },
        {
          "percent": 0.9,
          "points": {
            "hp": 32,
            "attack": 20,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 14,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "farigiraf",
        "rillaboom",
        "heatran",
        "primarina",
        "incineroar",
        "camerupt",
        "golisopod",
        "torkoal",
        "raichu"
      ]
    },
    {
      "pokemonId": "hydreigon",
      "usageRank": 92,
      "moveUsage": [
        {
          "id": "dark-pulse",
          "percent": 85.3
        },
        {
          "id": "draco-meteor",
          "percent": 73.7
        },
        {
          "id": "earth-power",
          "percent": 66
        },
        {
          "id": "snarl",
          "percent": 50.4
        },
        {
          "id": "protect",
          "percent": 29.1
        },
        {
          "id": "dragon-pulse",
          "percent": 19.7
        },
        {
          "id": "heat-wave",
          "percent": 18.5
        },
        {
          "id": "tailwind",
          "percent": 16.7
        },
        {
          "id": "flamethrower",
          "percent": 15.9
        },
        {
          "id": "u-turn",
          "percent": 5.6
        }
      ],
      "itemUsage": [
        {
          "id": "choice-scarf",
          "percent": 41.2
        },
        {
          "id": "life-orb",
          "percent": 19.7
        },
        {
          "id": "focus-sash",
          "percent": 13.3
        },
        {
          "id": "choice-specs",
          "percent": 9.5
        },
        {
          "id": "assault-vest",
          "percent": 4.6
        },
        {
          "id": "expert-belt",
          "percent": 2.1
        },
        {
          "id": "haban-berry",
          "percent": 1.3
        },
        {
          "id": "black-glasses",
          "percent": 1.2
        },
        {
          "id": "leftovers",
          "percent": 1.1
        },
        {
          "id": "sitrus-berry",
          "percent": 1.1
        }
      ],
      "abilityUsage": [
        {
          "id": "levitate",
          "percent": 100
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "modest",
          "percent": 64.8
        },
        {
          "id": "timid",
          "percent": 31.8
        },
        {
          "id": "calm",
          "percent": 1
        },
        {
          "id": "bold",
          "percent": 0.8
        },
        {
          "id": "quiet",
          "percent": 0.7
        },
        {
          "id": "hasty",
          "percent": 0.5
        },
        {
          "id": "mild",
          "percent": 0.4
        },
        {
          "id": "hardy",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 61.2,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 5.8,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2.7,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 1.3,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.1,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 1,
            "specialAttack": 32,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 0.9,
          "points": {
            "hp": 11,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 23
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 22,
            "attack": 0,
            "defense": 3,
            "specialAttack": 25,
            "specialDefense": 12,
            "speed": 4
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 18,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 16
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "sneasler",
        "whimsicott",
        "heatran",
        "metagross",
        "froslass",
        "primarina",
        "regieleki",
        "raichu",
        "charizard"
      ]
    },
    {
      "pokemonId": "weavile",
      "usageRank": 93,
      "moveUsage": [
        {
          "id": "fake-out",
          "percent": 85
        },
        {
          "id": "knock-off",
          "percent": 73.1
        },
        {
          "id": "triple-axel",
          "percent": 55
        },
        {
          "id": "ice-spinner",
          "percent": 36.4
        },
        {
          "id": "protect",
          "percent": 28.2
        },
        {
          "id": "ice-shard",
          "percent": 23.6
        },
        {
          "id": "throat-chop",
          "percent": 19.6
        },
        {
          "id": "low-kick",
          "percent": 11.4
        },
        {
          "id": "surf",
          "percent": 7.8
        },
        {
          "id": "feint",
          "percent": 7.4
        }
      ],
      "itemUsage": [
        {
          "id": "focus-sash",
          "percent": 55.7
        },
        {
          "id": "wide-lens",
          "percent": 18.3
        },
        {
          "id": "life-orb",
          "percent": 10.4
        },
        {
          "id": "kings-rock",
          "percent": 2.7
        },
        {
          "id": "never-melt-ice",
          "percent": 1.9
        },
        {
          "id": "assault-vest",
          "percent": 1.5
        },
        {
          "id": "white-herb",
          "percent": 1.5
        },
        {
          "id": "choice-band",
          "percent": 1.3
        },
        {
          "id": "expert-belt",
          "percent": 1
        },
        {
          "id": "chople-berry",
          "percent": 0.8
        }
      ],
      "abilityUsage": [
        {
          "id": "pressure",
          "percent": 54.1
        },
        {
          "id": "pickpocket",
          "percent": 45.9
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "jolly",
          "percent": 83.9
        },
        {
          "id": "adamant",
          "percent": 13.5
        },
        {
          "id": "naughty",
          "percent": 1
        },
        {
          "id": "naive",
          "percent": 0.8
        },
        {
          "id": "hasty",
          "percent": 0.4
        },
        {
          "id": "timid",
          "percent": 0.2
        },
        {
          "id": "brave",
          "percent": 0.1
        },
        {
          "id": "lonely",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 55,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 13.3,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 8.5,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 5.6,
          "points": {
            "hp": 1,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4.1,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 6,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 28
          }
        },
        {
          "percent": 1.4,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 32
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 1,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 1,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 0.6,
          "points": {
            "hp": 0,
            "attack": 31,
            "defense": 3,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "heatran",
        "whimsicott",
        "regieleki",
        "primarina",
        "sneasler",
        "garchomp",
        "charizard",
        "raichu",
        "froslass"
      ]
    },
    {
      "pokemonId": "toxapex",
      "usageRank": 94,
      "moveUsage": [
        {
          "id": "toxic",
          "percent": 93
        },
        {
          "id": "baneful-bunker",
          "percent": 87.3
        },
        {
          "id": "infestation",
          "percent": 83.4
        },
        {
          "id": "wide-guard",
          "percent": 64.5
        },
        {
          "id": "recover",
          "percent": 24.5
        },
        {
          "id": "haze",
          "percent": 22.2
        },
        {
          "id": "stockpile",
          "percent": 4.5
        },
        {
          "id": "icy-wind",
          "percent": 2.1
        },
        {
          "id": "toxic-spikes",
          "percent": 1.8
        },
        {
          "id": "protect",
          "percent": 1.8
        }
      ],
      "itemUsage": [
        {
          "id": "leftovers",
          "percent": 82.8
        },
        {
          "id": "sitrus-berry",
          "percent": 5.7
        },
        {
          "id": "rocky-helmet",
          "percent": 3.6
        },
        {
          "id": "binding-band",
          "percent": 2.4
        },
        {
          "id": "eject-button",
          "percent": 1.5
        },
        {
          "id": "shuca-berry",
          "percent": 0.5
        },
        {
          "id": "grassy-seed",
          "percent": 0.5
        },
        {
          "id": "poison-barb",
          "percent": 0.4
        },
        {
          "id": "focus-sash",
          "percent": 0.4
        },
        {
          "id": "red-card",
          "percent": 0.3
        }
      ],
      "abilityUsage": [
        {
          "id": "regenerator",
          "percent": 94.7
        },
        {
          "id": "merciless",
          "percent": 3.6
        },
        {
          "id": "limber",
          "percent": 1.7
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "bold",
          "percent": 35.7
        },
        {
          "id": "calm",
          "percent": 22.2
        },
        {
          "id": "relaxed",
          "percent": 12.4
        },
        {
          "id": "sassy",
          "percent": 12.1
        },
        {
          "id": "careful",
          "percent": 7.6
        },
        {
          "id": "impish",
          "percent": 6.9
        },
        {
          "id": "modest",
          "percent": 1.4
        },
        {
          "id": "adamant",
          "percent": 0.7
        },
        {
          "id": "quiet",
          "percent": 0.6
        },
        {
          "id": "jolly",
          "percent": 0.2
        }
      ],
      "statPointsUsage": [
        {
          "percent": 18.8,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 18,
            "specialAttack": 0,
            "specialDefense": 16,
            "speed": 0
          }
        },
        {
          "percent": 15.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 7.4,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 16,
            "specialAttack": 0,
            "specialDefense": 18,
            "speed": 0
          }
        },
        {
          "percent": 5.7,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 5.4,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 4.4,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 20,
            "specialAttack": 0,
            "specialDefense": 14,
            "speed": 0
          }
        },
        {
          "percent": 3.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 6,
            "specialAttack": 0,
            "specialDefense": 28,
            "speed": 0
          }
        },
        {
          "percent": 3.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 8,
            "specialAttack": 0,
            "specialDefense": 26,
            "speed": 0
          }
        },
        {
          "percent": 2.1,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 14,
            "specialAttack": 0,
            "specialDefense": 20,
            "speed": 0
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 0,
            "attack": 0,
            "defense": 32,
            "specialAttack": 2,
            "specialDefense": 32,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "garchomp",
        "incineroar",
        "charizard",
        "heatran",
        "froslass",
        "sneasler",
        "whimsicott",
        "sylveon",
        "regidrago"
      ]
    },
    {
      "pokemonId": "kangaskhan",
      "usageRank": 95,
      "moveUsage": [
        {
          "id": "fake-out",
          "percent": 96.1
        },
        {
          "id": "double-edge",
          "percent": 50.4
        },
        {
          "id": "last-resort",
          "percent": 37.9
        },
        {
          "id": "sucker-punch",
          "percent": 27.7
        },
        {
          "id": "hammer-arm",
          "percent": 21.9
        },
        {
          "id": "drain-punch",
          "percent": 17.1
        },
        {
          "id": "ice-punch",
          "percent": 15.5
        },
        {
          "id": "protect",
          "percent": 12
        },
        {
          "id": "low-kick",
          "percent": 11.2
        },
        {
          "id": "body-slam",
          "percent": 7.2
        }
      ],
      "itemUsage": [
        {
          "id": "kangaskhanite",
          "percent": 50
        },
        {
          "id": "silk-scarf",
          "percent": 26.7
        },
        {
          "id": "life-orb",
          "percent": 12.4
        },
        {
          "id": "assault-vest",
          "percent": 3.5
        },
        {
          "id": "sitrus-berry",
          "percent": 1.1
        },
        {
          "id": "chople-berry",
          "percent": 0.9
        },
        {
          "id": "iron-ball",
          "percent": 0.7
        },
        {
          "id": "eject-button",
          "percent": 0.7
        },
        {
          "id": "flame-orb",
          "percent": 0.7
        },
        {
          "id": "metronome",
          "percent": 0.3
        }
      ],
      "abilityUsage": [
        {
          "id": "scrappy",
          "percent": 93
        },
        {
          "id": "inner-focus",
          "percent": 6.9
        },
        {
          "id": "early-bird",
          "percent": 0.1
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 54.5
        },
        {
          "id": "brave",
          "percent": 39.2
        },
        {
          "id": "jolly",
          "percent": 4.3
        },
        {
          "id": "relaxed",
          "percent": 0.6
        },
        {
          "id": "impish",
          "percent": 0.3
        },
        {
          "id": "lonely",
          "percent": 0.3
        },
        {
          "id": "gentle",
          "percent": 0.3
        },
        {
          "id": "careful",
          "percent": 0.2
        },
        {
          "id": "sassy",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 19.1,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 15.3,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 0
          }
        },
        {
          "percent": 7.8,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 7.4,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 4.6,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 30,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 31,
            "attack": 32,
            "defense": 3,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 29,
            "attack": 32,
            "defense": 5,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 29,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 5,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "farigiraf",
        "rillaboom",
        "torkoal",
        "heatran",
        "primarina",
        "camerupt",
        "regidrago",
        "basculegion",
        "golisopod",
        "sylveon"
      ]
    },
    {
      "pokemonId": "malamar",
      "usageRank": 96,
      "moveUsage": [
        {
          "id": "superpower",
          "percent": 86.9
        },
        {
          "id": "topsy-turvy",
          "percent": 53.5
        },
        {
          "id": "knock-off",
          "percent": 53.4
        },
        {
          "id": "protect",
          "percent": 49
        },
        {
          "id": "skill-swap",
          "percent": 32.4
        },
        {
          "id": "trick-room",
          "percent": 29
        },
        {
          "id": "psycho-cut",
          "percent": 22.9
        },
        {
          "id": "throat-chop",
          "percent": 19.2
        },
        {
          "id": "stored-power",
          "percent": 5.2
        },
        {
          "id": "psych-up",
          "percent": 4.8
        }
      ],
      "itemUsage": [
        {
          "id": "malamarite",
          "percent": 48.6
        },
        {
          "id": "leftovers",
          "percent": 15.3
        },
        {
          "id": "sitrus-berry",
          "percent": 11.3
        },
        {
          "id": "focus-sash",
          "percent": 6.7
        },
        {
          "id": "choice-scarf",
          "percent": 4.1
        },
        {
          "id": "roseli-berry",
          "percent": 3.7
        },
        {
          "id": "assault-vest",
          "percent": 1.1
        },
        {
          "id": "tanga-berry",
          "percent": 1.1
        },
        {
          "id": "life-orb",
          "percent": 1
        },
        {
          "id": "expert-belt",
          "percent": 1
        }
      ],
      "abilityUsage": [
        {
          "id": "contrary",
          "percent": 98.5
        },
        {
          "id": "infiltrator",
          "percent": 0.9
        },
        {
          "id": "suction-cups",
          "percent": 0.6
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 19.2
        },
        {
          "id": "careful",
          "percent": 19
        },
        {
          "id": "jolly",
          "percent": 17
        },
        {
          "id": "brave",
          "percent": 12.8
        },
        {
          "id": "impish",
          "percent": 11.4
        },
        {
          "id": "sassy",
          "percent": 10.8
        },
        {
          "id": "relaxed",
          "percent": 6.4
        },
        {
          "id": "lax",
          "percent": 1
        },
        {
          "id": "bold",
          "percent": 0.6
        },
        {
          "id": "quirky",
          "percent": 0.4
        }
      ],
      "statPointsUsage": [
        {
          "percent": 12.1,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 4.8,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 4,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 32,
            "speed": 0
          }
        },
        {
          "percent": 3.8,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 3.5,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 3.3,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 2.9,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 16,
            "specialAttack": 0,
            "specialDefense": 18,
            "speed": 0
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 21,
            "attack": 10,
            "defense": 3,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 13,
            "speed": 21
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "whimsicott",
        "regigigas",
        "rillaboom",
        "heatran",
        "sinistcha",
        "sneasler",
        "incineroar",
        "regidrago",
        "farigiraf"
      ]
    },
    {
      "pokemonId": "tinkaton",
      "usageRank": 97,
      "moveUsage": [
        {
          "id": "gigaton-hammer",
          "percent": 98
        },
        {
          "id": "fake-out",
          "percent": 91.7
        },
        {
          "id": "play-rough",
          "percent": 67.8
        },
        {
          "id": "protect",
          "percent": 45.3
        },
        {
          "id": "encore",
          "percent": 26.4
        },
        {
          "id": "feint",
          "percent": 16.9
        },
        {
          "id": "knock-off",
          "percent": 11.6
        },
        {
          "id": "wood-hammer",
          "percent": 6
        },
        {
          "id": "ice-hammer",
          "percent": 5.6
        },
        {
          "id": "rock-slide",
          "percent": 5
        }
      ],
      "itemUsage": [
        {
          "id": "assault-vest",
          "percent": 20.6
        },
        {
          "id": "metal-coat",
          "percent": 11.1
        },
        {
          "id": "occa-berry",
          "percent": 9.8
        },
        {
          "id": "life-orb",
          "percent": 8.6
        },
        {
          "id": "shuca-berry",
          "percent": 7.7
        },
        {
          "id": "focus-sash",
          "percent": 7.5
        },
        {
          "id": "sitrus-berry",
          "percent": 6.5
        },
        {
          "id": "air-balloon",
          "percent": 5.4
        },
        {
          "id": "leftovers",
          "percent": 4.8
        },
        {
          "id": "eject-button",
          "percent": 2.8
        }
      ],
      "abilityUsage": [
        {
          "id": "mold-breaker",
          "percent": 73.4
        },
        {
          "id": "own-tempo",
          "percent": 24.3
        },
        {
          "id": "pickpocket",
          "percent": 2.3
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "adamant",
          "percent": 50.2
        },
        {
          "id": "jolly",
          "percent": 32.5
        },
        {
          "id": "careful",
          "percent": 6.6
        },
        {
          "id": "brave",
          "percent": 4.8
        },
        {
          "id": "impish",
          "percent": 4.5
        },
        {
          "id": "hasty",
          "percent": 0.3
        },
        {
          "id": "naughty",
          "percent": 0.3
        },
        {
          "id": "gentle",
          "percent": 0.3
        },
        {
          "id": "lonely",
          "percent": 0.2
        },
        {
          "id": "relaxed",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 14.3,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 6,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 4.7,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 2
          }
        },
        {
          "percent": 4.6,
          "points": {
            "hp": 32,
            "attack": 2,
            "defense": 3,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 29
          }
        },
        {
          "percent": 4.1,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.8,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2.7,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 2.2,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 0,
            "attack": 29,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 5,
            "speed": 32
          }
        },
        {
          "percent": 1.7,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "incineroar",
        "gengar",
        "regidrago",
        "primarina",
        "garchomp",
        "whimsicott",
        "sableye",
        "sneasler",
        "regieleki"
      ]
    },
    {
      "pokemonId": "kommo-o",
      "usageRank": 98,
      "moveUsage": [
        {
          "id": "clanging-scales",
          "percent": 90.1
        },
        {
          "id": "aura-sphere",
          "percent": 83.2
        },
        {
          "id": "protect",
          "percent": 81.3
        },
        {
          "id": "clangorous-soul",
          "percent": 56.8
        },
        {
          "id": "flamethrower",
          "percent": 28.7
        },
        {
          "id": "vacuum-wave",
          "percent": 18.2
        },
        {
          "id": "drain-punch",
          "percent": 6.9
        },
        {
          "id": "flash-cannon",
          "percent": 6.4
        },
        {
          "id": "body-press",
          "percent": 3.5
        },
        {
          "id": "draco-meteor",
          "percent": 2.6
        }
      ],
      "itemUsage": [
        {
          "id": "leftovers",
          "percent": 39.4
        },
        {
          "id": "life-orb",
          "percent": 32
        },
        {
          "id": "sitrus-berry",
          "percent": 8.8
        },
        {
          "id": "dragon-fang",
          "percent": 4.6
        },
        {
          "id": "choice-specs",
          "percent": 2.9
        },
        {
          "id": "assault-vest",
          "percent": 2.1
        },
        {
          "id": "expert-belt",
          "percent": 1.5
        },
        {
          "id": "focus-sash",
          "percent": 1.5
        },
        {
          "id": "haban-berry",
          "percent": 1.2
        },
        {
          "id": "quick-claw",
          "percent": 1.2
        }
      ],
      "abilityUsage": [
        {
          "id": "soundproof",
          "percent": 88.3
        },
        {
          "id": "bulletproof",
          "percent": 7.6
        },
        {
          "id": "overcoat",
          "percent": 4.1
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "modest",
          "percent": 64.9
        },
        {
          "id": "timid",
          "percent": 14.9
        },
        {
          "id": "quiet",
          "percent": 7.2
        },
        {
          "id": "adamant",
          "percent": 3.2
        },
        {
          "id": "bold",
          "percent": 2.8
        },
        {
          "id": "calm",
          "percent": 2.2
        },
        {
          "id": "jolly",
          "percent": 1.1
        },
        {
          "id": "impish",
          "percent": 1
        },
        {
          "id": "careful",
          "percent": 0.7
        },
        {
          "id": "mild",
          "percent": 0.5
        }
      ],
      "statPointsUsage": [
        {
          "percent": 18.4,
          "points": {
            "hp": 2,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 6.8,
          "points": {
            "hp": 1,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 3.1,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 3,
          "points": {
            "hp": 10,
            "attack": 0,
            "defense": 0,
            "specialAttack": 24,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.4,
          "points": {
            "hp": 29,
            "attack": 0,
            "defense": 0,
            "specialAttack": 32,
            "specialDefense": 5,
            "speed": 0
          }
        },
        {
          "percent": 2.4,
          "points": {
            "hp": 14,
            "attack": 0,
            "defense": 0,
            "specialAttack": 20,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 2.3,
          "points": {
            "hp": 11,
            "attack": 0,
            "defense": 1,
            "specialAttack": 20,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2,
          "points": {
            "hp": 10,
            "attack": 0,
            "defense": 1,
            "specialAttack": 22,
            "specialDefense": 1,
            "speed": 32
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 32,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 9,
            "attack": 0,
            "defense": 6,
            "specialAttack": 20,
            "specialDefense": 0,
            "speed": 31
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "incineroar",
        "primarina",
        "sneasler",
        "heatran",
        "raichu",
        "gengar",
        "armarouge",
        "kingambit"
      ]
    },
    {
      "pokemonId": "pawmot",
      "usageRank": 99,
      "moveUsage": [
        {
          "id": "double-shock",
          "percent": 92.4
        },
        {
          "id": "close-combat",
          "percent": 88.1
        },
        {
          "id": "revival-blessing",
          "percent": 68.7
        },
        {
          "id": "fake-out",
          "percent": 62.6
        },
        {
          "id": "protect",
          "percent": 28
        },
        {
          "id": "ice-punch",
          "percent": 15.3
        },
        {
          "id": "mach-punch",
          "percent": 12.2
        },
        {
          "id": "coaching",
          "percent": 5.3
        },
        {
          "id": "fire-punch",
          "percent": 3.1
        },
        {
          "id": "thunder-punch",
          "percent": 3.1
        }
      ],
      "itemUsage": [
        {
          "id": "focus-sash",
          "percent": 64.8
        },
        {
          "id": "life-orb",
          "percent": 12.7
        },
        {
          "id": "leppa-berry",
          "percent": 6.4
        },
        {
          "id": "choice-band",
          "percent": 2
        },
        {
          "id": "iron-ball",
          "percent": 2
        },
        {
          "id": "white-herb",
          "percent": 1.8
        },
        {
          "id": "assault-vest",
          "percent": 1.5
        },
        {
          "id": "quick-claw",
          "percent": 1.2
        },
        {
          "id": "air-balloon",
          "percent": 1.2
        },
        {
          "id": "rocky-helmet",
          "percent": 0.9
        }
      ],
      "abilityUsage": [
        {
          "id": "iron-fist",
          "percent": 74.9
        },
        {
          "id": "volt-absorb",
          "percent": 24
        },
        {
          "id": "natural-cure",
          "percent": 1.1
        }
      ],
      "statAlignmentUsage": [
        {
          "id": "jolly",
          "percent": 74.4
        },
        {
          "id": "adamant",
          "percent": 19.4
        },
        {
          "id": "brave",
          "percent": 2.7
        },
        {
          "id": "hasty",
          "percent": 1.7
        },
        {
          "id": "naughty",
          "percent": 0.7
        },
        {
          "id": "sassy",
          "percent": 0.5
        },
        {
          "id": "careful",
          "percent": 0.2
        },
        {
          "id": "impish",
          "percent": 0.1
        },
        {
          "id": "lonely",
          "percent": 0.1
        },
        {
          "id": "naive",
          "percent": 0.1
        }
      ],
      "statPointsUsage": [
        {
          "percent": 68.6,
          "points": {
            "hp": 2,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 8.9,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 6.4,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 32
          }
        },
        {
          "percent": 2.3,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        },
        {
          "percent": 1.9,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 1.5,
          "points": {
            "hp": 0,
            "attack": 32,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 0
          }
        },
        {
          "percent": 0.9,
          "points": {
            "hp": 9,
            "attack": 32,
            "defense": 0,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 25
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 32,
            "attack": 32,
            "defense": 1,
            "specialAttack": 0,
            "specialDefense": 1,
            "speed": 0
          }
        },
        {
          "percent": 0.8,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 32,
            "specialAttack": 0,
            "specialDefense": 2,
            "speed": 0
          }
        },
        {
          "percent": 0.6,
          "points": {
            "hp": 32,
            "attack": 0,
            "defense": 2,
            "specialAttack": 0,
            "specialDefense": 0,
            "speed": 32
          }
        }
      ],
      "teammatePokemonIds": [
        "rillaboom",
        "dondozo",
        "heatran",
        "tatsugiri",
        "incineroar",
        "froslass",
        "whimsicott",
        "talonflame",
        "farigiraf",
        "basculegion"
      ]
    }
  ]
};
