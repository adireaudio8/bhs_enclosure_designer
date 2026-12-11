import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  calculateEnclosure,
  DEFAULT_INPUTS,
  formatFigure,
  roundUpToEighth,
  type EnclosureInputs,
} from '@adireaudio/enclosure-engine';
import { sanitizeCustomerEnclosureInputs } from '../src/lib/customer-enclosure-boundary';
import { TOP_LOGO_NONE } from '../src/lib/top-logo-request';

// Andrew, 2026-12-10 (box sizes, release 1): the order states the width as built (rounded up to an
// eighth of an inch), the height and the depth as typed, and every figure with at most three
// places; a whole tuning keeps one decimal (32.0 Hz).

// Shopify, the app proxy and the engine revision are stood in: this test sends nothing anywhere.
const shopify = vi.hoisted(() => ({ calls: [] as Array<{ query: string; variables: unknown }> }));

vi.mock('@/lib/app-proxy', () => ({
  getAppProxyContext: () => ({
    shop: 'example.myshopify.com',
    loggedInCustomerId: null,
    pathPrefix: '/apps/enclosure-designer',
    verified: true,
  }),
}));
vi.mock('@/lib/enclosure-engine-provenance', () => ({
  getEnclosureEngineRevision: () => '0'.repeat(40),
}));
vi.mock('@/lib/never-logo-brands', () => ({
  readNeverLogoBrandKeys: async () => new Set<string>(),
}));
vi.mock('@/lib/shopify-admin', () => ({
  shopifyAdminGraphQL: async (query: string, variables: unknown) => {
    shopify.calls.push({ query, variables });
    return {
      draftOrderCreate: {
        draftOrder: { id: 'gid://shopify/DraftOrder/1', name: '#D1', invoiceUrl: 'https://example.test/invoice' },
        userErrors: [],
      },
    };
  },
}));

const { POST } = await import('../src/app/apps/enclosure-designer/api/checkout/route');

interface Attribute { key: string; value: string }
interface DraftInput {
  note: string;
  customAttributes: Attribute[];
  lineItems: Array<{ customAttributes: Attribute[]; weight: { value: number } }>;
  metafields: Array<{ key: string; value: string }>;
}

// A single 12 that fits, with a depth typed to the sixteenth.
const typed: EnclosureInputs = {
  ...DEFAULT_INPUTS,
  boxDepth: 18.0625,
  boxHeight: 16.125,
  portWidth: 1.75,
  tuningFrequency: 32.5,
  netAirSpace: 2,
  subDisplacement: 0.15,
  subCutoutDiameter: 11.19,
  outsideDiameter: 12.81,
  size: '12"',
};
const calculated = calculateEnclosure(sanitizeCustomerEnclosureInputs(typed));
const twoPlaces = (value: number) => Math.round(value * 100) / 100;

// The page sends these specs beside the inputs. The private snapshot keeps them for compatibility.
const pageSpecs = {
  size: '12"',
  quantity: 'Single',
  configuration: 'Subs Back/Port Back',
  duty: 'SD',
  boxWidth: twoPlaces(calculated.boxWidth),
  boxHeight: 16.13,
  boxDepth: 18.06,
  internalVolume: 2,
  tuningFreq: 33,
  portArea: Math.round(calculated.portArea * 10) / 10,
  flushMount: false,
  plexiWindow: 'None',
  topLogoSelection: TOP_LOGO_NONE,
  customLogoRequest: '',
};

async function checkout(inputs: EnclosureInputs, designSpecs = pageSpecs) {
  const res = await POST(new Request('https://designer.example.test/apps/enclosure-designer/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ inputs, designSpecs }),
  }));
  expect(res.status, await res.clone().text()).toBe(200);
  const call = shopify.calls.at(-1);
  return (call?.variables as { input: DraftInput }).input;
}

const attribute = (list: Attribute[], key: string) => list.find((item) => item.key === key)?.value;

