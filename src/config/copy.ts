/**
 * ══════════════════════════════════════════════════════════════════════════
 *  COPY — everything the GAME says.
 * ══════════════════════════════════════════════════════════════════════════
 *
 * THE FAILURE THIS FILE PREVENTS: a re-skin that has to re-author forty strings
 * because each of them names the brand's collectible inline. A re-skin that
 * expensive gets done badly under time pressure, or not at all.
 *
 * ─── WHAT LIVES HERE AND WHAT LIVES IN THE BRAND ───────────────────────────
 *
 * The test is whether a string would be FALSE under a different brand, or
 * merely flavourless.
 *
 *   "Collect every {collectiblePl}"        → HERE. True of any brand.
 *   "Scene hai toh Swiggy hai."            → brand.copy. False of any other.
 *
 * Strings here use {token} placeholders filled from the brand's `vocab` by
 * `t()` below. That is the mechanism that makes a re-skin cost four words
 * instead of forty sentences.
 *
 * ─── THE LEVEL NAMES ARE THE ONE DELIBERATE EXCEPTION ──────────────────────
 *
 * They are food-delivery-flavoured rather than universal — a specific voice for
 * this specific game. They live here anyway, because they are the GAME'S
 * content — ten levels of a specific game — and a brand module is not the
 * place to re-author a game's level list. A brand that wants different names
 * overrides the array; that is a bigger ask than a vocab word and it should
 * look like one.
 */

import { VOCAB } from '../brand';

/**
 * Fill {placeholders} from the brand vocabulary.
 *
 * Throws on an unknown token rather than leaving it in the string. A `{gaol}`
 * typo that renders literally is a bug a player sees and a reviewer screenshots;
 * one that throws is a bug the first person to open that screen fixes.
 */
export function t(template: string, extra?: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => {
    if (extra && key in extra) return String(extra[key]);
    if (key in VOCAB) {
      const v = VOCAB[key as keyof typeof VOCAB];
      // `vocab.foods` is a LIST, and a list has no sensible rendering in the
      // middle of a sentence. Joining it would silently produce "Collect every
      // Biryani,Dosa,Samosa" — grammatical nonsense that no type error catches
      // and that reads as a data bug to whoever sees it on screen. A template
      // that wants one dish indexes the list and passes it through `extra`.
      if (typeof v !== 'string') {
        throw new Error(
          `copy: {${key}} is a list, not a word — index it and pass it via the extra map`,
        );
      }
      return v;
    }
    throw new Error(`copy: unknown token {${key}}`);
  });
}

/**
 * `t()`, then upper-case the first letter.
 *
 * Exists because a template that OPENS with a vocabulary token — "{villain}
 * rolls them down at you" — renders as "the monkey rolls them down at you", a
 * sentence starting in lower case. The alternative fixes are both worse: giving
 * the brand a second, capitalised vocab entry doubles the re-skin's word count
 * for a typographic detail, and hard-coding "The monkey" into the template
 * makes the string false under every other brand.
 *
 * It only ever touches the FIRST character, so a token that legitimately begins
 * lower case in the middle of a string is untouched.
 */
export function tSentence(template: string, extra?: Record<string, string | number>): string {
  const s = t(template, extra);
  return s.length === 0 ? s : s[0]!.toUpperCase() + s.slice(1);
}

/**
 * `t()`, then upper-case the whole line.
 *
 * For the one string that is SET in caps as a display decision —
 * `completeTitle`. Writing the caps into the template would leave `{collectiblePl}`
 * substituting a lower-case vocabulary word into the middle of it, producing
 * "SAARE rakhis DELIVERED": a typographic mistake caused by a data join, which
 * is exactly the class of bug a token system introduces if nobody owns the
 * casing. The brand does not get a second, shouted copy of its vocabulary for
 * this.
 */
export function tUpper(template: string, extra?: Record<string, string | number>): string {
  return t(template, extra).toUpperCase();
}

