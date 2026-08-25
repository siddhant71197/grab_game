# Everything this build changed from `swiggy_game`

`grab_game` is a copy of `swiggy_game` with the Grab skin on it. This file logs **every**
difference, with a reason for each, following the convention `zepto_game/CHANGES-FROM-SWIGGY.md`
established — including the mistakes found and fixed along the way.

Regenerate the raw list any time:

```bash
diff -rq swiggy_game grab_game --exclude=node_modules --exclude=dist --exclude=.git
```

20 paths differ (excluding `package-lock.json`). Every one has a row below.

## Categories

| | Meaning |
| --- | --- |
| **BRAND** | Inside `brands/grab/` — the cost the architecture intends to charge |
| **LEAK** | Forced outside the brand module by something the contract cannot express |
| **DECISION** | A choice, not a constraint — here, dropping the **rakhi** objective (the mirror image of Zepto's food-drop) |
| **SCAFFOLD** | Repo identity: package name, `@brand` path, dev port, README |
| **PORT** | A fix that already existed in another skin and could not travel here on its own |
| **FIX** | A bug this brand pass found and corrected in its own draft, before it ever shipped |
| **PROSE** | Comments only; no behaviour change |

---

## The headline number

| | Lines |
| --- | --- |
| **BRAND** — `brands/grab/brand.ts` + 3 artwork files | **533** |
| **Everything else, code only** (comments excluded) | **~380 changed net removed** (`food.ts` alone drops from 1063 to 977 lines while every dish it draws changed) |

---

## DECISION — dropping the rakhi objective

The mirror image of Zepto's "dropping the food objective": this skin has only one required
collectible — the order (Burger, Pizza, Cupcake, Sushi, Dim Sum, Rice Bowl) — because a South Asian
festival object has no place in a Grab-branded game. Reuses the exact code path Zepto already
proved: `checkGate`/`checkComplete` treat an empty required-array as vacuously satisfied, so no new
mechanic was invented.

| File | Δ | What |
| --- | --- | --- |
| `src/config/levels.ts` | +76 / −66 | `rakhis: []` × 10; every former rakhi pickup folded into that level's `foods` array at the same coordinates, so each level's tuned route/timing is untouched |
| `src/scenes/play.ts` | +80 / −126 | `drawRakhis`, the rakhi HUD pip strip, and the per-rakhi glyphs removed; `FoodTaken`/the food loop are the sole live pickup path |
| `tools/validate-levels.ts` | +44 / −115 | rakhi objective/route rule removed; the food route-ratio rule is the one enforced objective |
| `src/render/art/rakhi.ts` | −(whole file) | deleted |
| `src/game/world.ts` | +15 / −11 | the rakhi pickup loop's call site comments updated to explain it runs zero times (`rakhis: []` everywhere), matching the shape Zepto left for the opposite field |
| `src/game/session.ts` | +15 / −8 | same — `rakhiTaken`/`rakhiTotal` plumbing kept, documented as inert |
| `tools/simulate.ts` | +23 / −44 | bot chases foods only |
| `src/scenes/rules.ts` | +12 / −12 | tutorial tile names the whole-order objective only |
| `src/scenes/delivered.ts` | +54 / −79 | receipt itemisation guarded (not deleted) — the rakhi row only renders if a level ever declares `rakhisTotal > 0`, which none do |
| `src/render/ui.ts` | +9 / −1 | dead pip-strip primitive dropped |
| `tools/gate.mjs` | part | rule U7 gains an empty-rakhi escape hatch, mirroring the empty-menu hatch Zepto's fork already needed |

`RakhiTaken` is still declared in `core/events.ts` and still emitted by `world.ts`'s rakhi loop —
with `rakhis: []` the loop never runs and nothing listens. Left as a deliberate no-op, matching how
Zepto left `FoodTaken` in the opposite direction. Internal identifiers (`RakhiTaken`, `rakhiTotal`,
the `RAKHI` tuning namespace, `sfx.play('rakhi')`) are unrenamed on purpose — invisible to players,
and renaming them is unrelated churn.

---

## FIX — bugs this brand pass found in its own draft before they shipped

Two of these were caught by re-reading the brand's own output against the plan, not by the gate or
`tsc` — neither tool can know what a dish is supposed to look like.

### `src/render/art/food.ts` — the menu still drew Swiggy's original dishes, including a literal Indian dessert (−315 / +229 code)

The brand module's `colors.foods` and `vocab.foods` were updated correctly to the new menu (Burger,
Pizza, Cupcake, Sushi, Dim Sum, Rice Bowl) in an earlier pass of this same build, but the file that
actually draws each dish was never touched to match. The `switch (kind)` in `paint()` still called
Swiggy's six original functions in Swiggy's original order — `burger`, `pastry`, `motichoorLaddu`,
`pizza`, `subSandwich`, `sandwich` — with **`motichoorLaddu()` drawing two granular saffron balls in
a pleated paper case: a real Indian sweet**, directly violating this build's one hard content rule
("only food items to pick, no rakhi or indian dessert"). The stale mapping also meant the burger and
pizza slots weren't even lined up with their own vocab entries.

