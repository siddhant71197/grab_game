/**
 * ══════════════════════════════════════════════════════════════════════════
 *  GRAB — the brand module.
 * ══════════════════════════════════════════════════════════════════════════
 *
 * TO BUILD THIS GAME FOR A DIFFERENT BRAND: copy this directory, edit the
 * values, drop replacement artwork into `public/brand/`, then
 * `BRAND=<slug> npm run build`. Nothing under `src/` changes. That is the
 * whole contract, and `npm run check:brand` is what keeps it true.
 *
 * ─── WHERE THESE VALUES CAME FROM ─────────────────────────────────────────
 *
 * This build had exactly one piece of Grab material to work from:
 * `grab_logo.jpg`, a 735×490 JPEG — a solid green field with a white "Grab"
 * wordmark centred on it. No brandbook, no CSS, no second asset, no app.
 *
 * `primary` (#00B14F) is the widely-published "Grab green" that every colour
 * aggregator and most of Grab's own marketing surfaces converge on. It is
 * documented here as BEST-EFFORT, not confirmed — unlike Swiggy's brand
 * module, which cites a specific Pantone reference from Swiggy's own
 * brandbook, nothing here is backed by anything Grab itself handed over.
 * `primaryHover` (#009E2D) is not a guess at all: it is the exact background
 * colour SAMPLED off the supplied JPEG's corner pixels, and it is close
 * enough to the published green that using it as the pressed-adjacent step
 * reads as one brand's ramp rather than as two different greens. If a real
 * brandbook value ever turns up, correct `primary` first and let the rest of
 * this file's derived values follow it down.
 *
 * ─── THE WORDMARK IS THE ONLY SYMBOL GRAB SUPPLIED ────────────────────────
 *
 * There is no separate icon, no monogram, no plated app-icon cut — just
 * letterforms on a green field. See `logo` below for what that forces, and
 * see `src/brand/types.ts`'s `BrandLogo.emblemKind` for the masthead fix this
 * situation requires (ported in from the Zepto skin, which hit the same
 * shape of brand first).
 *
 * ─── NO CONFIRMED TAGLINE ──────────────────────────────────────────────────
 *
 * Unlike Swiggy's brand platform line or Zepto's app-icon strapline, no Grab
 * slogan was available to source from. `identity.tagline` below is therefore
 * ORIGINAL COPY written for this game, not a borrowed or half-remembered
 * Grab line — see the note on that field.
 */

import type {
  BrandAd,
  BrandColors,
  BrandCopy,
  BrandIdentity,
  BrandLogo,
  BrandShape,
  BrandType,
  BrandVocabulary,
} from '../../src/brand/types';

export const identity = {
  name: 'Grab',
  shortName: 'Grab',
  slug: 'grab',
  gameTitle: 'DELIVERY CLIMB',
  fullTitle: 'Grab Delivery Climb',
  /**
   * ORIGINAL LINE, written for this game. No confirmed Grab slogan was
   * available to source from (see the file header), so this is deliberately
   * generic, brand-safe copy rather than an invented "real" tagline that
   * could be mistaken for one.
   */
  tagline: 'Everything you need, just a tap away.',
  url: 'food.grab.com',
  /**
   * NO CONFIRMED APP DEEPLINK SCHEME. Unlike Swiggy's `swiggy://` (confirmed
   * from their own app) or Zepto's confirmed universal-link setup, nothing
   * about a Grab custom scheme or `.well-known` app-link config was available
   * to verify here. Per BrandIdentity.href's own docs, an invented scheme is
   * strictly worse than no scheme at all — it fails silently on every device
   * that has never heard of it. So this build ships the plain web URL in
   * BOTH slots, confirmed as the right call for this pass: web link only,
   * no app deeplink until a real scheme or app-link config is verified.
   */
  href: 'https://food.grab.com',
  webHref: 'https://food.grab.com',
} satisfies BrandIdentity;

