import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

async function setup(referrer = 'https://bassheadsupply.com/apps/enclosure-designer?embedded=1') {
  vi.resetModules();
  const messages: unknown[][] = [];
  const parent = { postMessage: (...args: unknown[]) => messages.push(args) };
  let listener: (event: Record<string, unknown>) => void = () => {};
  vi.stubGlobal('window', { parent, addEventListener: (_name: string, handler: typeof listener) => { listener = handler; } });
  vi.stubGlobal('document', { referrer });
  const analytics = await import('../src/lib/analytics');
  const consent = (allowed: boolean, origin = 'https://bassheadsupply.com', source = parent) => listener({ source, origin, data: { type: 'bhs:analytics-consent', analytics: allowed } });
  return { analytics, messages, consent, parent };
}

describe('storefront-owned designer measurement', () => {
  it('requests consent without sending earlier interactions, then records the current view once', async () => {
    const { analytics, messages, consent } = await setup();
    analytics.trackDesignerView({ size: '12"' });
    analytics.trackDesignerCheckoutAttempt({ price: 400 });
    expect(messages).toHaveLength(1);
    consent(false);
    expect(messages).toHaveLength(1);
    consent(true);
    consent(true);
    expect(messages).toHaveLength(2);
    expect(messages[1][0]).toEqual({ type: 'bhs:designer-analytics', name: 'designer_view', params: { size: '12' } });
  });
  it('rejects untrusted origins and unrelated windows', async () => {
    const { analytics, messages, consent } = await setup();
    analytics.trackDesignerView({ size: '10"' });
    consent(true, 'https://evil.example');
    consent(true, 'https://bassheadsupply.com', { postMessage: () => 0 });
    expect(messages).toHaveLength(1);
  });
  it('stops immediately when consent is revoked and never replays dropped events', async () => {
    const { analytics, messages, consent } = await setup();
    analytics.trackDesignerView({});
    consent(true);
    consent(false);
    expect(analytics.trackDesignerCheckoutReady({ price: 400, duty: 'HD' })).toBe(false);
    consent(true);
    expect(messages).toHaveLength(2);
  });
  it('sends only bounded design fields and keeps checkout preparation separate from ecommerce', async () => {
    const { analytics, messages, consent } = await setup();
    analytics.trackDesignerView({});
    consent(true);
    analytics.trackEvent('designer_checkout_ready', { size: '12"', quantity: 'Dual', duty: 'HD', value: 425.125, email: 'private@example.com', notes: 'private text', url: '?customer=123' });
    expect(messages.at(-1)).toEqual([{ type: 'bhs:designer-analytics', name: 'designer_checkout_ready', params: { size: '12', quantity: 'Dual', duty: 'HD', value: 425.13 } }, 'https://bassheadsupply.com']);
    expect(analytics.trackEvent('AddToCart', { value: 425 })).toBe(false);
    expect(analytics.trackEvent('purchase', { value: 425 })).toBe(false);
  });
  it('does not initialize measurement on a standalone preview or an untrusted embedding site', async () => {
    const { analytics, messages } = await setup('https://preview.example/designer');
    analytics.trackDesignerView({});
    expect(messages).toHaveLength(0);
  });
});