describe('the website order writes the box the way it is built', () => {
  beforeEach(() => {
    shopify.calls.length = 0;
    vi.stubGlobal('fetch', vi.fn(async () => new Response(
      JSON.stringify({ price: 499.99, leadTimeDays: 21, tier: 'guest' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    )));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('writes the built width, the typed height and depth, and the typed tuning', async () => {
    // The design must be one whose calculated width is off an eighth, or the test proves nothing.
    expect(roundUpToEighth(calculated.boxWidth)).not.toBe(calculated.boxWidth);
    const builtWidth = formatFigure(roundUpToEighth(calculated.boxWidth));
    const dimensions = `${builtWidth}" W x 16.125" H x 18.063" D`;

    const input = await checkout(typed);
    const line = input.lineItems[0];
    expect(attribute(line.customAttributes, 'External dimensions')).toBe(dimensions);
    expect(attribute(line.customAttributes, 'Tuning')).toBe('32.5 Hz');
    expect(attribute(line.customAttributes, 'Net airspace')).toBe('2 cu ft');

    const summary = attribute(input.customAttributes, 'Design summary');
    expect(summary).toContain('| 2 cu ft | 32.5 Hz');
    expect(input.note).toContain('32.5 Hz');

    const details = input.metafields.find((field) => field.key === 'production_details')?.value ?? '';
    expect(details).toContain(`External dims: ${dimensions}`);
    expect(details).toContain('Tuning: 32.5 Hz');
    expect(details).toContain('Port: width 1.75"');
    expect(details).toContain('Sub cutout: 11.19"; outside diameter: 12.81"; displacement: 0.15 cu ft');
    expect(details).not.toMatch(/\d\.\d{4,}/);
  });

  it('estimates whole-pound shipping weight from the server dimensions and keeps the private snapshot', async () => {
    const staleSpecs = { ...pageSpecs, boxWidth: 18, boxHeight: 14, boxDepth: 15 };
    // This box weighs 109 lb using the raw width and 111 lb if all three axes are rounded.
    const inputs = { ...typed, boxHeight: 16.1875, boxDepth: 18.1875 };
    const input = await checkout(inputs, staleSpecs);
    const expectedWeight = 110;
    expect(input.lineItems[0].weight.value).toBe(expectedWeight);
    const details = input.metafields.find((field) => field.key === 'production_details')?.value ?? '';
    expect(details).toContain('Estimated shipping weight: ' + expectedWeight + ' lb');
    const snapshot = JSON.parse(input.metafields.find((field) => field.key === 'production_snapshot')?.value ?? '{}');
    expect(snapshot.designSpecs.boxWidth).toBe(staleSpecs.boxWidth);
    expect(snapshot.designSpecs.boxHeight).toBe(staleSpecs.boxHeight);
    expect(snapshot.designSpecs.boxDepth).toBe(staleSpecs.boxDepth);
    expect(snapshot.designSpecs.tuningFreq).toBe(33);
    expect(snapshot.estimatedWeightPounds).toBe(expectedWeight);
    expect(snapshot.calculations.portArea).toBe(twoPlaces(calculateEnclosure(sanitizeCustomerEnclosureInputs(inputs)).portArea));
  });

  it('writes a whole-number tuning with one decimal', async () => {
    const input = await checkout({ ...typed, tuningFrequency: 32 });
    expect(attribute(input.lineItems[0].customAttributes, 'Tuning')).toBe('32.0 Hz');
    expect(attribute(input.customAttributes, 'Design summary')).toContain('| 32.0 Hz');
  });

  it('writes an offset in the text the way the snapshot keeps it, so the two never differ', async () => {
    // -0.0625 is -0.062 in both (a half rounds up); the text writes 0 as 0.0
    const input = await checkout({ ...typed, enclosureConfiguration: 'Subs Up/Port Back', subwooferXOffset: -0.0625, subwooferYOffset: 0 });
    const details = input.metafields.find((field) => field.key === 'production_details')?.value ?? '';
    expect(details).toContain('offset X -0.062", Y 0.0"');
    const snapshot = JSON.parse(input.metafields.find((field) => field.key === 'production_snapshot')?.value ?? '{}');
    expect(snapshot.options.subwooferXOffset).toBe(-0.062);
  });
});