export const colors = {
  /**
   * BEST-EFFORT, NOT CONFIRMED. See the file header — this is the
   * widely-published "Grab green", not a value taken from a Grab brandbook.
   * It sits close to #009E2D, the colour sampled directly off the supplied
   * logo JPEG's background.
   */
  primary: '#00B14F',
  /** The exact background colour SAMPLED off grab_logo.jpg's corner pixels. */
  primaryHover: '#009E2D',
  /** One step darker again, computed the same way Swiggy's pressed step is —
   *  darkened toward black rather than guessed. */
  primaryPressed: '#007333',

  /**
   * THE HERO-BUTTON COLOUR, and it is deliberately NOT another green.
   *
   * The Zepto skin's own change-log calls this out explicitly: `btnHero`
   * paints from `secondary`, and a secondary that sits too close to `primary`
   * makes the hero button invisible on a same-hued splash/playfield. This
   * game's whole floor and masthead are about to be Grab green, so the button
   * that has to read as "press me" against that green needs a colour far
   * from it on the wheel — an amber, not a deeper or lighter green.
   */
  secondary: '#FFB800',
  secondaryDeep: '#B28100',

  /**
   * The primary's tint ramp, darkest first, five steps. CONSTRUCTED — Grab
   * publishes no ramp anyone here could verify, so this is computed by
   * mixing `primary` toward black and then toward white in even steps,
   * the same mechanical process used for Zepto's constructed lighter steps.
   * Only the lighter end is actually consumed (the stage backdrop wash), so
   * the constructed half is the half that shows.
   */
  tints: ['#00622B', '#00B14F', '#5FCB8B', '#A8E2C2', '#E8F8EE'],

  paper: '#FFFFFF',
  faint: '#EDF2F0',
  muted: '#E5E9E6',
  line: '#CDD4DB',
  dim: '#959EA7',
  subtle: '#646E76',
  strong: '#3A4752',
  /**
   * #0A1512, never #000000 — carrying a faint green tint rather than being
   * neutral, the same reasoning Swiggy's (blue-tinted) and Zepto's
   * (violet-tinted) inks use: a true neutral black set beside a saturated
   * brand green reads as a colour-management fault, not as ink. BEST-EFFORT:
   * there is no Grab-published ink to confirm this against, so it is picked
   * to be barely-there — enough to avoid the "hole punched in the screen"
   * look, not enough to read as green itself.
   */
  ink: '#0A1512',

  surfaceDark: '#123324',
  primaryWash: '#EAF8F0',

  /** No Grab blue exists to source, so this is a plain legible blue picked to
   *  stay clear of primary green, secondary amber, and negative red alike. */
  informative: '#2F80ED',
  positive: '#1FAA57',
  /** Doubles as `secondary` — the same amber does both jobs, the same way
   *  Swiggy's caution token reuses its own secondary amber. */
  caution: '#FFB800',
  negative: '#F14E4E',

  /**
   * The wordmark cut (`wordmark.png`) is pure white ink — that is what the
   * supplied JPEG's letterforms sample to once the green background is
   * removed — so the vector fallback has to match that white rather than
   * the brand token, per the field's own docs.
   */
  wordmarkTint: '#FFFFFF',

  /**
   * THE RAKHI PALETTE — DECLARED BUT INERT IN THIS BUILD.
   *
   * `BrandColors.collectible` is a required field, so it is filled in with a
   * plausible gold-and-red rakhi palette exactly as the earlier skins define
   * it. It is NOT wired to anything meaningful for Grab: the rakhi mechanic
   * is retired from this game's `src/game/` and `src/config/levels.ts`
   * entirely (`rakhis: []` on every level), because a South Asian festival
   * object has no place in a Grab-branded game. This field exists only to
   * satisfy the type contract — do not spend effort tuning it, and do not be
   * surprised if it never renders on screen.
   */
  collectible: {
    body: '#D4AF37',
    highlight: '#F4C430',
    shade: '#A67C00',
    gem: '#D42A2A',
    bead: '#FFF8E7',
    outline: '#0A1512',
  },

  /**
   * The cast. A mid-brown skin tone plausible for a Southeast Asian
   * driver-partner, a near-black hair, and a warm grey-brown fur for the
   * monkey villain chosen — unlike the first (orange-ground) skin of this
   * game — for hue separation from a GREEN playfield rather than an orange
   * one. Brown sits roughly 110° from Grab green on the wheel, which is a
   * wider gap than brown ever had from Swiggy orange, so the monkey should
   * read clearly against these girders without the darkening Zepto's fur
   * needed on its darker violet ground.
   */
  characters: {
    skin: '#B97A45',
    skinShade: '#8F5A2E',
    hair: '#1B1712',
    fur: '#8A6D53',
    furDark: '#5E4A3B',
  },

  /**
   * THE ORDER — one palette per dish the driver-partner can be asked to
   * deliver: Burger, Pizza, Cupcake, Sushi, Dim Sum, Rice Bowl, in that order
   * (matching `vocab.foods` — the gate asserts the two arrays' lengths
   * agree).
   *
   * EVERY HUE DECISION HERE IS RE-DERIVED FOR A GREEN GROUND, not copied from
   * the orange-ground original. That matters in a direction opposite to the
   * orange case: warm reds and ambers are roughly COMPLEMENTARY to Grab
   * green rather than sitting near it on the wheel, so the usual danger for a
   * warm food item — disappearing into a warm floor — mostly does not apply
   * here. The danger that DOES apply, and that the orange-ground skins never
   * had to think about, is the opposite one: any GREEN garnish (the classic
   * lettuce frill, a scallion fleck, a herb sprig) risks blending into the
   * green girders themselves. So no food item below carries a green accent —
   * every garnish here is red, cream, brown or gold instead, and `outline`
   * still carries the keyline that separates every item from the green
   * ground and from the other five items at speed.
   *
   * Red ownership: the PIZZA alone is red-BODY-dominant, the same rule the
   * first skin uses. The burger's mustard swirl and the cupcake's cherry are
   * both small red/red-adjacent ACCENTS, not bodies — precedent for that
   * distinction already exists in the original set (the sub sandwich's thin
   * tomato stripe), so a small red touch elsewhere does not contest the
   * pizza's claim to the one red silhouette.
   */
  foods: [
    // Burger — `body` is the BUN, a warm pale tan; `shade` is the CHEDDAR,
    // pushed orange rather than gold so it stays clear of the (inert, but
    // still declared) reward ramp; `accent` is a MUSTARD swirl rather than
    // the traditional lettuce frill — a bright saturated yellow-gold reads
    // unmistakably on green where a green lettuce accent would not.
    { body: '#F0C08A', shade: '#E2921F', accent: '#FFD400', outline: '#0A1512' },
    // Pizza — THE ONLY RED-BODY-DOMINANT ITEM. `body` is the SAUCE, pushed
    // brick-dark so it never approaches the cherry/mustard accents elsewhere
    // in this set; `shade` is the CRUST, a tan one shade paler than the
    // burger bun's family so the two don't merge at a glance; `accent` is
    // melted CHEESE in pale cream, never yellow — a yellow slick here would
    // read as the burger's mustard arriving on the wrong dish.
    { body: '#C23C27', shade: '#DFA75E', accent: '#FFEAC0', outline: '#0A1512' },
    // Cupcake — `body` is the FROSTING, a pink with no relation to any other
    // hue in this set; `shade` is the pale CASE/cream; `accent` is a glacé
    // CHERRY, a small red touch that does not contest the pizza's body-red
    // because it is a single dot, not a silhouette.
    { body: '#F49CC0', shade: '#FFF3E6', accent: '#E0293F', outline: '#0A1512' },
    // Sushi — `body` is the RICE, the palest and coolest tone in the set (the
    // "white" item, the same role the sandwich plays in the original menu);
    // `shade` is the NORI wrap, pushed near-black and deliberately
    // DESATURATED rather than a clean dark green — a saturated dark green
    // this close to the primary's hue family is the one thing this palette
    // must avoid, even at low lightness; `accent` is the salmon/roe topping,
    // a coral-orange kept distinct in hue from the burger's redder mustard
    // and the pizza's browner brick.
    { body: '#F5F1E6', shade: '#22302A', accent: '#F2795C', outline: '#0A1512' },
    // Dim Sum — `body` is the WRAPPER, one step warmer and more saturated
    // than the sushi rice so the two pale items separate; `shade` is the
    // pleat-fold shadow, a muted tan-brown; `accent` is a dark SOY dot rather
    // than the more obvious chilli-red, which would have landed too close to
    // the burger and cupcake's red accents — three red dots across three
    // items would stop being a distinguishing mark for any of them.
    { body: '#EED9A1', shade: '#B98F55', accent: '#4A2E1C', outline: '#0A1512' },
    // Rice Bowl — `body` is the glazed protein/veg topping, the darkest and
    // most saturated of this set's three tan/cream items so it anchors the
    // value ladder (sushi palest, dim sum mid, rice bowl deepest); `shade` is
    // the rice base underneath, pale and desaturated like the sushi rice but
    // used here as the SECONDARY area rather than the dominant one; `accent`
    // is a fried-egg yolk, warm gold rather than green herbs.
    { body: '#D99A2E', shade: '#F2ECDA', accent: '#F2B33D', outline: '#0A1512' },
  ],

  accents: [
    '#00B14F',
    '#009E2D',
    '#007C37',
    '#5FCB8B',
    '#A8E2C2',
    '#E8F8EE',
    '#FFB800',
    '#B28100',
    '#3A4752',
    '#646E76',
    '#CDD4DB',
    '#EDF2F0',
  ],

  roles: {
    /**
     * Reward gold, reward highlight, the unlock flash — carried over from the
     * inert `collectible` palette above. Like `collectible` itself, this may
     * end up entirely unused once the rakhi mechanic is retired; it is
     * declared because the field is required, not because anything here was
     * tuned against a real reward moment in this build.
     */
    reward: ['#D4AF37', '#F4C430', '#FFB800'],
    /** Barrels, fire, the wild barrel. */
    hazard: ['#3A4752', '#0A1512', '#F14E4E'],
    neutral: ['#FFFFFF', '#EDF2F0', '#646E76', '#0A1512'],
  },
} satisfies BrandColors;

