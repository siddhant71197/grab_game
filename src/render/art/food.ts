/**
 * ══════════════════════════════════════════════════════════════════════════
 *  THE ORDER — Burger, Pizza, Cupcake, Sushi, Dim Sum, Rice Bowl.
 * ══════════════════════════════════════════════════════════════════════════
 *
 * This is the sole objective in this build (the rakhi mechanic is retired —
 * see CHANGES-FROM-SWIGGY.md), so there is no medallion left to avoid
 * impersonating. The six silhouettes still don't share a skeleton with each
 * other, because that discipline is what keeps six small sprites tellable
 * apart at 22 units in motion, not because of what they might be mistaken for:
 *
 *   burger    a COMPACT ROUND stack under a domed sesame crown.
 *   pizza     ONE scalene WEDGE, red-dominant, thick crust at the wide end.
 *   cupcake   a pleated CASE under a swirled frosting dome, cherry on top.
 *   sushi     a pale RICE base wrapped by a dark nori band, coral topping.
 *   dim sum   a rounded DUMPLING pouch with a pleat-fan twist on top.
 *   rice bowl a WIDE SHALLOW bowl, rice base, glazed topping and an egg yolk.
 *
 * ⚠ THE TRIANGLE TRAP still governs the pizza. An equilateral triangle,
 * point up, with a centred vertical seam reads as a ⚠ hazard-warning glyph in
 * a game that colour-codes hazards. The pizza avoids all three parts of that:
 * it is scalene, its apex points LEFT rather than up, and the pepperoni breaks
 * the interior so no centred seam can form.
 *
 * Every dish is stroked in its palette's `outline` — the girders are Grab
 * green, and food rendered without a keyline has no edge against it. This is
 * not a per-dish style choice.
 *
 * ONE BAKE PER DISH, no shine sweep or rotation — the only animation is the
 * bob, a translate at blit time, so a tower carrying six food items stays off
 * the frame budget.
 */

import { FOOD_PALETTE, foodKind, COLORS, mix, withAlpha } from '../../brand';
import { bake, blit } from '../prerender';
import { roundRect } from '../shapes';

// ─── The cell ───────────────────────────────────────────────────────────────

/** Half-extent of the dish itself, in stage units. */
const R = 13;
/** Room for the keyline and the widest dish's overhang (the rice bowl's rim). */
const PAD = 4;
const BOX_W = (R + PAD) * 2;
const BOX_H = (R + PAD) * 2;
/** Dish centre inside the cell. Every `paint` below draws around (0, 0). */
const CX = BOX_W / 2;
const CY = BOX_H / 2;

/** One keyline weight for all six, so the set reads as one set. */
const LINE = 1.5;

/**
 * The rice bowl's keyline. It has the widest pale-on-pale area of the set
 * (rice against its own ceramic rim), so it is given ~35% more edge than the
 * rest — enough to hold the shape on the green ground, short of enough to
 * make it read as a different set.
 */
const LINE_HEAVY = LINE * 1.35;

/** Seconds for one bob. */
const BOB_SEC = 1.8;

// ─── Public ─────────────────────────────────────────────────────────────────

/**
 * The bob, as a -1…+1 phase, NOT as units.
 *
 * Sim time plus a per-index offset, so a girder carrying three dishes reads
 * as three objects rather than as one object drawn three times. It returns a
 * normalised phase rather than an offset because the amplitude belongs to the
 * sim's tuning, not to the art.
 */
export function foodBob(simTime: number, index: number): number {
  return Math.sin((simTime / BOB_SEC) * Math.PI * 2 + index * 1.7);
}

/**
 * Draw dish `kind` centred at (x, y) in stage units.
 *
 * `kind` is wrapped through `foodKind`, so a level authored against a brand
 * with six dishes cannot render a blank sprite under a brand that ships three.
 */
export function drawFoodArt(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  px: number,
  kind: number,
): void {
  const k = foodKind(kind);
  const canvas = bake(`food:${k}`, BOX_W, BOX_H, BOX_W * px, BOX_H * px, (c) => paint(c, k));
  blit(ctx, canvas, x - CX, y - CY, BOX_W, BOX_H);
}

/** Cell for the HUD glyph. Square, and drawn to fill it edge to edge. */
const ICON_BOX = 24;

/**
 * ONE GLYPH FOR THE WHOLE ORDER — a takeaway bag, at ~16–20 units.
 *
 * The HUD needs a single mark meaning "the order", not six tiny dishes: at
 * HUD size a dumpling and a rice bowl are both a small pale lozenge,
 * so six glyphs would carry no more information than one and would cost the
 * player a legend to read. The bag is also the one shape here that is not food —
 * which is what makes it read as a COUNTER rather than as one more dish.
 */
export function drawFoodIconArt(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  px: number,
  size: number,
): void {
  const canvas = bake('foodIcon', ICON_BOX, ICON_BOX, size * px, size * px, paintIcon);
  blit(ctx, canvas, x - size / 2, y - size / 2, size, size);
}

// ─── Painting ───────────────────────────────────────────────────────────────

interface Palette {
  readonly body: string;
  readonly shade: string;
  readonly accent: string;
  readonly outline: string;
}