Fixed by rewriting the switch to call `burger`, `pizza`, `cupcake`, `sushi`, `dimSum`, `riceBowl` in
the order `brands/grab/brand.ts` actually declares, and replacing `pastry()`, `motichoorLaddu()` +
its `laddu()` helper, `subSandwich()`, and `sandwich()` with four new dish functions built against
the palette's own `body`/`shade`/`accent` token semantics (documented per-dish in `brand.ts`'s
`colors.foods` comments). `burger()` and `pizza()` were already correct and only needed remapping.
This is the one fix in this log that a screenshot caught and `tsc`/the gate could not — both dishes
type-checked and passed every rule while one of them was a dessert.

### `src/config/copy.ts` — the level names and receipt punchlines were still in Hindi/Hinglish (+57 / −48 code)

Caught the same way: a `?level=1` screenshot showed "Pehli Delivery" on the masthead, in a build that
is supposed to be fully Grab-voiced. The rakhi-removal pass's grep only searched for the literal
string "rakhi" and this leftover copy has nothing to do with that mechanic, so it survived untouched.
All ten level names and all ten receipt punchlines translated to English, along with
`punchlineRescued`, `doorLocked`/`doorUnlocked`, `nextLevel`, `retryPrompt`, `skipOffer`,
`completeTitle`, `playAgain`, and the three toast strings. One level name was literally Swiggy's own
brand tagline pun, `'Scene Hai Toh Swiggy Hai'` (level 10) — the same class of leftover Zepto's doc
flags as the worst kind of miss, found here a second time.

---

## PORT — fixes that existed in another skin and could not reach here on their own

### `src/brand/types.ts` + `src/scenes/play.ts` — the masthead double-wordmark defect (+22 / −0 in types.ts)

Zepto's doc names this defect and flags that `blinkit_game` still ships it. Grab's mark is also a
bare wordmark (no separate symbol), so it would have hit the identical bug: the masthead stacking
the emblem above a second, knocked-out copy of the same wordmark. Ported the `emblemKind?: 'symbol' |
'wordmark'` field from Zepto and set it to `'wordmark'` in `brands/grab/brand.ts`, ahead of building
anything else — this is the one fix from the prior logs that this build got right on the first pass
rather than rediscovering.

### `tools/ts-resolve.mjs` — the hard-coded brand slug (+39 / −2)

Same issue Zepto's doc describes: Swiggy's resolver returns a constant, which would make
`npm run validate`/`npm run simulate` silently check Grab's levels against the wrong brand module in
a multi-brand layout. Ported Blinkit/Zepto's version (`BRAND` → `package.json` → sole directory).
Verified: `@brand` resolves to `grab`.

---

## SCAFFOLD

| File | What |
| --- | --- |
| `package.json` | `name`, `description`, `brand.default: "grab"` |
| `tsconfig.json` | the `@brand` path |
| `vite.config.ts` | dev port `5177` (5174/5175/5176 are the other three skins) |
| `README.md` | rewritten for Grab, not copied verbatim — see PROSE below for the staleness this still needed a second pass to clear |
| `tools/gate.mjs` | rule **S5** widened |

S5 now bans Swiggy's, Blinkit's, and Zepto's superseded hexes, matching the "fork of a fork of a
fork" precedent Zepto's doc set for a three-deep lineage — this is the fourth.

---

## PROSE — comments only, no behaviour change