export const type = {
  /**
   * Grab's real corporate face is proprietary and nothing about it could be
   * confirmed for this build, so no brand face leads this stack at all —
   * unlike Swiggy's Gilroy or Zepto's Zepto Norms, there is no "the real one
   * wins if installed" line to add here, because there is no name to put in
   * quotes with any confidence.
   *
   * POPPINS is the nominated substitute: a geometric rounded sans that reads
   * comfortably alongside Grab's own rounded wordmark letterforms, and it is
   * SELF-HOSTED from public/fonts as three subset woff2 files reused
   * byte-for-byte from the Zepto skin (see README's Typography section) —
   * OFL permits the reuse and the existing subset is already correct, so
   * there was no reason to re-source it.
   */
  stack: '"Poppins", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  /**
   * EXACTLY the three weights public/fonts ships. Do not add 600: it is not
   * there, and asking for it makes the browser synthesise a smeared faux-bold
   * that reads as a rendering bug rather than as a missing file.
   */
  weights: { body: 400, mid: 500, display: 800 },
  leading: { display: 1.1, body: 1.4 },
  shadow: '0 3px 15px 0 rgba(10, 21, 18, 0.28)',
  shadowSoft: '0 2px 8px rgba(10, 21, 18, 0.18)',
} satisfies BrandType;

