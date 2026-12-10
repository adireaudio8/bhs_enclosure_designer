import { describe, expect, it } from 'vitest';
import {
  DEFAULT_GLUE_TOLERANCE,
  DEFAULT_INPUTS,
  DEFAULT_MATERIAL_CONFIG,
  calculateEnclosure,
  checkTerminalPlacement,
  generateCutList,
  resolveManufacturingProfile,
  terminalOffsetRange,
  type EnclosureInputs,
} from '@adireaudio/enclosure-engine';
import {
  acceptedRange,
  builtWidthText,
  externalDimensionsText,
  inwardRange,
  positionText,
  rangeLabel,
  snapPosition,
  stepPosition,
  stepperBounds,
} from '../src/lib/design-figures';
import { SIZE_DEFAULTS, suggestBoxDimensions, suggestNetVolume } from '../src/lib/subwoofer-presets';

describe('the website writes a box the way it is built (December 10, 2026)', () => {
  it('shows the built width: the calculated width rounded up to an eighth', () => {
    expect(builtWidthText(31.4372)).toBe('31.5');
    expect(builtWidthText(31.5)).toBe('31.5');
    expect(builtWidthText(35.125)).toBe('35.125');
    expect(builtWidthText(31.876)).toBe('32.0');
  });

  it('writes the order dimensions with the built width and the typed height and depth', () => {
    expect(externalDimensionsText(31.4372, 14.125, 26.0625)).toBe('31.5" W x 14.125" H x 26.063" D');
    expect(externalDimensionsText(20, 15, 21.95)).toBe('20.0" W x 15.0" H x 21.95" D');
  });

  it('starts a new design with clean figures', () => {
    expect(suggestBoxDimensions('10"', 'Single').boxDepth).toBe(10.925);
    expect(suggestNetVolume('12"', 'Triple')).toBe(4.8);
    expect(suggestNetVolume('8"', 'Triple')).toBe(1.8);
    expect(suggestNetVolume('6.5"', 'Triple')).toBe(1.2);
    expect(suggestNetVolume('18"', 'Dual')).toBe(9);
  });
});