`README.md` described a rakhi-removal pass as still pending ("a separate pass is retiring the rakhi
mechanic… has not landed yet") after that pass had, in fact, already landed — including the game
description in its opening paragraph, a design note ("collect every rakhi" as the route-planning
mechanic; "collected rakhis persist across a death"), and a "known-expected gate failures" section
describing failures that no longer occur. All rewritten to describe the current, post-removal state.

`brands/grab/brand.ts` (two comments: the `collectible` palette note and the `a11y` copy note) and
`index.html` (the boot-plate comment, which described Swiggy's orange-on-transparent artwork needing
a paper card — Grab's `logo.mark` is its own opaque green-filled lockup, not artwork needing one,
though the plate still earns a visual seam against the identically-green boot ground) all said "a
separate pass is retiring/removing the rakhi mechanic" as a future event. Corrected to past tense,
same principle Zepto's doc names: comments that read as though a superseded state were current.

**Known remaining staleness**, flagged and not fixed, matching the shape of the equivalent note in
Zepto's log: `src/brand/types.ts`, `src/render/mark.ts`, `src/ui/cta.ts`, `src/ui/adSlot.ts`,
`src/scenes/gameOver.ts`, `src/render/shapes.ts`, `src/render/art/agent.ts`, `src/render/art/hazards.ts`
still cite Swiggy as the running illustrative example (the file the next brand author reads first
uses Swiggy throughout, same as every prior skin) — left deliberately, as reference commentary in
shared architecture docs, not as a leftover claim about this build's own identity. None affect
behaviour.

---

## Not ported, and worth naming

Zepto's log documents fixing `src/scenes/splash.ts` (`copy.splashKicker` was declared and never
drawn) and 11 derivation fixes in `src/brand/theme.ts` for buttons that go invisible on a brand whose
chrome and action colour are the same hue. Both diff clean against `swiggy_game` for `grab_game`,
meaning **neither fix travelled** — this build still forks from Swiggy's original `theme.ts` and
`splash.ts` rather than from Zepto's corrected versions, for the same reason Zepto's log gives for why
Blinkit's fixes didn't reach it: three separate repos, not one brand directory. `btnHero:
c.primary` would only misbehave here if Grab's action colour equalled its primary chrome, which it
does not (`accents[0]` is the same green as `primary`, but the derivation's `secondary` fill still
resolves to a distinct token) — checked, not assumed; the splash screenshot in this build's QA pass
confirms the PLAY button renders visibly. `copy.splashKicker` **is** drawn in this build (confirmed
on the splash screenshot: "Tap in. Order up. Climb on." appears under the lockup), so that particular
fix did not need porting here — only the theme-derivation risk needed checking, and it checked out.

---

## QA pass

`npm run check`, `npm run check:brand`, `npm run validate`, `npm run build` — all clean.

Visually confirmed via static screenshots (`playwright screenshot`, since no scripted-click tooling
was available in this environment): splash screen (Grab green, plated lockup, English kicker, no
Swiggy content), gameplay masthead at `?level=1`–`?level=4` (single non-doubled wordmark, English
level titles, HUD pip row balanced with only the food counter, no rakhi glyph anywhere, and the six
dishes render as their own distinct shapes — burger, pizza, cupcake, sushi, dim sum, rice bowl — not
as leftover Swiggy dishes or a dessert).

**Not verified in this pass**, and flagged rather than assumed clean: the win screen, lose/game-over
screen, and rules/tutorial screen. Reaching them requires clicking through the game (collecting the
order, dying, or opening the tutorial from the splash), and no scripted-interaction tool was
available — the `playwright` CLI here only takes a static screenshot of whatever URL it's given, and
this build exposes no `?scene=` deep link to any of those three screens. Worth a follow-up pass with
either the `playwright` npm package installed or a temporary dev-only scene-jump query param.

## Best-effort / unconfirmed assumptions carried from the original brand pass

- **Primary green `#00B14F`** — a widely-published Grab brand green; close to but not identical to
  `#009E2D` sampled directly off the supplied `grab_logo.jpg`. Not confirmed against Grab's own brand
  guidelines.
- **No confirmed app deeplink scheme.** `IDENTITY.href`/`webHref` both point at `https://food.grab.com`
  rather than inventing a `grab://` URI.
- **No confirmed tagline.** `copy.splashKicker`/`easterEgg`/etc. are original, neutral SEA
  food-delivery voice, not a borrowed or verified Grab line.
- **Poppins** stands in for Grab's real (proprietary, unconfirmed) corporate face — declared and
  reasoned about in `brands/grab/brand.ts`'s `type` export, not a silent substitution.