export const shape = {
  /**
   * Ordinary rounded values, not a squircle language — Grab supplied no
   * plated icon for `squircle`'s exponent to match, only a flat wordmark on a
   * rectangular field. Picking a Swiggy-style continuous-curve exponent here
   * would be inventing a shape no supplied artwork has.
   */
  card: 16,
  button: 12,
  pill: 999,
  /** 2 = a plain ellipse/rounded-rect, not a true squircle — see above. */
  squircle: 2.2,
} satisfies BrandShape;

export const ad = {
  headline: 'Cravings, sorted.',
  subline: 'Order now and get moving.',
  cta: 'Order now',
} satisfies BrandAd;

export const vocab = {
  /** Grab's own public-facing term for its couriers. */
  hero: 'driver-partner',
  heroShort: 'partner',
  /** Game content, not brand content — the villain stays "the monkey" across
   *  every skin of this game regardless of brand. */
  villain: 'the monkey',
  goal: 'customer',
  /**
   * PLACEHOLDER / INERT. See the note on `colors.collectible` — the rakhi
   * mechanic is being retired from this build by a separate pass, and
   * nothing currently surfaces this string in a way a player would read.
   * 'item'/'items' is chosen specifically because it is generic enough to
   * not read as wrong if it ever DOES leak onto a screen before that pass
   * lands, rather than because it is a considered noun for anything.
   */
  collectible: 'item',
  collectiblePl: 'items',
  /** Same order as colors.foods — the gate asserts the lengths match. */
  foods: ['Burger', 'Pizza', 'Cupcake', 'Sushi', 'Dim Sum', 'Rice Bowl'],
  order: 'order',
  items: 'items',
  /**
   * The hazard art is a lidded drum rolled by the monkey, unchanged from
   * every earlier skin. "Tiffin drum" is India-specific tiffin-carrier
   * culture and does not fit a Southeast-Asian-first brand; "parcel drum"
   * names the same silhouette — a rolling lidded cylinder — without implying
   * any particular region's food culture.
   */
  hazard: 'parcel drum',
  hazardPl: 'parcel drums',
  /**
   * The powerup art is a perforated-cap shaker (the "masala shaker" in the
   * original skin). "Spice shaker" — the same neutral name Zepto's grocery
   * skin uses for the identical shape — fits here too: it names what is
   * actually drawn without tying it to one cuisine.
   */
  powerup: 'spice shaker',
  deliverVerb: 'Deliver',
  ctaShort: 'Order now',
} satisfies BrandVocabulary;