export const COPY = {
  // ── Level names ─────────────────────────────────────────────────────────
  levelNames: [
    'First Delivery',
    'Barrel Traffic',
    "What's Cooking",
    'Mind The Oven',
    'Lift, Please',
    'Chill And Grill',
    'Scooter Speed',
    'Second Floor, Second Order',
    'Rush Hour',
    "Order's Up",
  ] as readonly string[],

  /** One per level, shown on the receipt. Indexed by level - 1. */
  levelPunchline: [
    'First delivery, first five-star.',
    'Dodged the barrels, not the order.',
    "Kitchen's hot. Delivery stayed cool.",
    'Straight from the oven to the doorstep.',
    "Lift was down. You weren't.",
    'The belt moved. So did you.',
    'Faster than the scooter. Every time.',
    'Second floor? Two minutes flat.',
    'On time, even in rush hour. Respect.',
    "Everything delivered. That's the whole idea.",
  ] as readonly string[],

  /** Overrides the per-level line when earned. */
  punchlinePerfect: 'Zero drops. Zero excuses.',
  /** After a rescue or a skip. NEVER scolding — a player who struggled and
   *  finished is a player who finished. */
  punchlineRescued: "Late, but it got there. That'll do.",

  // ── HUD ─────────────────────────────────────────────────────────────────
  hudTimer: 'DELIVER IN',
  hudLives: 'TRIES',
  hudScore: 'SCORE',
  //
  // UNUSED IN THIS BUILD: `rakhiTotal` is 0 on every level (see
  // StageDef.rakhis), so nothing in the HUD ever reads this string. Kept
  // because it is the label a rakhi objective would need if one returned,
  // and it costs one string.
  hudRakhi: '{collectiblePl}',

  // ── HUD, sole counter ─────────────────────────────────────────────────
  hudFood: '{order}',

  // ── The gate ────────────────────────────────────────────────────────────
  //
  // These name the DELIVERY rather than the collectible, because that is what
  // the shutter is holding up — the player is not told "one more item", they
  // are told the order is not ready. doorLocked/doorUnlocked were dead strings
  // until the shutter grew a label, and this is what they were for.
  doorLocked: 'Full {order} first, doorbell after',
  doorUnlocked: 'Ring the doorbell!',
  gateOpenToast: 'Full {order} — top floor open!',

  // ── Splash ──────────────────────────────────────────────────────────────
  play: 'PLAY',
  howToPlay: 'HOW TO PLAY',
  levels: 'LEVELS',
  highScore: 'BEST',

  // ── Rules ───────────────────────────────────────────────────────────────
  rulesTitle: 'How to play',
  rules: [
    {
      title: 'Climb to the {goal}',
      body: 'Your order is waiting at the top. Ladders are the only way up — you cannot jump between floors.',
    },
    {
      // NAMES THE ONE OBJECTIVE THERE IS, and nothing else.
      //
      // This panel used to say "Collect the {collectible} and the food", which
      // predated retiring the rakhi mechanic from this build. A tutorial that
      // promises a second objective the levels never place is a player hunting
      // a floor for something that is not there — and the tutorial is the worst
      // place in a game to be wrong. The pictogram beside this panel
      // (scenes/rules.ts) draws food items only for the same reason.
      title: 'Collect the whole {order}',
      body: 'The top floor stays shut until you have the whole order. Plan your route: sweep the floor you are already crossing.',
    },
    {
      title: 'Dodge the {hazardPl}',
      body: '{villain} rolls them down at you. Jump one for points — jump two at once for a lot more.',
    },
    {
      title: 'Grab the {powerup}',
      body: 'For a few seconds you smash anything you touch. It runs out, so spend it moving.',
    },
  ] as readonly { title: string; body: string }[],
  rulesControls: 'Left pad to move and climb. Right button to jump — or swipe up anywhere.',
  rulesStart: 'GOT IT',

  // ── Level select ────────────────────────────────────────────────────────
  levelSelectTitle: 'Pick a stop',
  levelLocked: 'Locked',
  levelBest: 'Best',

  // ── Play ────────────────────────────────────────────────────────────────
  ready: 'GO!',
  paused: 'Paused',
  resume: 'RESUME',
  restart: 'RESTART',
  quit: 'HOME',
  timeUp: 'Order late!',

  // ── Delivered ───────────────────────────────────────────────────────────
  deliveredTitle: 'DELIVERED',
  /**
   * The headline row on the receipt: everything that reached the customer.
   *
   * A literal rather than a vocab template, because it is true under every
   * brand — whatever the collectibles are, they are the items that got
   * delivered. The two rows beneath it name the specifics.
   */
  receiptItems: 'Items delivered',
  receiptRakhis: '{collectiblePl}',
  receiptFood: '{order}',
  receiptBarrels: 'Barrels jumped',
  receiptOnTime: 'On time',
  receiptClear: 'Level clear',
  receiptPerfect: 'Perfect delivery',
  receiptSweep: 'Clean sweep',
  receiptTotal: 'TOTAL',
  nextLevel: 'NEXT ORDER',

  // ── Game over ───────────────────────────────────────────────────────────
  gameOverTitle: 'Out of tries',
  retryPrompt: 'Try again?',
  continueBtn: 'CONTINUE',
  skipOffer: 'Cancel this order? Move on to the next stop.',
  skipBtn: 'SKIP THIS ONE',

  // ── Game complete ───────────────────────────────────────────────────────
  completeTitle: 'ALL {items} DELIVERED',
  completeLevels: 'Levels',
  completeRakhis: '{collectiblePl}',
  completeStreak: 'Best streak',
  completePerfect: 'Perfect deliveries',
  completeScore: 'FINAL SCORE',
  shareBtn: 'SHARE',
  playAgain: 'PLAY AGAIN',

  // ── Toasts ──────────────────────────────────────────────────────────────
  toastAirCatch: 'AIR CATCH!',
  toastEarlySweep: 'CLEAN SWEEP!',
  /**
   * The helmet absorbing a hit. Popped over the agent on the frame he would
   * otherwise have died.
   *
   * It names nothing — not the helmet, not the collectible — because the beat is
   * about the player, and "SAVED!" is true whatever the guard happened to be.
   */
  toastHelmetSave: 'SAVED!',
  toastDoubleHop: 'DOUBLE!',
  toastTripleHop: 'TRIPLE!',
} as const;