describe('position boxes', () => {
  const range = { min: -2.5, max: 2.4375 };

  it('labels a range with its ends rounded inward to three places', () => {
    expect(rangeLabel(range)).toBe('(-2.5 to 2.437)');
    expect(rangeLabel({ min: -2.4375, max: 3 }, '″')).toBe('(-2.437″ to 3.0″)');
    expect(inwardRange({ min: -1.0005, max: 1.0005 })).toEqual({ min: -1, max: 1 });
    expect(inwardRange({ min: 2.437, max: 2.437 })).toEqual({ min: 2.437, max: 2.437 });
    expect(inwardRange({ min: 0.0002, max: 0.0004 })).toEqual({ min: 0.0002, max: 0.0004 });
  });

  it('keeps the nearest eighth inside the range when the customer is done typing', () => {
    expect(snapPosition(1.375, range)).toBe(1.375);
    expect(snapPosition(1.3, range)).toBe(1.25);
    expect(snapPosition(-0.5, range)).toBe(-0.5);
    expect(snapPosition(-0.495, range)).toBe(-0.5);
    expect(snapPosition(5, range)).toBe(2.437);
    expect(snapPosition(-9, range)).toBe(-2.5);
    expect(snapPosition(1.3)).toBe(1.25);
  });

  it('keeps an end the label shows when it is typed; otherwise the nearest eighth, held inside the range', () => {
    // Andrew's build plan: "the figure moves to the nearest 0.125"
    expect(snapPosition(2.437, range)).toBe(2.437);
    expect(snapPosition(2.4366, range)).toBe(2.437);
    expect(snapPosition(2.42, range)).toBe(2.375);
    expect(snapPosition(2.43, range)).toBe(2.375);
    expect(snapPosition(2.4, range)).toBe(2.375);
    // the nearest eighth, 2.5, is past the end: the end
    expect(snapPosition(2.44, range)).toBe(2.437);
    expect(snapPosition(-2.437, { min: -2.4375, max: 3 })).toBe(-2.437);
    expect(snapPosition(-2.43, { min: -2.4375, max: 3 })).toBe(-2.375);
    // an end past the half-way point between two eighths: a figure nearer the eighth past it keeps the end
    const wide = { min: -1, max: 2.49 };
    expect(snapPosition(2.43, wide)).toBe(2.375);
    expect(snapPosition(2.46, wide)).toBe(2.49);
    expect(snapPosition(2.49, wide)).toBe(2.49);
    // a subwoofer's (-0.624 to 5.875)
    const sub = { min: -0.62475, max: 5.875 };
    expect(rangeLabel(sub)).toBe('(-0.624 to 5.875)');
    expect(snapPosition(-0.55, sub)).toBe(-0.5);
    expect(snapPosition(-0.6, sub)).toBe(-0.624);
    expect(snapPosition(-0.624, sub)).toBe(-0.624);
    expect(snapPosition(-0.7, sub)).toBe(-0.624);
    // a range with no eighth inside it keeps the nearer end, never the other one
    const cup = { min: -4.8675, max: -4.841474748490267 };
    expect(rangeLabel(cup, '″')).toBe('(-4.867″ to -4.842″)');
    expect(snapPosition(-4.842, cup)).toBe(-4.842);
    expect(snapPosition(-4.84, cup)).toBe(-4.842);
    expect(snapPosition(-4.85, cup)).toBe(-4.842);
    expect(snapPosition(-4.86, cup)).toBe(-4.867);
    expect(snapPosition(-5, cup)).toBe(-4.867);
    expect(snapPosition(0, cup)).toBe(-4.842);
    expect(stepPosition(-4.842, 1, cup)).toBe(-4.842);
    expect(stepPosition(-4.842, -1, cup)).toBe(-4.867);
    expect(stepPosition(-4.867, 1, cup)).toBe(-4.842);
  });

  it('moves from eighth to eighth with the arrow keys, inside the range', () => {
    expect(stepPosition(1.375, 1, range)).toBe(1.5);
    expect(stepPosition(1.375, -1, range)).toBe(1.25);
    expect(stepPosition(-0.495, 1, range)).toBe(-0.375);
    expect(stepPosition(-0.495, -1, range)).toBe(-0.5);
    // past the last eighth inside the range a key does nothing; the end 2.437 is reached by typing
    expect(stepPosition(2.375, 1, range)).toBe(2.375);
    expect(stepPosition(2.437, 1, range)).toBe(2.437);
    expect(stepPosition(2.437, -1, range)).toBe(2.375);
    expect(stepPosition(-2.5, -1, range)).toBe(-2.5);
    // a figure outside its range comes to the nearest eighth inside it
    expect(stepPosition(-3, 1, range)).toBe(-2.5);
    expect(stepPosition(-3, -1, range)).toBe(-2.5);
    expect(stepPosition(3, -1, range)).toBe(2.375);
    expect(stepPosition(0, 1)).toBe(0.125);
  });

  it('keeps the figure inside a range narrower than a thousandth: a window that fits at one spot', () => {
    // A 12 in Single, Regular Duty, Subs Back/Port Back, 14.25 in deep, with a 12 x 12 window
    const spot = { min: -0.9865000000000013, max: -0.9865000000000004 };
    // Standard Duty with a 0.75 in port: one spot too, its ends crossed by the computer's hair
    const crossed = { min: -0.7294999999999998, max: -0.7295000000000003 };
    for (const [narrow, shown] of [[spot, '-0.987'], [crossed, '-0.73']] as const) {
      const low = Math.min(narrow.min, narrow.max) - 1e-9;
      const high = Math.max(narrow.min, narrow.max) + 1e-9;
      for (const kept of [snapPosition(-0.987, narrow), snapPosition(3, narrow), snapPosition(-3, narrow),
        stepPosition(-0.987, 1, narrow), stepPosition(-0.987, -1, narrow)]) {
        expect(kept).toBeGreaterThanOrEqual(low);
        expect(kept).toBeLessThanOrEqual(high);
        expect(positionText(kept)).toBe(shown);
        expect(positionText(kept, narrow)).toBe(shown);
      }
    }
    expect(rangeLabel(spot)).toBe('(-0.987 to -0.987)');
  });

  it("puts the box's own buttons on the eighths inside the range", () => {
    expect(stepperBounds(range)).toEqual({ min: -2.5, max: 2.375 });
    expect(stepperBounds({ min: -2.4375, max: 2.4375 })).toEqual({ min: -2.375, max: 2.375 });
    // no eighth inside: the eighths just outside, and the figure keeps the nearer end
    expect(stepperBounds({ min: -4.8675, max: -4.841474748490267 })).toEqual({ min: -4.875, max: -4.75 });
    expect(stepperBounds(null)).toEqual({ min: -100, max: 100 });
  });

  it('shows a position with at most three places, a whole number with one decimal', () => {
    expect(positionText(-0.4952)).toBe('-0.495');
    expect(positionText(1.375)).toBe('1.375');
    expect(positionText(0)).toBe('0.0');
    expect(positionText(-0)).toBe('0.0');
    expect(positionText(-7, { min: -7, max: 2.729 })).toBe('-7.0');
    expect(positionText(NaN)).toBe('');
  });

  it('keeps the exact end when the end its label shows lies a hair outside the range', () => {
    // a cup on the rear wall: the computer works the end out as -5.459000000000001, the label
    // writes -5.459, and the cup check, which has no allowance, refuses -5.459 itself
    const rear = { min: -7.541, max: -5.459000000000001 };
    expect(rangeLabel(rear, '″')).toBe('(-7.541″ to -5.459″)');
    for (const kept of [snapPosition(-5.459, rear), snapPosition(-5.4, rear), snapPosition(0, rear),
      stepPosition(-5.459000000000001, 1, rear)]) {
      expect(kept).toBe(rear.max);
      expect(positionText(kept, rear)).toBe('-5.459');
    }
    expect(snapPosition(-5.5, rear)).toBe(-5.5);
    expect(stepPosition(-5.5, 1, rear)).toBe(-5.5);
    expect(stepPosition(rear.max, -1, rear)).toBe(-5.5);
    // a figure kept a hair past the end (as the label writes it) is not moved the other way
    expect(stepPosition(-5.459, 1, rear)).toBe(-5.459);
    expect(stepPosition(-5.459, -1, rear)).toBe(-5.5);
    // a subwoofer's range (-0.195 to 0.195) worked out as 0.1949999999999994 at each end
    const sub = { min: -0.1949999999999994, max: 0.1949999999999994 };
    expect(rangeLabel(sub)).toBe('(-0.195 to 0.195)');
    expect(snapPosition(0.195, sub)).toBe(sub.max);
    expect(snapPosition(0.17, sub)).toBe(0.125);
    expect(snapPosition(-9, sub)).toBe(sub.min);
    expect(positionText(sub.max, sub)).toBe('0.195');
    expect(snapPosition(0.1, sub)).toBe(0.125);
    // whatever is typed, the figure kept is inside the range itself, with no allowance
    for (const each of [rear, sub, range, { min: -2.4375, max: 3 }, { min: 1.1e-16, max: 3 }]) {
      for (let typed = -12; typed <= 12; typed += 0.0137) {
        const kept = snapPosition(typed, each);
        expect(kept, `${typed}`).toBeGreaterThanOrEqual(each.min);
        expect(kept, `${typed}`).toBeLessThanOrEqual(each.max);
      }
    }
  });

  it('never shows a figure outside the label of its own range', () => {
    // the Snap button can keep an end with more places: the box shows it as the label does
    const cup = { min: -4.8675, max: -4.841474748490267 };
    expect(rangeLabel(cup, '″')).toBe('(-4.867″ to -4.842″)');
    expect(positionText(-4.841474748490267, cup)).toBe('-4.842');
    expect(positionText(-4.8675, cup)).toBe('-4.867');
    expect(positionText(-4.85, cup)).toBe('-4.85');
    expect(positionText(2.4375, range)).toBe('2.437');
    expect(positionText(1.375, range)).toBe('1.375');
    // a figure outside the range (an older saved design) is shown as it is
    expect(positionText(-4.8, cup)).toBe('-4.8');
    expect(positionText(3, range)).toBe('3.0');
  });

  it('moves an end its check refuses by a hair a thousandth inward, and leaves the others', () => {
    const raw = { min: -4.916, max: -1.9200000000000017 };
    // the check refuses the end itself, as a top-panel cup's check refuses -4.916
    const accepts = (x: number) => x > raw.min && x <= raw.max;
    expect(acceptedRange(raw, accepts)).toEqual({ min: -4.915, max: raw.max });
    expect(acceptedRange(raw, () => true)).toEqual(raw);
    // more than five thousandths away: left as it is
    expect(acceptedRange(raw, (x) => x >= -4.9)).toEqual(raw);
    // a range narrower than a thousandth keeps its spot
    const spot = { min: -0.9865000000000013, max: -0.9865000000000004 };
    expect(acceptedRange(spot, () => false)).toEqual(spot);
  });

  it('a top-panel cup: the label shows only ends its check accepts (-4.915, not -4.916)', () => {
    // 8" Single, single port, the page's size defaults, Subs Up/Port Up, Birch Ply - Standard Duty,
    // the cup on the Top (the fourth check of release 1, December 10)
    const preset = SIZE_DEFAULTS['8"'];
    const dims = suggestBoxDimensions('8"', 'Single');
    const inputs = {
      ...DEFAULT_INPUTS, size: '8"', subwooferQuantity: 'Single', portQuantity: 'Single',
      enclosureType: 'Birch Ply - Standard Duty', enclosureConfiguration: 'Subs Up/Port Up',
      outsideDiameter: preset.outsideDiameter, subCutoutDiameter: preset.subCutoutDiameter,
      subDisplacement: preset.subDisplacement, boxDepth: dims.boxDepth, boxHeight: dims.boxHeight,
      portWidth: preset.recommendedPortWidthIn, tuningFrequency: preset.recommendedTuningHz,
      netAirSpace: suggestNetVolume('8"', 'Single'), terminalPanel: 'Top', terminalXOffset: 0,
    } as EnclosureInputs;
    const { materials, glueTolerance } = resolveManufacturingProfile(inputs, DEFAULT_MATERIAL_CONFIG, DEFAULT_GLUE_TOLERANCE);
    const calc = calculateEnclosure(inputs, materials);
    const cutList = generateCutList(inputs, calc, materials, glueTolerance);
    const raw = terminalOffsetRange(inputs, calc, cutList, 'Top');
    expect(raw).not.toBeNull();
    const accepts = (x: number) => checkTerminalPlacement(inputs, calc, cutList, 'Top', x).safe;
    // the engine's own end, refused by a computer's hair
    expect(raw!.min).toBe(-4.916);
    expect(accepts(-4.916)).toBe(false);
    const range = acceptedRange(raw!, accepts);
    expect(rangeLabel(range, '″')).toBe('(-4.915″ to -1.92″)');
    for (const typed of [-4.915, -4.9, -5, -1.92, 0, -3]) {
      expect(accepts(snapPosition(typed, range)), `${typed}`).toBe(true);
    }
    expect(snapPosition(-4.9, range)).toBe(-4.875);
    expect(snapPosition(-4.915, range)).toBe(-4.915);
    expect(stepPosition(-4.875, -1, range)).toBe(-4.875);
  });
});
