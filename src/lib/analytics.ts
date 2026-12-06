export type AnalyticsParams = Record<string, string | number | boolean | undefined>;

const parentOrigins = new Set([
  'https://bassheadsupply.com',
  'https://www.bassheadsupply.com',
  'https://basshead-supply.myshopify.com',
  'https://kwkigz-8k.myshopify.com',
]);
let initialized = false;
let analyticsAllowed = false;
let parentOrigin = '';
let currentView: { size?: string } | undefined;
let viewSent = false;

function initializeBridge() {
  if (initialized || typeof window === 'undefined' || window.parent === window) return;
  try {
    parentOrigin = new URL(document.referrer).origin;
  } catch { return; }
  if (!parentOrigins.has(parentOrigin)) return;
  initialized = true;
  window.addEventListener('message', (event) => {
    if (event.source !== window.parent || event.origin !== parentOrigin || event.data?.type !== 'bhs:analytics-consent') return;
    analyticsAllowed = event.data.analytics === true;
    if (analyticsAllowed && currentView && !viewSent) {
      viewSent = trackEvent('designer_view', { size: currentView.size });
    }
  });
  window.parent.postMessage({ type: 'bhs:analytics-ready' }, parentOrigin);
}

export function trackEvent(name: string, params: AnalyticsParams = {}) {
  initializeBridge();
  if (!initialized || !analyticsAllowed) return false;
  if (!['designer_view', 'designer_first_interaction', 'designer_price_calculated', 'designer_checkout_attempt', 'designer_checkout_ready', 'designer_checkout_error'].includes(name)) return false;
  const clean: AnalyticsParams = {};
  const size = String(params.size || '').replace(/["\s]/g, '');
  if (['6.5', '8', '10', '12', '13.5', '15', '18', '21', '24'].includes(size)) clean.size = size;
  if (['Single', 'Dual', 'Triple', 'Quad', 'Six', 'Eight'].includes(String(params.quantity))) clean.quantity = params.quantity;
  if (['HD', 'SD', 'RD'].includes(String(params.duty))) clean.duty = params.duty;
  if (typeof params.value === 'number' && Number.isFinite(params.value) && params.value > 0 && params.value < 100000) clean.value = Math.round(params.value * 100) / 100;
  if (['request_failed', 'invalid_response', 'network_error'].includes(String(params.reason))) clean.reason = params.reason;
  try {
    window.parent.postMessage({ type: 'bhs:designer-analytics', name, params: clean }, parentOrigin);
    return true;
  } catch { return false; }
}

export function trackDesignerView(meta: { brand?: string; size?: string }) {
  currentView = { size: meta.size };
  initializeBridge();
  if (!viewSent) viewSent = trackEvent('designer_view', currentView);
}

export function trackDesignerFirstInteraction(_field: string) {
  return trackEvent('designer_first_interaction');
}

export function trackDesignerPriceCalculated(meta: {
  price: number; tier: string; size?: string; quantity?: string; duty?: string; volume?: number;
}) {
  return trackEvent('designer_price_calculated', { value: meta.price, size: meta.size, quantity: meta.quantity, duty: meta.duty });
}

export function trackDesignerCheckoutAttempt(meta: {
  price: number; size?: string; quantity?: string; duty?: string;
}) {
  return trackEvent('designer_checkout_attempt', { value: meta.price, size: meta.size, quantity: meta.quantity, duty: meta.duty });
}

export function trackDesignerCheckoutReady(meta: {
  price: number; size?: string; quantity?: string; duty?: string;
}) {
  return trackEvent('designer_checkout_ready', { value: meta.price, size: meta.size, quantity: meta.quantity, duty: meta.duty });
}

export function trackDesignerCheckoutError(reason: 'request_failed' | 'invalid_response' | 'network_error') {
  return trackEvent('designer_checkout_error', { reason });
}
