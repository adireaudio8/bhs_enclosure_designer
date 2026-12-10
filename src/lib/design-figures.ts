import { formatBoxWidth, formatFigure, inwardRange as inwardEnds, roundToPlaces } from '@adireaudio/enclosure-engine';

/**
 * How the website writes a box's figures (Andrew, December 8 to 10, 2026): decimals with at
 * most three places, trailing zeros dropped, a whole number with one decimal (14.0). The width
 * is the built width, the calculated width rounded up to an eighth of an inch (the width the
 * Top and Bottom are cut at); the height and depth are as typed. The rules themselves live in
 * the shared engine (figures.ts), so the calculator and this page write a figure the same way.
 * Nothing here changes a saved or typed figure: it only writes them.
 */

/** The position boxes move in eighths of an inch. */
export const POSITION_STEP = 0.125;

/** A position range: the smallest and largest offset that keep the part in its safe area. */
export interface PositionRange {
  min: number;
  max: number;
}

/**
 * A range's ends rounded toward its inside to three places (2.4375 is 2.437, -2.4375 is
 * -2.437), so a figure shown is always one the box keeps. A range with no three-place figure
 * inside it keeps its own ends. The rule is the engine's (figures.ts), the one the calculator's
 * messages use.
 */
export function inwardRange(range: PositionRange): PositionRange {
  return inwardEnds(range.min, range.max);
}

/** The range a position box takes, as its label writes it: "(-2.5 to 2.437)". */
export function rangeLabel(range: PositionRange, unit = ''): string {
  const inward = inwardRange(range);
  return `(${formatFigure(inward.min)}${unit} to ${formatFigure(inward.max)}${unit})`;
}

function keepInside(value: number, range?: PositionRange | null): number {
  if (!range) return roundToPlaces(value);
  const inward = inwardRange(range);
  const kept = Math.min(inward.max, Math.max(inward.min, value));
  // At most three places, unless that would put the figure outside the range by even a hair:
  // a range narrower than a thousandth (a window that fits at one spot only, such as -0.9865), or
  // an end the computer worked out a hair past its three places (-5.459000000000001, written
  // -5.459, which a cup check with no allowance refuses). Then the range's own end or spot is
  // kept, and the box still shows it as its label does.
  const rounded = roundToPlaces(kept);
  const low = Math.min(range.min, range.max);
  const high = Math.max(range.min, range.max);
  return rounded >= low && rounded <= high ? rounded : Math.min(high, Math.max(low, kept));
}

/** The first and last eighths inside a range whose ends are written as its label writes them. */
function insideEighths(inward: PositionRange): { first: number; last: number } | null {
  const first = Math.ceil(roundToPlaces(inward.min / POSITION_STEP, 6)) * POSITION_STEP;
  const last = Math.floor(roundToPlaces(inward.max / POSITION_STEP, 6)) * POSITION_STEP;
  return first <= last ? { first, last } : null;
}

/**
 * The figure a position box keeps when the customer leaves it or presses Enter (Andrew's build
 * plan, December 10: "the figure moves to the nearest 0.125", as the page did before on every
 * key): the nearest eighth, held inside the range, so the range's end when that eighth is past it.
 * An end typed as the label writes it is kept, since a figure the label shows is one the box
 * takes. In (-2.5 to 2.437): 1.3 is 1.25, 2.42 is 2.375, 2.437 stays 2.437, 2.44 and 5 are 2.437.
 * A range with no eighth inside it, such as (-4.867 to -4.842), keeps the nearer end: -4.85 is
 * -4.842.
 */
export function snapPosition(value: number, range?: PositionRange | null): number {
  const eighth = Math.round(value / POSITION_STEP) * POSITION_STEP;
  if (!range) return keepInside(eighth, range);
  const inward = inwardRange(range);
  const typed = roundToPlaces(value);
  if (typed === roundToPlaces(inward.min)) return keepInside(inward.min, range);
  if (typed === roundToPlaces(inward.max)) return keepInside(inward.max, range);
  if (!insideEighths(inward)) {
    return keepInside(Math.abs(value - inward.min) <= Math.abs(inward.max - value) ? inward.min : inward.max, range);
  }
  return keepInside(eighth, range);
}

/**
 * The arrow keys: up (1) or down (-1) to the next eighth inside the range. -0.495 goes up to
 * -0.375 and down to -0.5; 1.375 goes to 1.5 and 1.25. Past the last eighth inside the range a key
 * does nothing, as on the page before (an end that is not an eighth is reached by typing it). A
 * figure outside its range comes to the nearest eighth inside it, and a range with no eighth
 * inside goes to the end the key points to.
 */
