# Vendored from smogon/damage-calc

This directory is a vendored copy of `calc/src/` from
https://github.com/smogon/damage-calc, pinned at commit
`1b27e837b0f31729443f79c04c6bebb47e990a8f` (2026-12-04, "Support Champions
M-D (#866)") rather than the package's own npm releases.

**Why vendored instead of an npm/git dependency**: the last npm release of
`@smogon/calc` is `0.12.0` (published 2026-09-18) and is missing mechanics
confirmed present at this commit and required by this project - verified by
testing the *installed* package directly, not just reading GitHub source:
Choice Band, Choice Specs, Toxic Boost's Champions-specific +100% buff, and
Flash Fire's Fire Boost persistence are all entirely absent from the
published package's compiled output. A git-commit dependency on the repo
(which is a monorepo; the real package lives under `calc/`) would need its
own build step at install time and an install-time GitHub dependency: this
vendored copy is fully offline/deterministic once committed, and the exact
code running is readable and diffable in this repo rather than hidden in
`node_modules`.

**License**: MIT (`LICENSE` in this directory, unmodified from upstream;
copyright 2013-2025 Honko and other contributors). These files are used
unmodified except where noted inline.

**Updating this vendor copy**: this is a deliberate, reviewable step, not an
automatic dependency bump. To update, re-fetch `calc/src/` at a newer commit
from the same repo, re-run this project's rules-engine test suite (which
includes exact-roll assertions against this engine - see
`championsEngine.test.ts`), and update the commit SHA above.

**Excluded**: the repo's own test files (`*.test.ts`, `test/`) - not needed
to run the engine, and this project supplies its own tests instead.