export const copy = {
  bootLine: 'Getting your order ready…',
  splashKicker: 'Tap in. Order up. Climb on.',
  winLine: 'Delivered. Order complete.',
  loseLine: 'Order cancelled. The monkey does not do refunds.',
  /**
   * A food pun rather than any festival reference — the earlier skins' rakhi
   * easter eggs do not carry over, since that mechanic and its flavour text
   * are both retired from this build.
   */
  easterEgg: 'Extra dim sum, on the house. (Not really. Keep climbing.)',
  /**
   * Written assuming ONLY food pickups exist — the rakhi mechanic is retired
   * from this build, so this description does not mention rakhis at all,
   * unlike every earlier skin's a11y string.
   */
  a11y:
    'Grab Delivery Climb. Climb the girders as a Grab driver-partner, ' +
    'collect the food items along the way, dodge the parcel drums the ' +
    'monkey rolls down, and reach the customer waiting at the top before ' +
    'the delivery clock runs out.',
  shareText: 'I delivered every order in Grab Delivery Climb. Beat my score:',
} satisfies BrandCopy;

/**
 * NO `analytics` BLOCK. There is no Grab measurement ID to put here, and
 * `BrandModule.analytics` is optional exactly so a brand without one loads no
 * third-party script at all — see src/ui/analytics.ts.
 */