function paint(ctx: CanvasRenderingContext2D, k: number): void {
  const p = FOOD_PALETTE[k] as Palette | undefined;
  if (!p) return;

  ctx.save();
  ctx.translate(CX, CY);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = LINE;

  // EXPLICIT CASES, INCLUDING THE LAST ONE. This switch used to end in a
  // `default:` that drew the last dish, which meant a brand shipping one more
  // palette rendered silently as the last one — a wrong dish on the tower, with
  // nothing anywhere to say so. `foodKind` wraps the index into range, so the
  // default below is unreachable through the public entry point; if it is ever
  // reached, the drawing is genuinely missing and a loud failure is the honest
  // report. This is a bake-time callback, so it throws once, not per frame.
  switch (k) {
    case 0:
      burger(ctx, p);
      break;
    case 1:
      pizza(ctx, p);
      break;
    case 2:
      cupcake(ctx, p);
      break;
    case 3:
      sushi(ctx, p);
      break;
    case 4:
      dimSum(ctx, p);
      break;
    case 5:
      riceBowl(ctx, p);
      break;
    default:
      ctx.restore();
      throw new Error(`drawFoodArt: no drawing for dish kind ${k} — add one in food.ts`);
  }

  ctx.restore();
}

/** Fill then stroke, in the dish's own two tokens. Every shape goes through it. */
function inked(ctx: CanvasRenderingContext2D, fill: string, outline: string): void {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = LINE;
  ctx.stroke();
}

/**
 * BURGER — a sesame crown, a lettuce frill, a cheese slice with a corner
 * hanging off it, a dark patty, and a flat base bun.
 *
 * FOUR TOKENS, FIVE PARTS, and the sharing is deliberate. `body` is the BUN and
 * both halves of it — one colour top and bottom is what makes them read as a
 * pair enclosing a filling, rather than as two unrelated slabs. `shade` is the
 * CHEESE, and at low alpha it is also the toasting on both buns, which is true
 * to the object: a bun's shading and a cheddar slice are the same family of
 * warm amber. `accent` is the LETTUCE. The PATTY is the one part with no token,
 * and it does not need one — mixed from the cheese most of the way to ink it
 * lands on a grilled brown, which is exactly the relationship the two have on a
 * real burger and one fewer literal in the brand.
 *
 * THE ORDER OF DRAWING IS THE ORDER OF THE STACK, bottom first, so every layer
 * overlaps the one below it and the whole thing has depth from overlap alone —
 * the same trick the gulab jamun's three spheres use, and just as free.
 *
 * THE RAGGED EDGES ARE THE DISH. See the header: tidy slabs are a macaron
 * tower. The frill's dips are deliberately UNEVEN in both depth and spacing —
 * an even scallop is a doily — and the cheese hangs ONE big corner and one
 * small one rather than a repeated fringe, for the same reason.
 */