export function stepPosition(value: number, direction: 1 | -1, range?: PositionRange | null): number {
  const steps = roundToPlaces(value / POSITION_STEP, 6);
  const next = (direction > 0 ? Math.floor(steps) + 1 : Math.ceil(steps) - 1) * POSITION_STEP;
  if (!range) return keepInside(next, range);
  const inward = inwardRange(range);
  const eighths = insideEighths(inward);
  if (!eighths) return keepInside(direction > 0 ? inward.max : inward.min, range);
  // A figure a hair past an end (one the computer worked out so) counts as inside: a key never
  // moves it the other way.
  const inside = value >= Math.min(range.min, range.max, inward.min) - 1e-9
    && value <= Math.max(range.min, range.max, inward.max) + 1e-9;
  if (inside && (next < eighths.first || next > eighths.last)) return value;
  return keepInside(Math.min(eighths.last, Math.max(eighths.first, next)), range);
}

/**
 * The lowest and highest figures a box's own up and down buttons may reach: the first and last
 * eighths inside the range, so the buttons go from eighth to eighth as the arrow keys do. The
 * browser steps from the lowest one, so these must sit on the eighths. A range with no eighth
 * inside takes the eighths just outside it, and the figure then keeps the nearer end.
 */
export function stepperBounds(range?: PositionRange | null): PositionRange {
  if (!range) return { min: -100, max: 100 };
  const eighths = insideEighths(inwardRange(range));
  if (eighths) return { min: eighths.first, max: eighths.last };
  return {
    min: Math.floor(roundToPlaces(range.min / POSITION_STEP, 6)) * POSITION_STEP,
    max: Math.ceil(roundToPlaces(range.max / POSITION_STEP, 6)) * POSITION_STEP,
  };
}

/**
 * A range whose ends, as its label writes them, are figures the box's own check accepts (Andrew's
 * choice 5: the figure shown is always one the box accepts). An end the check refuses only by a
 * computer's hair, such as a top-panel cup's -4.916 (worked out as 0.7089999999999996 against
 * 0.709), moves inward a thousandth at a time, at most five, to the first figure the check
 * accepts (-4.915). An end the check accepts, or one five thousandths do not mend, stays.
 */
export function acceptedRange(range: PositionRange, accepts: (value: number) => boolean): PositionRange {
  const inward = inwardRange(range);
  const low = Math.min(range.min, range.max);
  const high = Math.max(range.min, range.max);
  if (inward.min > inward.max) return range;
  const mend = (end: number, step: number): number | null => {
    if (accepts(keepInside(end, range))) return null;
    for (let k = 1; k <= 5; k++) {
      const figure = roundToPlaces(end + step * k);
      if (figure < low || figure > high || figure < inward.min || figure > inward.max) return null;
      if (accepts(figure)) return figure;
    }
    return null;
  };
  const min = mend(inward.min, 0.001) ?? range.min;
  const max = mend(inward.max, -0.001) ?? range.max;
  return min <= max ? { min, max } : range;
}

/**
 * What a position box shows while the customer is not typing in it: at most three places, a
 * whole number with one decimal (-7.0, 0.0), as its label writes figures. A figure inside its
 * range is written the way the range's label writes the ends, rounded toward the inside, so it is
 * never shown outside its own label: a cup the Snap button put at -4.8415 in, in (-4.867 to
 * -4.842), shows -4.842. Only what is shown changes, never the figure kept.
 */
export function positionText(value: number, range?: PositionRange | null): string {
  if (!Number.isFinite(value)) return '';
  if (range && value >= Math.min(range.min, range.max) - 1e-9 && value <= Math.max(range.min, range.max) + 1e-9) {
    const inward = inwardRange(range);
    return formatFigure(Math.min(inward.max, Math.max(inward.min, value)));
  }
  return formatFigure(value);
}

/** The width box and the orders: the built width, 31.4372 is 31.5. */
export function builtWidthText(calculatedWidth: number): string {
  return formatBoxWidth(calculatedWidth);
}

/** An order's External dimensions: 31.5" W x 14.125" H x 26.063" D. */
export function externalDimensionsText(calculatedWidth: number, boxHeight: number, boxDepth: number): string {
  return `${builtWidthText(calculatedWidth)}" W x ${formatFigure(boxHeight)}" H x ${formatFigure(boxDepth)}" D`;
}