export const logo = {
  /**
   * ─── ONE SOURCE FILE, TWO DERIVATIVE CUTS, NEITHER A SUB-RECTANGLE ────────
   *
   * Grab supplied exactly one file: `grab_logo.jpg`, 735×490, a solid green
   * field with a white "Grab" wordmark centred on it. No separate icon, no
   * favicon, no plated emblem, no tagline lockup. Unlike the first skin of
   * this game — where `rect` cuts an emblem and a wordmark out of one
   * authentic lockup PNG — there is no sub-rectangle here that is both
   * "the mark alone" and "on transparency", because the source has no alpha
   * channel at all. So both public/brand files below are DERIVATIVE ARTWORK,
   * built from the JPEG's own pixels rather than eyeballed:
   *
   *   logo-lockup.png   682 x 315   the JPEG's green field, losslessly
   *                                 re-encoded to PNG and cropped tight
   *                                 around the wordmark with a small margin.
   *                                 OPAQUE — the green field fills the frame.
   *   wordmark.png      503 x 194   the SAME wordmark, cut a second time onto
   *                                 TRANSPARENCY. Alpha was built from each
   *                                 pixel's colour distance to the sampled
   *                                 background (#009E2D), not a hard
   *                                 threshold — this preserves the
   *                                 antialiased edge of the letterforms
   *                                 instead of leaving a jagged cutout, the
   *                                 same coverage-based approach Swiggy's own
   *                                 lockup-to-alpha conversion documents.
   *
   * Both crops' extents were MEASURED off the JPEG's own background-distance
   * mask at several thresholds (116-119 / 618 x 146-148 / 342 stayed stable
   * across all of them), not eyeballed.
   *
   * NO `square` AND NO `emblem`. Both are optional, and this brand has no
   * plate art appropriate for either slot — only the wordmark. Per the
   * type's own docs, omitting them is correct: they degrade through the
   * declared chain (`emblem` → `square` → `mark`) to the one asset this
   * brand actually has, which is `mark`. KNOWN COMPROMISE, named rather than
   * hidden: `mark`'s aspect (682/315 ≈ 2.16) is a wide banner, not a square
   * icon, so where the masthead's `drawEmblem` call asks for a size-by-size
   * tile, the image will render shorter than that tile is tall rather than
   * filling it — a horizontal wordmark simply cannot fill a square slot
   * without either cropping the letters or padding the frame with invented
   * background beyond what was measured. `emblemKind: 'wordmark'` (below)
   * is what makes this an acceptable trade rather than a broken one: it is
   * exactly the situation that field exists to name.
   */

  /**
   * THE FULL LOCKUP. Boot overlay, splash, and every menu header — drawn
   * whole, exactly as cropped, with the game's name below it. No `rect`: the
   * file is already cropped to the artwork, so this is the file's own ratio.
   */
  mark: {
    src: './brand/logo-lockup.png',
    aspect: 682 / 315,
    // A filled green field, so a knockout of it is a flat tile — see
    // AssetRef.opaque.
    opaque: true,
  },

  /** Letterforms on transparency — the one cut a knockout suits. */
  wordmark: {
    src: './brand/wordmark.png',
    aspect: 503 / 194,
  },

  favicon: { src: './brand/favicon.svg', aspect: 1 },

  /**
   * THE EMBLEM IS THE NAME, NOT A SYMBOL — same situation Zepto's skin
   * documents, and the same fix. Without this, the gameplay masthead stacks
   * the plate above a second, knocked-out wordmark line — which for a brand
   * whose plate already IS the word "Grab" means the band reads "Grab" twice
   * in one eyeline. `'wordmark'` tells the masthead to draw the plate alone,
   * slightly larger and optically centred in the band, and skip the second
   * line entirely. See BrandLogo.emblemKind in src/brand/types.ts — that
   * field, and the src/scenes/play.ts masthead logic that reads it, were
   * PORTED INTO THIS REPO as part of this brand pass: this codebase's copy of
   * both files predates the field (it was added only in the Zepto skin), and
   * shipping Grab without it would have been the third time this exact bug
   * landed.
   */
  emblemKind: 'wordmark',

  /**
   * Drawn only before the artwork decodes. `plate-wordmark` because that is
   * what this brand IS — a word, not a symbol — so the fallback sets "Grab"
   * on a plate rather than pretending there is a glyph to stand in for.
   */
  fallback: { shape: 'plate-wordmark' },

  /**
   * FALSE. No evidence Grab's (unavailable) guidelines permit using the mark
   * as a content clip mask, and the mark here is a plain wordmark on a plain
   * rectangle — there is no distinctive silhouette worth clipping to even if
   * it were permitted. Unlike Swiggy's pin, assuming yes here would be
   * inventing a signature device the brand never offered.
   */
  maskable: false,

  /**
   * TRUE, and honestly so: the supplied JPEG already IS a one-colour
   * treatment — a flat white wordmark on a flat green field, no gradient, no
   * second ink colour. A paper knockout of the transparent `wordmark` cut is
   * simply what the source artwork already shows, so this is a real,
   * supplied treatment rather than a liberty the game is taking.
   */
  knockout: true,
} satisfies BrandLogo;

/**
 * NO OVERRIDES, which is the outcome to aim for. Every departure this skin
 * makes from a plain single-colour reskin — the amber secondary, the
 * green-avoiding food accents, the omitted square/emblem cuts — is handled in
 * this file's own primitives or in the shared derivation, not patched here.
 */
export const theme: Readonly<Record<string, string>> = {};
