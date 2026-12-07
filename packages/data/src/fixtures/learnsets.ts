import type { Learnset } from "@pokemon-champions/schemas";
import { scrapedChampionsDexSource } from "./provenanceSources.js";

// One record per seeded base form, scraped directly from Serebii's Champions
// dex "Standard Moves" table - the species' full listed learnset at retrieval
// time, not a hand-picked subset. Still possibly non-exhaustive: Serebii's
// separate "Egg Moves" sub-pages were not scraped this pass (see
// ARCHITECTURE.md backlog item for the full ~254-species run).
export const LEARNSET_FIXTURE: Learnset[] = [
  {
    formId: "heatran-base",
    moveIds: ["ancient-power", "body-press", "body-slam", "bulldoze", "burning-jealousy", "crunch", "dark-pulse", "dig", "dragon-pulse", "earth-power", "earthquake", "endure", "facade", "fire-blast", "fire-fang", "fire-spin", "flame-charge", "flamethrower", "flare-blitz", "flash-cannon", "giga-impact", "hard-press", "heat-crash", "heat-wave", "heavy-slam", "hyper-beam", "iron-defense", "iron-head", "lava-plume", "lunge", "magma-storm", "metal-sound", "overheat", "payback", "pounce", "power-gem", "protect", "rest", "rock-blast", "rock-slide", "rock-tomb", "round", "sandstorm", "scary-face", "scorching-sands", "self-destruct", "sleep-talk", "snore", "solar-beam", "stealth-rock", "steel-beam", "stomping-tantrum", "stone-edge", "substitute", "sunny-day", "taunt", "uproar", "will-o-wisp"],
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/heatran/"),
  },
  {
    formId: "garchomp-base",
    moveIds: ["aerial-ace", "bite", "body-slam", "breaking-swipe", "brick-break", "brutal-swing", "bulldoze", "crunch", "dig", "double-edge", "draco-meteor", "dragon-cheer", "dragon-claw", "dragon-pulse", "dragon-rush", "dragon-tail", "earth-power", "earthquake", "endure", "facade", "fire-blast", "fire-fang", "flamethrower", "fling", "giga-impact", "helping-hand", "hyper-beam", "iron-head", "iron-tail", "liquidation", "mud-shot", "outrage", "poison-jab", "power-gem", "protect", "rain-dance", "rest", "rock-slide", "rock-tomb", "round", "sand-tomb", "sandstorm", "scale-shot", "scary-face", "scorching-sands", "shadow-claw", "slash", "sleep-talk", "snore", "spikes", "stealth-rock", "stomping-tantrum", "stone-edge", "substitute", "sunny-day", "surf", "swords-dance", "thrash", "thunder-fang"],
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/garchomp/"),
  },
  {
    formId: "latias-base",
    moveIds: ["aerial-ace", "agility", "air-cutter", "air-slash", "alluring-voice", "aura-sphere", "baton-pass", "body-slam", "breaking-swipe", "bulldoze", "calm-mind", "charge-beam", "charm", "chilling-water", "dive", "double-edge", "draco-meteor", "dragon-cheer", "dragon-claw", "dragon-dance", "dragon-pulse", "draining-kiss", "dual-wingbeat", "earthquake", "endure", "energy-ball", "facade", "fly", "future-sight", "giga-impact", "grass-knot", "guard-split", "heal-pulse", "healing-wish", "helping-hand", "hyper-beam", "ice-beam", "icy-wind", "light-screen", "liquidation", "magic-room", "mist-ball", "mystical-fire", "outrage", "protect", "psych-up", "psychic", "psycho-cut", "psyshock", "rain-dance", "recover", "reflect", "reflect-type", "rest", "roar", "round", "safeguard", "sandstorm", "scale-shot", "shadow-ball", "shadow-claw", "sleep-talk", "snore", "solar-beam", "steel-wing", "stored-power", "substitute", "sunny-day", "surf", "tailwind", "thunder", "thunder-wave", "thunderbolt", "tri-attack", "trick", "water-pulse", "waterfall", "weather-ball", "whirlpool", "wish", "zen-headbutt"],
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/latias/"),
  },
  {
    formId: "latios-base",
    moveIds: ["aerial-ace", "agility", "air-cutter", "air-slash", "ally-switch", "aura-sphere", "baton-pass", "body-slam", "breaking-swipe", "bulldoze", "calm-mind", "charge-beam", "chilling-water", "dive", "double-edge", "draco-meteor", "dragon-cheer", "dragon-claw", "dragon-dance", "dragon-pulse", "dual-wingbeat", "earthquake", "endure", "energy-ball", "facade", "flip-turn", "fly", "future-sight", "giga-impact", "grass-knot", "heal-pulse", "helping-hand", "hyper-beam", "ice-beam", "icy-wind", "light-screen", "liquidation", "luster-purge", "memento", "mystical-fire", "outrage", "power-split", "protect", "psych-up", "psychic", "psychic-noise", "psycho-cut", "psyshock", "rain-dance", "recover", "reflect", "rest", "roar", "round", "safeguard", "sandstorm", "scale-shot", "shadow-ball", "shadow-claw", "simple-beam", "sleep-talk", "snore", "solar-beam", "steel-wing", "stored-power", "substitute", "sunny-day", "surf", "tailwind", "thunder", "thunder-wave", "thunderbolt", "tri-attack", "trick", "water-pulse", "waterfall", "weather-ball", "wish", "wonder-room", "zen-headbutt"],
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/latios/"),
  },
  {
    formId: "dondozo-base",
    moveIds: ["aqua-tail", "avalanche", "body-press", "body-slam", "bulldoze", "chilling-water", "crunch", "curse", "dive", "double-edge", "earthquake", "endure", "facade", "flail", "giga-impact", "heavy-slam", "hydro-pump", "hyper-beam", "ice-fang", "iron-tail", "liquidation", "noble-roar", "order-up", "outrage", "protect", "rain-dance", "rest", "rock-slide", "scary-face", "sleep-talk", "soak", "stomping-tantrum", "substitute", "surf", "thrash", "tickle", "water-pulse", "waterfall", "wave-crash", "zen-headbutt"],
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/dondozo/"),
  },
  {
    formId: "tatsugiri-base",
    moveIds: ["baton-pass", "chilling-water", "counter", "draco-meteor", "dragon-cheer", "dragon-dance", "dragon-pulse", "endure", "facade", "giga-impact", "helping-hand", "hydro-pump", "hyper-beam", "icy-wind", "lunge", "memento", "mirror-coat", "muddy-water", "nasty-plot", "outrage", "protect", "rain-dance", "rapid-spin", "rest", "sleep-talk", "soak", "substitute", "surf", "taunt", "triple-axel", "water-pulse", "whirlpool"],
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/tatsugiri/"),
  },
  {
    formId: "incineroar-base",
    moveIds: ["acrobatics", "aerial-ace", "assurance", "attract", "baton-pass", "bite", "blast-burn", "blaze-kick", "body-slam", "brick-break", "brutal-swing", "bulk-up", "bulldoze", "burning-jealousy", "close-combat", "cross-chop", "crunch", "dark-pulse", "darkest-lariat", "double-edge", "drain-punch", "earthquake", "endeavor", "endure", "facade", "fake-out", "fire-blast", "fire-fang", "fire-punch", "fire-spin", "flame-charge", "flamethrower", "flare-blitz", "fling", "focus-blast", "focus-punch", "giga-impact", "heat-crash", "heat-wave", "helping-hand", "hyper-beam", "iron-head", "lash-out", "leech-life", "low-kick", "low-sweep", "mega-kick", "nasty-plot", "outrage", "overheat", "parting-shot", "power-trip", "protect", "rest", "reversal", "roar", "round", "scary-face", "scorching-sands", "shadow-claw", "sleep-talk", "snarl", "snore", "stomping-tantrum", "substitute", "sunny-day", "superpower", "swagger", "swords-dance", "taunt", "temper-flare", "thief", "thrash", "throat-chop", "thunder-punch", "trailblaze", "will-o-wisp"],
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/incineroar/"),
  },
  {
    formId: "rillaboom-base",
    moveIds: ["acrobatics", "assurance", "body-press", "body-slam", "boomburst", "brick-break", "brutal-swing", "bulk-up", "bulldoze", "bullet-seed", "double-hit", "double-edge", "drain-punch", "drum-beating", "earth-power", "earthquake", "endeavor", "endure", "energy-ball", "facade", "fake-out", "fling", "focus-blast", "focus-energy", "focus-punch", "frenzy-plant", "giga-drain", "giga-impact", "grass-knot", "grassy-glide", "grassy-terrain", "growth", "hammer-arm", "high-horsepower", "hyper-beam", "hyper-voice", "knock-off", "leaf-storm", "leech-seed", "low-kick", "low-sweep", "mega-kick", "mud-shot", "noble-roar", "protect", "rest", "round", "scary-face", "screech", "seed-bomb", "sleep-talk", "snarl", "snore", "solar-beam", "solar-blade", "stomping-tantrum", "substitute", "sunny-day", "superpower", "swords-dance", "taunt", "thief", "trailblaze", "u-turn", "uproar", "wood-hammer", "worry-seed"],
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/rillaboom/"),
  },
  {
    formId: "grimmsnarl-base",
    moveIds: ["assurance", "bite", "body-press", "body-slam", "brick-break", "bulk-up", "burning-jealousy", "chilling-water", "crunch", "dark-pulse", "dazzling-gleam", "drain-punch", "draining-kiss", "endure", "facade", "fake-out", "fake-tears", "fire-punch", "flatter", "fling", "focus-blast", "focus-energy", "focus-punch", "foul-play", "giga-impact", "hammer-arm", "hyper-beam", "ice-punch", "imprison", "lash-out", "leech-life", "light-screen", "low-kick", "low-sweep", "mega-kick", "misty-terrain", "nasty-plot", "parting-shot", "play-rough", "power-swap", "power-whip", "protect", "reflect", "rest", "round", "scary-face", "shadow-claw", "sleep-talk", "snore", "spirit-break", "stomping-tantrum", "substitute", "sucker-punch", "superpower", "swagger", "taunt", "thief", "throat-chop", "thunder-punch", "torment", "trailblaze", "trick", "uproar", "wonder-room"],
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/grimmsnarl/"),
  },
  {
    formId: "indeedee-base",
    moveIds: ["after-you", "body-slam", "calm-mind", "dazzling-gleam", "drain-punch", "draining-kiss", "encore", "endure", "energy-ball", "expanding-force", "extrasensory", "facade", "fake-out", "future-sight", "gravity", "healing-wish", "helping-hand", "hyper-voice", "imprison", "last-resort", "magic-room", "mystical-fire", "play-rough", "power-split", "power-swap", "protect", "psych-up", "psychic", "psychic-noise", "psychic-terrain", "psyshock", "rest", "round", "shadow-ball", "skill-swap", "sleep-talk", "snore", "stored-power", "substitute", "terrain-pulse", "tri-attack", "trick", "trick-room", "wish", "wonder-room", "zen-headbutt", "alluring-voice", "baton-pass", "body-slam", "calm-mind", "charm", "dazzling-gleam", "drain-punch", "draining-kiss", "endure", "energy-ball", "facade", "fake-out", "follow-me", "future-sight", "guard-split", "guard-swap", "heal-pulse", "healing-wish", "helping-hand", "hyper-voice", "imprison", "light-screen", "mystical-fire", "play-rough", "protect", "psych-up", "psychic", "psychic-terrain", "psyshock", "reflect", "rest", "round", "safeguard", "shadow-ball", "sing", "skill-swap", "sleep-talk", "snore", "stored-power", "substitute", "terrain-pulse", "trick", "trick-room", "wish", "zen-headbutt"],
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/indeedee/"),
  },
  {
    formId: "gholdengo-base",
    moveIds: ["charge-beam", "confuse-ray", "dazzling-gleam", "electro-ball", "endure", "flash-cannon", "fling", "focus-blast", "focus-punch", "giga-impact", "heavy-slam", "hex", "hyper-beam", "iron-head", "light-screen", "low-kick", "low-sweep", "make-it-rain", "memento", "metal-sound", "nasty-plot", "night-shade", "poltergeist", "power-gem", "protect", "psychic", "psyshock", "recover", "reflect", "rest", "sandstorm", "shadow-ball", "shadow-punch", "sleep-talk", "steel-beam", "substitute", "surf", "thief", "thunder", "thunder-punch", "thunderbolt", "trick"],
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/gholdengo/"),
  },
  {
    formId: "dragapult-base",
    moveIds: ["acrobatics", "agility", "assurance", "baton-pass", "beat-up", "bite", "body-slam", "breaking-swipe", "confuse-ray", "curse", "disable", "dive", "double-hit", "double-team", "double-edge", "draco-meteor", "dragon-cheer", "dragon-claw", "dragon-dance", "dragon-darts", "dragon-pulse", "dragon-rush", "dragon-tail", "endure", "facade", "fire-blast", "flamethrower", "fly", "giga-impact", "helping-hand", "hex", "hydro-pump", "hyper-beam", "infestation", "last-resort", "light-screen", "lock-on", "night-shade", "outrage", "phantom-force", "pounce", "protect", "psychic-fangs", "quick-attack", "reflect", "rest", "round", "shadow-ball", "sleep-talk", "snore", "solar-beam", "steel-wing", "substitute", "sucker-punch", "sunny-day", "surf", "thief", "thunder", "thunder-wave", "thunderbolt", "tri-attack", "u-turn", "will-o-wisp"],
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/dragapult/"),
  },
  {
    formId: "torkoal-base",
    moveIds: ["amnesia", "ancient-power", "body-press", "body-slam", "bulldoze", "burning-jealousy", "clear-smog", "curse", "double-edge", "earth-power", "earthquake", "endure", "eruption", "facade", "fire-blast", "fire-spin", "fissure", "flail", "flame-charge", "flamethrower", "flare-blitz", "giga-impact", "gyro-ball", "heat-crash", "heat-wave", "heavy-slam", "helping-hand", "hyper-beam", "inferno", "iron-defense", "lava-plume", "overheat", "protect", "rapid-spin", "rest", "rock-slide", "rock-tomb", "round", "sandstorm", "scorching-sands", "self-destruct", "shell-smash", "sleep-talk", "sludge-bomb", "snore", "solar-beam", "stealth-rock", "stomping-tantrum", "stone-edge", "substitute", "sunny-day", "superpower", "temper-flare", "weather-ball", "will-o-wisp", "yawn", "zen-headbutt"],
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/torkoal/"),
  },
  {
    formId: "whimsicott-base",
    moveIds: ["attract", "beat-up", "charm", "cotton-guard", "cotton-spore", "dazzling-gleam", "encore", "endeavor", "endure", "energy-ball", "facade", "fake-tears", "fling", "giga-drain", "giga-impact", "grass-knot", "grassy-glide", "grassy-terrain", "growth", "helping-hand", "hurricane", "hyper-beam", "leech-seed", "light-screen", "memento", "misty-terrain", "moonblast", "play-rough", "poison-powder", "protect", "psychic", "rest", "round", "safeguard", "seed-bomb", "shadow-ball", "sleep-talk", "snore", "solar-beam", "stun-spore", "substitute", "sunny-day", "switcheroo", "tailwind", "taunt", "thief", "tickle", "trick-room", "u-turn", "worry-seed"],
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/whimsicott/"),
  },
  {
    formId: "volcarona-base",
    moveIds: ["acrobatics", "air-cutter", "air-slash", "amnesia", "body-slam", "bug-bite", "bug-buzz", "calm-mind", "double-edge", "dual-wingbeat", "endure", "facade", "fiery-dance", "fire-blast", "fire-spin", "flame-charge", "flamethrower", "flare-blitz", "fly", "giga-drain", "giga-impact", "heat-wave", "hurricane", "hyper-beam", "leech-life", "light-screen", "lunge", "morning-sun", "mystical-fire", "overheat", "poison-jab", "pounce", "protect", "psychic", "quiver-dance", "rage-powder", "rain-dance", "rest", "round", "safeguard", "screech", "skitter-smack", "sleep-talk", "snore", "solar-beam", "string-shot", "struggle-bug", "substitute", "sunny-day", "tailwind", "thrash", "trailblaze", "u-turn", "whirlwind", "wild-charge", "will-o-wisp", "zen-headbutt"],
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/volcarona/"),
  },
  {
    formId: "palafin-base",
    moveIds: ["acrobatics", "agility", "aqua-jet", "aqua-tail", "aura-sphere", "blizzard", "body-slam", "boomburst", "bounce", "bulk-up", "charm", "chilling-water", "close-combat", "counter", "dive", "double-hit", "drain-punch", "draining-kiss", "encore", "endeavor", "endure", "facade", "fling", "flip-turn", "focus-blast", "focus-energy", "focus-punch", "giga-impact", "grass-knot", "hard-press", "haze", "helping-hand", "hydro-pump", "hyper-beam", "hyper-voice", "ice-beam", "ice-punch", "icy-wind", "iron-head", "jet-punch", "liquidation", "outrage", "protect", "psych-up", "rain-dance", "rest", "reversal", "sleep-talk", "substitute", "surf", "taunt", "throat-chop", "tickle", "water-pulse", "waterfall", "wave-crash", "whirlpool", "zen-headbutt"],
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/palafin/"),
  },
  {
    formId: "kingambit-base",
    moveIds: ["aerial-ace", "air-slash", "assurance", "brick-break", "dark-pulse", "dig", "endure", "facade", "flash-cannon", "fling", "focus-blast", "foul-play", "giga-impact", "grass-knot", "guillotine", "hyper-beam", "iron-defense", "iron-head", "kowtow-cleave", "lash-out", "low-kick", "low-sweep", "mean-look", "metal-burst", "metal-sound", "night-slash", "poison-jab", "protect", "quick-guard", "rain-dance", "rest", "reversal", "rock-tomb", "sandstorm", "scary-face", "shadow-claw", "slash", "sleep-talk", "snarl", "spite", "stealth-rock", "steel-beam", "stone-edge", "substitute", "sucker-punch", "swords-dance", "taunt", "thief", "throat-chop", "thunder-wave", "torment", "x-scissor", "zen-headbutt"],
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/kingambit/"),
  },
  {
    formId: "annihilape-base",
    moveIds: ["acrobatics", "assurance", "beat-up", "body-slam", "brick-break", "bulk-up", "bulldoze", "close-combat", "coaching", "counter", "cross-chop", "curse", "dig", "double-edge", "drain-punch", "dynamic-punch", "earthquake", "encore", "endeavor", "endure", "facade", "fire-punch", "fling", "focus-blast", "focus-energy", "focus-punch", "giga-impact", "gunk-shot", "helping-hand", "hyper-beam", "ice-punch", "lash-out", "low-kick", "low-sweep", "night-shade", "night-slash", "outrage", "overheat", "phantom-force", "poison-jab", "protect", "psych-up", "rage-fist", "rain-dance", "rest", "reversal", "rock-slide", "rock-tomb", "scary-face", "screech", "seed-bomb", "seismic-toss", "shadow-ball", "shadow-claw", "shadow-punch", "sleep-talk", "smack-down", "spite", "stealth-rock", "stomping-tantrum", "stone-edge", "storm-throw", "substitute", "sunny-day", "swagger", "taunt", "thief", "thrash", "throat-chop", "thunder", "thunder-punch", "thunderbolt", "torment", "u-turn", "uproar", "vacuum-wave"],
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/annihilape/"),
  },
  {
    formId: "pelipper-base",
    moveIds: ["acrobatics", "aerial-ace", "agility", "air-cutter", "air-slash", "aqua-ring", "blizzard", "body-slam", "brave-bird", "chilling-water", "dual-wingbeat", "endure", "facade", "feather-dance", "fling", "fly", "giga-impact", "gunk-shot", "helping-hand", "hurricane", "hydro-pump", "hyper-beam", "ice-beam", "icy-wind", "knock-off", "liquidation", "muddy-water", "protect", "quick-attack", "rain-dance", "rest", "roost", "round", "seed-bomb", "sleep-talk", "snore", "snowscape", "soak", "spit-up", "steel-wing", "stockpile", "substitute", "surf", "swallow", "tailwind", "thief", "u-turn", "uproar", "water-pulse", "waterfall", "weather-ball", "whirlpool", "wide-guard"],
    provenance: scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/pelipper/"),
  },
];
