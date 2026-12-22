---
name: verify
description: Click-test apps/mobile's web build in headless Chromium
---

# Verifying apps/mobile UI changes

## Launch

Run from `apps/mobile` as cwd (never the repo root — see root CLAUDE.md's
"expo start must be run with apps/mobile as the actual process cwd" gotcha):

```
npx expo start --web --port <port>
```

Wait for `http://localhost:<port>` to respond (poll with `curl`, ~2s interval,
first compile can take 30-60s). Standard CLAUDE.md bundle-resolution check
(fetch the HTML, pull the `entry.bundle` URL, fetch that, grep for
`UnableToResolveError` and expected symbols, compare byte size to the known
~5.6-5.7MB baseline) is still worth doing first — it catches a misrooted
server before you waste time scripting clicks against an empty shell.

## Driving it with Playwright

No `playwright` devDependency is committed to this repo, but Chromium is
already cached system-wide at `~/AppData/Local/ms-playwright` (installed by
an earlier session). Reuse it instead of a fresh `npx playwright install`:

```bash
npx playwright --version        # prints the cached CLI's version, e.g. 1.65.2
mkdir -p <scratchpad>/pw && cd <scratchpad>/pw
npm init -y && npm install playwright@<that version> --no-save
```

Installing the *same* version as the cached CLI lets the JS API
(`require("playwright")`) find the existing browser binary instead of
re-downloading it. `chromium.launch()` with no options defaults to the
headless-shell binary, which may not be the revision actually cached
(`ls ~/AppData/Local/ms-playwright` to see what's there) - if launch fails
with "Executable doesn't exist", pass `executablePath` pointing at the
cached `chromium-<rev>/chrome-win64/chrome.exe` instead:

```js
const { chromium } = require("playwright");
const browser = await chromium.launch({
  executablePath: "C:\\Users\\<you>\\AppData\\Local\\ms-playwright\\chromium-<rev>\\chrome-win64\\chrome.exe",
});
const page = await browser.newPage({ viewport: { width: 420, height: 1000 } });
await page.goto("http://localhost:<port>", { waitUntil: "networkidle" });
```

## Gotcha: `page.goto()` between steps masks provider-cache bugs

This app's providers (`TeamsProvider`, `BattleStrategyProvider`, etc.) load
their data once on mount and cache it in React state; some mutations
(e.g. `TeamsContext.importTeamWithStrategy`) write straight to storage
without updating every other context's cache. Driving a multi-step flow
with `page.goto()` between every step (as opposed to clicking in-app links/
buttons) causes a full reload each time, which remounts every provider and
re-fetches fresh data from storage - silently curing exactly this class of
bug instead of exercising it. A real missed-cache-sync bug (ARCHITECTURE.md
§86's follow-up fix: a just-imported team's strategy was invisible on the
Battle Strategy screen until an app reload) passed every `page.goto()`-based
Playwright check during that build and only showed up on a real device.

**Rule**: when verifying a flow that spans multiple screens after a
mutation (import, duplicate, delete, any cross-context write), do the
navigation by clicking the actual in-app link/button
(`page.getByText("Leads").click()`, not `page.goto(".../leads")`) for at
least one pass, so React state - not a fresh reload - is what's actually
under test. Reserve `page.goto()` for the very first navigation to the
app and for deliberately-isolated single-screen checks.

## Gotcha: stale off-screen nodes from any Modal-based component

Not just `Dropdown.tsx` - `OverflowMenu.tsx`'s `Modal` has the same
react-native-web quirk: a locator like `page.locator('[aria-label="More actions"]')`
can return far more matches than there are live triggers on screen (seen:
9 matches for 2 real cards), most with `boundingBox() === null`. Same fix
as below - filter to the match with a real, in-viewport bounding box
(`box && box.y >= 0 && box.y < viewportHeight`) and click via its center
coordinates (`page.mouse.click(x, y)`), not a bare `.click()`/`.first()`.
Treat this as a property of `Modal`-based components generally in this
app, not a one-off bug in a single component.

## Gotcha: stale off-screen Dropdown option nodes

`src/components/Dropdown.tsx`'s modal sheet does not fully unmount its
previous option list on close under react-native-web — closed instances'
option `Text` nodes stay in the DOM, pushed below the viewport (e.g.
`y: 1558` against a 1000px-tall page) rather than removed. A locator like
`page.getByText("None", { exact: true }).first()` can resolve to one of
these stale nodes instead of the live one, and a `{ force: true }` click
will then land on whatever real content happens to occupy that pixel
position further down the (effectively infinite-height) page — silently
clicking the wrong option with no error.

Fix: don't blindly take `.first()` or use `force: true` on option-list
text. Enumerate matches, filter to the one whose `boundingBox().y` falls
inside the actual viewport height, and click that one (via its bounding
box center, not a bare `.click()`, since the stale duplicates can also
intercept pointer-event checks and cause false timeouts).

## Flows worth driving

- New Team → pre-populated roster already includes a Mega-capable member
  (Heatran) — useful fixture for anything touching Mega forms/items
  without needing to build a team from scratch.
- Team member editor (`/team/[teamId]/member/[memberIndex]`): Pokémon /
  Form / Ability / Held Item / Stat Alignment / Moves all live on one
  scrollable screen — `page.locator("text=<Label>").locator("xpath=following-sibling::*[1]")`
  reads a field's current display value without needing test ids.