function burger(ctx: CanvasRenderingContext2D, p: Palette): void {
  // The patty, mixed rather than declared — see the note above and the palette
  // comment in brands/swiggy/brand.ts.
  const patty = mix(p.shade, p.outline, 0.58);
  /** The toasting on both buns, and the only place `shade` is not the cheese. */
  const toast = withAlpha(p.shade, 0.3);

  // ── The base bun: FLAT-BOTTOMED, and that flat is half of the silhouette's
  // argument with the éclair, whose ends and belly are one continuous curve.
  const base = (): void => {
    ctx.beginPath();
    ctx.moveTo(-10.6, 5.4);
    ctx.lineTo(10.6, 5.4);
    ctx.lineTo(10.6, 8.2);
    ctx.quadraticCurveTo(10.6, 10, 8.6, 10);
    ctx.lineTo(-8.6, 10);
    ctx.quadraticCurveTo(-10.6, 10, -10.6, 8.2);
    ctx.closePath();
  };
  base();
  inked(ctx, p.body, p.outline);
  ctx.save();
  base();
  ctx.clip();
  ctx.fillStyle = toast;
  ctx.fillRect(-11, 7.8, 22, 3);
  ctx.restore();

  // ── The patty: the darkest value in the drawing, and the only layer whose
  // BOTTOM edge is bumpy — meat sits proud of the bun it rests on. Its top runs
  // up behind the cheese, so the one straight edge it has is never on show.
  ctx.beginPath();
  ctx.moveTo(-11.4, 2.4);
  ctx.quadraticCurveTo(-12, 6, -8.8, 6);
  ctx.quadraticCurveTo(-5.8, 7, -3, 6.1);
  ctx.quadraticCurveTo(0.2, 7.2, 3, 6);
  ctx.quadraticCurveTo(6.2, 6.9, 8.8, 6);
  ctx.quadraticCurveTo(12, 6, 11.4, 2.4);
  ctx.closePath();
  inked(ctx, patty, p.outline);

  // A grill sheen, so the darkest slab is not one flat mass at speed.
  ctx.strokeStyle = withAlpha(p.shade, 0.45);
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-7.8, 4.2);
  ctx.lineTo(-1.4, 4.2);
  ctx.moveTo(2.4, 4.8);
  ctx.lineTo(7.4, 4.8);
  ctx.stroke();

  // ── The cheese: a slab with ONE big corner hanging over the patty and one
  // small one, off-centre. The corner is the mark that names this dish the way
  // the cherry names the slice — nothing else in the set has a piece of itself
  // hanging off the front.
  //
  // The slab runs up BEHIND the lettuce rather than butting against it. Two
  // ragged edges meeting is a seam that opens: at some scales the girder shows
  // through the join, and the two keylines it puts side by side thicken into a
  // black bar across the middle of the stack. Overlapping layers, cut only by
  // the layer in front, is how the whole stack is built.
  ctx.beginPath();
  ctx.moveTo(-11, -2.4);
  ctx.lineTo(11, -2.4);
  ctx.lineTo(11, 3);
  ctx.lineTo(8.2, 3);
  ctx.lineTo(6.1, 6.9);
  ctx.lineTo(4.1, 3);
  ctx.lineTo(-3.4, 3);
  ctx.lineTo(-4.9, 5.4);
  ctx.lineTo(-6.5, 3);
  ctx.lineTo(-11, 3);
  ctx.closePath();
  inked(ctx, p.shade, p.outline);

  // ── The lettuce: WIDER THAN EITHER BUN, so it breaks the stack's outline
  // sideways. A frill that stops at the bun's edge is another slab; one that
  // pokes out is a leaf. Its lower edge is uneven in BOTH depth and spacing —
  // an even scallop is a doily.
  ctx.beginPath();
  ctx.moveTo(-12.4, -3);
  ctx.lineTo(-12.4, -1.6);
  ctx.quadraticCurveTo(-11.6, 1, -9.4, 0);
  ctx.quadraticCurveTo(-7.6, 1.5, -5.4, 0.2);
  ctx.quadraticCurveTo(-2.9, 0.7, -1.6, -0.5);
  ctx.quadraticCurveTo(0.8, 1.7, 3.2, 0);
  ctx.quadraticCurveTo(5.4, 0.6, 7.2, 0.3);
  ctx.quadraticCurveTo(9.8, 1.5, 12.4, -1);
  ctx.lineTo(12.4, -3);
  ctx.closePath();
  inked(ctx, p.accent, p.outline);

  // One vein, hairline, following the frill. Anything heavier is a stripe.
  ctx.strokeStyle = withAlpha(p.outline, 0.28);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-10.6, -1.4);
  ctx.quadraticCurveTo(-4, 0.2, 2.4, -1.2);
  ctx.quadraticCurveTo(7.6, -1.9, 11, -1.7);
  ctx.stroke();

  // ── The crown: a DOME NEARLY THREE TIMES WIDER THAN IT IS TALL, sitting on a
  // straight cut. Not a ball — the laddu and the gulab jamun own that lane, and
  // a spherical bun would put a third warm round object into it.
  const crown = (): void => {
    ctx.beginPath();
    ctx.moveTo(-11.4, -1.9);
    ctx.bezierCurveTo(-11.9, -7.7, -7.2, -10.4, 0, -10.4);
    ctx.bezierCurveTo(7.2, -10.4, 11.9, -7.7, 11.4, -1.9);
    ctx.closePath();
  };
  crown();
  inked(ctx, p.body, p.outline);

  // Toasting under the crown's brow, so the dome is a solid rather than a decal.
  ctx.save();
  crown();
  ctx.clip();
  ctx.fillStyle = toast;
  ctx.fillRect(-12, -3.8, 24, 3);
  ctx.fillStyle = withAlpha(p.outline, 0.1);
  ctx.fillRect(6.2, -11, 6, 10);
  ctx.restore();

  // THE SESAME. Five seeds, scattered and each at its own angle — five, because
  // three reads as a face and a dozen reads as the laddu's boondi, which is the
  // one texture in this file that is spoken for. They are ELLIPSES, not dots,
  // for the same reason.
  ctx.lineWidth = 0.6;
  ctx.strokeStyle = withAlpha(p.outline, 0.45);
  ctx.fillStyle = mix(p.body, p.shade, 0.5);
  for (const [sx, sy, rot] of [
    [-6.4, -5.2, -0.5],
    [-2.6, -7.4, 0.12],
    [1.8, -6.4, -0.22],
    [5.9, -4.6, 0.42],
    [-0.6, -4.2, 0.06],
  ] as const) {
    ctx.beginPath();
    ctx.ellipse(sx, sy, 1.5, 0.85, rot, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

/**
 * CUPCAKE — a pleated case under a swirled frosting dome, with a cherry.
 *
 * `body` is the FROSTING (pink), `shade` the pale CASE, `accent` the CHERRY —
 * a single dot, not a silhouette, so it does not contest the pizza's claim on
 * the one red body.
 *
 * The frosting is a SWIRL, not a smooth dome — three overlapping lobes that
 * narrow going up, so the top has texture before the outline resolves and it
 * does not collapse into the same round-topped-dessert read as the pastry
 * slice this replaced. The case is pleated the same way the original laddu
 * case was — that pattern reads correctly as a cupcake liner once there is a
 * frosted dome above it rather than a loose ball.
 */
function cupcake(ctx: CanvasRenderingContext2D, p: Palette): void {
  // The pleated case, a shallow zigzag-walled cup.
  const CASE_TOP = 1.6;
  ctx.beginPath();
  ctx.moveTo(-8.4, CASE_TOP);
  const PLEATS = 5;
  for (let i = 0; i < PLEATS; i++) {
    ctx.lineTo(-8.4 + (16.8 * (i + 0.5)) / PLEATS, CASE_TOP - 1.6);
    ctx.lineTo(-8.4 + (16.8 * (i + 1)) / PLEATS, CASE_TOP);
  }
  ctx.lineTo(6.4, 9.6);
  ctx.lineTo(-6.4, 9.6);
  ctx.closePath();
  inked(ctx, p.shade, p.outline);

  // Pleat creases down to the base.
  ctx.strokeStyle = withAlpha(p.outline, 0.28);
  ctx.lineWidth = 0.7;
  for (const [xt, xb] of [
    [-4.7, -3.6],
    [-1.4, -1.2],
    [1.9, 1.4],
    [5.2, 4.2],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(xt, CASE_TOP - 0.4);
    ctx.lineTo(xb, 9.2);
    ctx.stroke();
  }

  // The frosting swirl: three lobes, largest at the base, narrowing upward,
  // each offset so the stack leans rather than stacking dead centre.
  const lobe = (cx2: number, cy2: number, r: number): void => {
    ctx.beginPath();
    ctx.arc(cx2, cy2, r, 0, Math.PI * 2);
    inked(ctx, p.body, p.outline);
  };
  lobe(0.6, -1.4, 7.4);
  lobe(-1.8, -6.8, 5.6);
  lobe(1.4, -11.2, 3.6);

  // A hairline spiral hint on the base lobe only — enough to read as piped
  // frosting without adding a second texture pass on the smaller lobes.
  ctx.strokeStyle = withAlpha(p.outline, 0.22);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.arc(0.6, -1.4, 4.6, -0.6, Math.PI * 1.1);
  ctx.stroke();

  // The cherry, off-centre on the peak — never dead centre on a round top.
  ctx.beginPath();
  ctx.arc(3.2, -13.8, 2.3, 0, Math.PI * 2);
  inked(ctx, p.accent, p.outline);
}

/**
 * SUSHI — a pale rice base, a dark nori band, a coral topping draped over it.
 *
 * `body` is the RICE, `shade` the NORI wrap, `accent` the salmon/roe topping.
 * WIDE AND LOW (roughly 2.2:1) is the shape decision: nothing else in the set
 * is both pale-bodied and this flat, so proportion alone separates it from
 * the cupcake and the dim sum, its two other pale-ish neighbours.
 */
function sushi(ctx: CanvasRenderingContext2D, p: Palette): void {
  const base = (): void => {
    ctx.beginPath();
    roundRect(ctx, -11.6, -1.4, 23.2, 9.4, 3.4);
  };
  base();
  inked(ctx, p.body, p.outline);

  // The nori band, wrapping vertically around one end rather than crossing
  // the middle — a band at the edge is a wrapped roll, one through the centre
  // reads as two dishes cut in half.
  ctx.save();
  base();
  ctx.clip();
  ctx.fillStyle = p.shade;
  ctx.fillRect(5.6, -2, 6.4, 11);
  ctx.restore();

  // The topping, draped over the top two-thirds, its lower edge irregular so
  // it reads as laid over the rice rather than printed on it.
  ctx.beginPath();
  ctx.moveTo(-10.4, -1.2);
  ctx.quadraticCurveTo(-8, -6.8, -2.4, -6.4);
  ctx.quadraticCurveTo(2.6, -7.4, 6.8, -5.2);
  ctx.quadraticCurveTo(9.4, -3.6, 9.8, -0.6);
  ctx.quadraticCurveTo(3.4, 2.2, -3.6, 1.4);
  ctx.quadraticCurveTo(-8, 1.8, -10.4, -1.2);
  ctx.closePath();
  inked(ctx, p.accent, p.outline);

  // Two hairline creases in the topping, so it reads as a laid fillet rather
  // than a flat sticker.
  ctx.strokeStyle = withAlpha(p.outline, 0.25);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-6.4, -4.4);
  ctx.quadraticCurveTo(-3, -3, 0.6, -3.6);
  ctx.moveTo(-1.4, -1.2);
  ctx.quadraticCurveTo(2.2, -0.6, 5.6, -1.6);
  ctx.stroke();
}

/**
 * DIM SUM — a rounded dumpling pouch with a pleat-fan twist on top.
 *
 * `body` is the WRAPPER, `shade` the pleat-fold shadow, `accent` a dark soy
 * dot at the base. ROUND WITH A TOP KNOT is the shape that separates it from
 * everything else here: the burger is a stack, the cupcake tapers to a point
 * from a wide base, the dumpling is closest to a single dome, and the fan of
 * pleats converging at one point on TOP of that dome is what stops it reading
 * as a plain bun.
 */
function dimSum(ctx: CanvasRenderingContext2D, p: Palette): void {
  const pouch = (): void => {
    ctx.beginPath();
    ctx.moveTo(-9.6, 7.6);
    ctx.quadraticCurveTo(-10.4, -2.2, -3.6, -5.4);
    ctx.quadraticCurveTo(0.4, -7.2, 4.4, -5.2);
    ctx.quadraticCurveTo(10.4, -2, 9.6, 7.6);
    ctx.quadraticCurveTo(0, 10.4, -9.6, 7.6);
    ctx.closePath();
  };
  pouch();
  inked(ctx, p.body, p.outline);

  // The pleat fan, converging on a twist just off the crown's peak — a fan
  // rather than a symmetric star, so it does not read as a wheel.
  ctx.strokeStyle = withAlpha(p.shade, 0.7);
  ctx.lineWidth = 1.1;
  const knot: [number, number] = [1.4, -6.2];
  for (const [ex, ey] of [
    [-6.6, -1.4],
    [-3, -4.6],
    [1.2, -5.8],
    [5.4, -4],
    [8, -0.4],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(...knot);
    ctx.quadraticCurveTo((knot[0] + ex) / 2, (knot[1] + ey) / 2 - 1.4, ex, ey);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(knot[0], knot[1], 1.6, 0, Math.PI * 2);
  inked(ctx, p.shade, p.outline);

  // A base shadow, so the pouch's underside reads as resting rather than
  // floating — the same job the burger's toasting band does for its bun.
  ctx.save();
  pouch();
  ctx.clip();
  ctx.fillStyle = withAlpha(p.shade, 0.3);
  ctx.beginPath();
  ctx.ellipse(0, 8.4, 11, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // The soy dot, low and off-centre — a drop of dipping sauce, not a filling
  // peeking through a seam.
  ctx.beginPath();
  ctx.arc(-4.6, 6.6, 1.4, 0, Math.PI * 2);
  inked(ctx, p.accent, p.outline);
}

/**
 * RICE BOWL — a wide shallow bowl, rice base, glazed topping and an egg yolk.
 *
 * `body` is the glazed protein/veg topping, `shade` the rice underneath,
 * `accent` the egg yolk. WIDE AND FLAT-TOPPED (the widest silhouette in the
 * set, close to 2.4:1) is the read: an open bowl seen from above is an
 * ellipse, and nothing else here is drawn as a simple open ellipse rather
 * than a closed solid.
 */
function riceBowl(ctx: CanvasRenderingContext2D, p: Palette): void {
  // The bowl's outer wall, a shallow arc below the rim.
  const wall = mix(p.shade, p.outline, 0.2);
  ctx.beginPath();
  ctx.ellipse(0, 3.2, 12.2, 6.4, 0, 0, Math.PI, false);
  ctx.lineTo(-12.2, 3.2);
  ctx.closePath();
  inked(ctx, wall, p.outline);

  // The rim, a thin ellipse ring sitting on top of the wall.
  ctx.beginPath();
  ctx.ellipse(0, 1.2, 12.2, 5.2, 0, 0, Math.PI * 2);
  inked(ctx, p.shade, p.outline);
  ctx.lineWidth = LINE_HEAVY;
  ctx.stroke();
  ctx.lineWidth = LINE;

  // The rice, a slightly smaller ellipse inset from the rim — the one plain
  // fill in the set, deliberately, so the toppings above it have somewhere
  // calm to sit.
  ctx.beginPath();
  ctx.ellipse(0, 1.2, 10, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = withAlpha(p.shade, 0.55);
  ctx.fill();

  // The glazed topping, three irregular pieces scattered off-centre.
  for (const [tx, ty, rx, ry, rot] of [
    [-5.2, 0.4, 3, 1.7, -0.3],
    [1.8, -0.8, 2.6, 1.5, 0.3],
    [5.6, 1.2, 2.2, 1.3, -0.15],
  ] as const) {
    ctx.beginPath();
    ctx.ellipse(tx, ty, rx, ry, rot, 0, Math.PI * 2);
    inked(ctx, p.body, p.outline);
  }

  // The egg yolk, a single dome standing clear of the other toppings.
  ctx.beginPath();
  ctx.arc(-1, 0.2, 2.4, 0, Math.PI * 2);
  inked(ctx, p.accent, p.outline);
}

/**
 * PIZZA — ONE scalene wedge, red-dominant, with a thick crust arc at the wide
 * end and pepperoni breaking the middle of it.
 *
 * THE APEX POINTS LEFT, AND THAT IS THE WHOLE POINT. See the trap in the
 * header: the triangle this file was burned by was equilateral, point UP, with
 * a centred vertical seam — the ⚠ glyph in food colours. Every one of those
 * three properties is refused here. The two straight edges are of visibly
 * different length, the wide end is fattened by a crust arc so the shape is
 * lopsided, and four salami discs sit off the centre line so no vertical seam
 * can form. Turned upside down it is still a wedge of pizza and still not a
 * road sign.
 *
 * IT IS THE ONLY RED-DOMINANT ITEM IN THE SET, and that is its main separator
 * from the other three bread-and-filling items. `body` is therefore the SAUCE
 * rather than the dough: the biggest area in the drawing is red, so at 22 units
 * this is a red object standing among tan ones and the read is done before the
 * outline resolves. The sauce is a BRICK red, pushed browner and darker than
 * the rakhi's gem, because a bright crimson disc-sized patch on a girder is the
 * one thing the collectible owns.
 *
 * FOUR TOKENS, FIVE PARTS. `shade` is the CRUST and it does double duty as the
 * dough lip along the lower cut edge — those are the same material, so sharing
 * is honest rather than a compromise. `accent` is the melted cheese, a pale
 * cream and never a yellow. The PEPPERONI has no token: it is the sauce mixed
 * most of the way to ink, which is exactly the relationship the two have on a
 * real slice and one fewer literal in the brand.
 */
function pizza(ctx: CanvasRenderingContext2D, p: Palette): void {
  /** Salami: the sauce taken most of the way to ink — see the note above. */
  const pepperoni = mix(p.body, p.outline, 0.36);

  // The wedge: apex low and LEFT, wide end right, crust arc bulging out of it.
  const wedge = (): void => {
    ctx.beginPath();
    ctx.moveTo(-12.2, 2.6);
    ctx.lineTo(3.2, -10.4);
    ctx.quadraticCurveTo(11.8, -4.6, 10.2, 7.4);
    ctx.closePath();
  };
  wedge();
  inked(ctx, p.body, p.outline);

  // THE DOUGH LIP, along the LOWER cut edge only. One side, not both: a rim on
  // every edge is a bordered triangle, which is the sign this drawing is
  // avoiding, and a slice cut from a pizza only has crust at one end anyway.
  // Stroked inside a clip so it takes the wedge's own corners.
  ctx.save();
  wedge();
  ctx.clip();
  ctx.strokeStyle = p.shade;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-12.8, 2.5);
  ctx.lineTo(10.6, 7.6);
  ctx.stroke();
  ctx.restore();

  // THE CRUST, a thick arc across the wide end — the mark that names this the
  // way the cherry names the pastry slice, and the reason the shape is fat at
  // one end and pointed at the other rather than evenly tapered.
  ctx.beginPath();
  ctx.moveTo(3.2, -10.4);
  ctx.quadraticCurveTo(11.8, -4.6, 10.2, 7.4);
  ctx.lineTo(7.2, 5.4);
  ctx.quadraticCurveTo(8.4, -3.8, 1.8, -7.6);
  ctx.closePath();
  inked(ctx, p.shade, p.outline);

  // Melted cheese: three irregular pools, none of them centred. Ellipses at
  // their own angles, because three tidy circles would rhyme with the salami.
  ctx.fillStyle = p.accent;
  for (const [cx2, cy2, rx, ry, rot] of [
    [-6.9, -0.2, 2.5, 1.5, -0.3],
    [-1.8, -5.2, 2.1, 1.2, 0.42],
    [1.4, 3.4, 1.8, 1.1, -0.5],
  ] as const) {
    ctx.beginPath();
    ctx.ellipse(cx2, cy2, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();
  }

  // THE PEPPERONI. Four, scattered off the centre line and of two sizes — four
  // rather than three, because three evenly placed dots on a triangle is a
  // face, and off-centre because a single disc centred on a coloured field is a
  // gem in a setting and this file's one job is never to draw that.
  ctx.lineWidth = 0.7;
  for (const [dx, dy, r] of [
    [-6.6, 1.4, 1.5],
    [-1.2, -1.6, 1.9],
    [2.6, 1.9, 1.7],
    [0.6, -5.6, 1.4],
  ] as const) {
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.fillStyle = pepperoni;
    ctx.fill();
    ctx.strokeStyle = withAlpha(p.outline, 0.5);
    ctx.stroke();
  }

  // The keyline last, back onto the wedge itself: the crust and the lip both
  // cross it, and an edge that is drawn over is an edge that is gone.
  wedge();
  ctx.strokeStyle = p.outline;
  ctx.lineWidth = LINE;
  ctx.stroke();
}

/**
 * SUB SANDWICH — a long split roll with a three-colour filling.
 *
 * NOT NAMED FOR ANYBODY'S CHAIN, and drawn as the generic object: a long roll
 * with a lid. The shape is public, the branding is not, and a competitor's
 * livery inside a Swiggy game would imply a partnership that does not exist.
 *
 * 2.5:1, AND THE RATIO IS THE ARGUMENT WITH THE BURGER. Those two are the
 * closest pair in the set — both are baked dough closed around a filling — and
 * proportion is the one channel that still separates them when the sprite is
 * blurred, bobbing, and sixteen pixels wide. So this is drawn to the full width
 * of the cell and held under ten units tall, even though a fatter roll would
 * look better in isolation. It is never allowed to become square.
 *
 * THE FILLING IS A ROW, NOT A STACK. The burger's layers read vertically and
 * you count them; this one's read horizontally, as a stripe of three colours
 * running the length of the roll — green, red and a pink meat line. That
 * difference in DIRECTION is the second half of the separation, and it is why
 * the lettuce is drawn as a long ragged ribbon rather than as one leaf.
 *
 * FOUR TOKENS, FIVE PARTS, and here is the sharing. `body` is the roll, both
 * halves; the baked colour on the OUTSIDE of both halves is an ink wash over it
 * rather than a token, which is what makes the crumb read pale and the crust
 * read deep from one colour. `shade` is the TOMATO. `accent` is the LETTUCE,
 * deliberately a deeper green than the burger's. The MEAT has no token: it is
 * the tomato mixed back toward the roll, which lands on a warm salmon — the
 * honest colour of sliced ham next to bread, and the closest this palette can
 * get to a rose without spending a fifth slot on it.
 */
function subSandwich(ctx: CanvasRenderingContext2D, p: Palette): void {
  /** Sliced meat: the tomato mixed back toward the roll — see the note above. */
  const meat = mix(p.shade, p.body, 0.55);
  /** The bake on the OUTSIDE of both halves. Ink, not a token. */
  const toast = withAlpha(p.outline, 0.15);

  // ── The bottom half: a long shallow trough, flat enough to sit on a girder.
  const bottom = (): void => {
    ctx.beginPath();
    roundRect(ctx, -12.4, 1.4, 24.8, 3.8, 1.9);
  };
  bottom();
  inked(ctx, p.body, p.outline);
  ctx.save();
  bottom();
  ctx.clip();
  ctx.fillStyle = toast;
  ctx.fillRect(-13, 3.4, 26, 2.4);
  ctx.restore();

  // ── The meat, laid in first and running the full length: a wavy band along
  // the BOTTOM of the gap, so the filling has a floor under the vegetables.
  ctx.beginPath();
  ctx.moveTo(-11.9, -0.4);
  ctx.lineTo(11.9, -0.4);
  ctx.quadraticCurveTo(9.4, 2.4, 6.6, 1.2);
  ctx.quadraticCurveTo(3.4, 2.6, 0.4, 1.3);
  ctx.quadraticCurveTo(-2.8, 2.5, -5.8, 1.2);
  ctx.quadraticCurveTo(-8.8, 2.4, -11.9, 1.1);
  ctx.closePath();
  inked(ctx, meat, p.outline);

  // ── THE VEGETABLES ALTERNATE ALONG THE LENGTH, and that is the whole reason
  // this filling is drawn the way it is. Three stacked bands would rhyme with
  // the burger, which is a stack you read vertically; a ROW of green clumps
  // with red discs sitting in the gaps between them is read left to right, and
  // that difference in direction is half of what separates the two items.
  //
  // The lettuce first: a ribbon with four lobes, pushed WIDER THAN THE ROLL at
  // both ends so green breaks the silhouette sideways.
  ctx.beginPath();
  ctx.moveTo(-13.2, -1.6);
  ctx.quadraticCurveTo(-11.6, -3.9, -9.2, -1.8);
  ctx.quadraticCurveTo(-6.6, -4.2, -3.6, -1.7);
  ctx.quadraticCurveTo(-0.6, -4.1, 2.4, -1.6);
  ctx.quadraticCurveTo(5.4, -4.2, 8.4, -1.8);
  ctx.quadraticCurveTo(10.8, -3.8, 12.9, -1.5);
  ctx.lineTo(12.9, 0.6);
  ctx.quadraticCurveTo(6.4, 1.6, 0, 0.7);
  ctx.quadraticCurveTo(-6.4, 1.5, -13.2, 0.4);
  ctx.closePath();
  inked(ctx, p.accent, p.outline);

  // The tomato: three whole slices standing IN the gaps between the lettuce
  // lobes, unevenly spaced. Red and green side by side along the length is the
  // mark that says "a row of ingredients" before any of them is resolvable.
  for (const [tx, ty] of [
    [-7.2, -0.7],
    [0.2, -0.9],
    [7.4, -0.6],
  ] as const) {
    ctx.beginPath();
    ctx.arc(tx, ty, 2.1, 0, Math.PI * 2);
    inked(ctx, p.shade, p.outline);
  }

  // ── The lid: a low arch, asymmetric at the two ends, sitting on a straight
  // cut. Straight underneath is what makes it a HALF of a roll rather than a
  // whole one — the split is the mark that names this item.
  const lid = (): void => {
    ctx.beginPath();
    ctx.moveTo(-12.4, -2.4);
    ctx.bezierCurveTo(-13.1, -5.6, -8.4, -6.8, 0, -6.6);
    ctx.bezierCurveTo(8.0, -6.4, 13.1, -5.4, 12.4, -2.4);
    ctx.closePath();
  };
  lid();
  inked(ctx, p.body, p.outline);
  ctx.save();
  lid();
  ctx.clip();
  ctx.fillStyle = toast;
  ctx.fillRect(-13, -7.2, 26, 3.4);
  ctx.restore();

  // Three bakery slashes across the lid, at a slant and unevenly spaced. This
  // is the detail that says "roll" rather than "plank" at speed.
  ctx.strokeStyle = withAlpha(p.outline, 0.32);
  ctx.lineWidth = 0.8;
  for (const sx of [-7.2, -0.6, 6.4]) {
    ctx.beginPath();
    ctx.moveTo(sx - 1.1, -3.4);
    ctx.lineTo(sx + 1.3, -5.7);
    ctx.stroke();
  }
}

/**
 * SANDWICH — two triangular halves standing side by side, pale, with the
 * diagonal cut on show.
 *
 * PALE BEFORE IT IS ANYTHING ELSE. This is the only bread in the set drawn with
 * NO CRUST COLOUR: white sliced bread, barely tinted, against three warm tans
 * and an orange girder. At the size this is actually seen, that value gap does
 * more than the outline does — you can blur this to a smudge and it is still
 * the light smudge.
 *
 * TWO, WHERE THE PIZZA IS ONE. Both items are triangular and that is a real
 * collision, so it is settled by COUNT before either outline resolves: one big
 * wedge with a fat curved end, or two small peaks with a valley between them.
 * The two halves are deliberately UNEQUAL — different heights, different
 * widths, apexes off their own base centres — because two matched triangles
 * side by side is a chevron, and matched anything is a symbol rather than a
 * lunch.
 *
 * FOUR TOKENS, FOUR PARTS, and one of them is doing something unusual. `body`
 * is the bread of the FRONT half. `shade` is a COOL grey-blue: it tints the
 * BACK half so the two separate without an outline between them having to do
 * all the work, and being cold is the point — a warm shadow would put the tan
 * straight back into an item whose whole argument is that it has none. `accent`
 * is the filling, and it is a SINGLE green where the sub's filling is three
 * colours, so the two cut-open items do not rhyme even in their insides.
 */
function sandwich(ctx: CanvasRenderingContext2D, p: Palette): void {
  /** The back half, cooled a little so the pair separates at any size. */
  const backBread = mix(p.body, p.shade, 0.34);

  /**
   * One half: a squat triangle with a THICK RAGGED FILLING BAND that runs right
   * THROUGH its cut edges and out the other side.
   *
   * THE BAND CROSSING THE SILHOUETTE IS THE CORRECTION THIS DISH NEEDED, and it
   * took four looks to find it. Upright, blunted, tilted, squat — through all of
   * those the pair still read as HILLS, because a pale peak with a green line
   * across it is a horizon, and a horizon is the first thing the eye reaches for
   * when the shape is eight pixels wide. Clipping the filling INSIDE the bread
   * was the mistake: a stripe that stops at the outline is a stripe painted on a
   * shape, and a landscape is exactly that. Letting the lettuce break out
   * through both cut edges interrupts the OUTLINE at the filling, which no hill
   * has and every sandwich does. It is the same move the burger's frill makes.
   *
   * The edges are also gently CONVEX and the apex is blunt — bread is soft, and
   * a perfectly straight edge with a sharp point is geology.
   */
  const half = (
    ax: number,
    ay: number,
    lx: number,
    rx: number,
    by: number,
    tilt: number,
    fill: string,
    fy: number,
  ): void => {
    ctx.save();
    ctx.translate((lx + rx) / 2, by);
    ctx.rotate(tilt);
    ctx.translate(-(lx + rx) / 2, -by);

    /** A point `t` of the way from the apex down one of the cut edges. */
    const edge = (ex: number, t: number): [number, number] => [
      ax + (ex - ax) * t,
      ay + (by - ay) * t,
    ];
    const [blx, bly] = edge(lx, 0.24);
    const [brx, bry] = edge(rx, 0.24);
    const tri = (): void => {
      ctx.beginPath();
      ctx.moveTo(lx, by);
      ctx.quadraticCurveTo((lx + blx) / 2 - 0.7, (by + bly) / 2, blx, bly);
      ctx.quadraticCurveTo(ax, ay, brx, bry);
      ctx.quadraticCurveTo((rx + brx) / 2 + 0.7, (by + bry) / 2, rx, by);
      ctx.closePath();
    };
    tri();
    inked(ctx, fill, p.outline);

    // THE FILLING. Its ends are found ON the cut edges and then pushed nearly
    // two units PAST them, so the green leaves the bread rather than stopping at
    // it. Top edge straight — that is the underside of the top slice, and it
    // has to look cut; bottom edge ragged, because a leaf does not.
    const t = (fy + 1.4 - ay) / (by - ay);
    const l = edge(lx, t)[0] - 1.9;
    const r = edge(rx, t)[0] + 1.9;
    const w = r - l;
    const at = (f: number, dy: number): [number, number] => [l + w * f, fy + dy];
    ctx.beginPath();
    ctx.moveTo(l, fy + 1.2);
    ctx.quadraticCurveTo(...at(0.12, -0.9), ...at(0.32, -0.3));
    ctx.quadraticCurveTo(...at(0.5, 0.2), ...at(0.7, -0.4));
    ctx.quadraticCurveTo(...at(0.88, -0.9), r, fy + 1.2);
    ctx.quadraticCurveTo(...at(0.82, 3.6), ...at(0.62, 2.8));
    ctx.quadraticCurveTo(...at(0.45, 3.9), ...at(0.3, 2.8));
    ctx.quadraticCurveTo(...at(0.14, 3.7), l, fy + 1.2);
    ctx.closePath();
    // A LIGHTER edge than the bread's, deliberately. At full keyline weight a
    // two-unit band is mostly its own outline — the green disappears inside the
    // ink and the half reads as a striped pyramid. Internal marks in this file
    // are hairlines for exactly this reason; only the silhouette gets the
    // full-weight keyline, because only the silhouette is fighting the girder.
    ctx.fillStyle = p.accent;
    ctx.fill();
    ctx.strokeStyle = withAlpha(p.outline, 0.55);
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // The bread's keyline last, so the two slices still have an edge where the
    // filling has not taken it — and so the band reads as sitting BETWEEN them.
    tri();
    ctx.strokeStyle = p.outline;
    ctx.lineWidth = LINE;
    ctx.stroke();
    ctx.restore();
  };

  // THE TWO HALVES ARE UNEQUAL, TIPPED SLIGHTLY THE OPPOSITE WAY FROM EACH
  // OTHER, AND THEY OVERLAP. Two matched triangles side by side is a chevron,
  // and matched anything is a symbol rather than a lunch; the overlap is what
  // gives the pair depth from nothing but draw order, as the burger's stack
  // does. Both are WIDER THAN THEY ARE TALL, which a mountain is not.
  half(-7.8, -3.4, -12.6, -1.8, 6.6, 0.12, backBread, 0.7);
  half(5.4, -5.8, -1.6, 12.2, 7.8, -0.16, p.body, 1.4);
}

/**
 * THE HUD BAG. Neutral tokens, not a dish's palette: this is furniture in the
 * HUD card, and it has to sit with the tracker pips and the timer rather than
 * with the food on the tower.
 */
function paintIcon(ctx: CanvasRenderingContext2D): void {
  ctx.save();
  ctx.translate(ICON_BOX / 2, ICON_BOX / 2);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // The handle, above the bag's mouth.
  ctx.strokeStyle = COLORS.hudValue;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, -6.4, 3.6, Math.PI, Math.PI * 2);
  ctx.stroke();

  // The body: a slight taper outward at the base, which is what tells a paper
  // bag from a box at 16 units.
  ctx.beginPath();
  ctx.moveTo(-7, -6);
  ctx.lineTo(7, -6);
  ctx.lineTo(8.4, 9.5);
  ctx.lineTo(-8.4, 9.5);
  ctx.closePath();
  ctx.fillStyle = COLORS.hudValue;
  ctx.fill();

  // The fold across the top, knocked out of the body so the bag has a cuff.
  ctx.fillStyle = withAlpha(COLORS.hudCard, 0.9);
  ctx.fillRect(-7.4, -4, 14.8, 1.8);

  ctx.restore();
}
