import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

// Exercise the artifact imported into GTM, including its real CDN loader.
const template = readFileSync('template.tpl', 'utf8');
const code = template.split('___SANDBOXED_JS_FOR_WEB_TEMPLATE___')[1].split('___WEB_PERMISSIONS___')[0].trim();

for (const engagedTimeTracking of [true, false, undefined, { heartbeatIntervalMillis: 1000, inactivityTimeoutMillis: 10000 }]) {
  test(`generated template: engagedTimeTracking=${JSON.stringify(engagedTimeTracking)}`, async ({ page }) => {
    const errors: string[] = [];
    const payloads: any[] = [];
    const scripts: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => {
      if (request.url().includes('cdn.amplitude.com/libs/')) scripts.push(request.url());
    });
    // Use the published CDN scripts unchanged; intercept ingestion so no test data is stored.
    await page.route('https://*.amplitude.com/**', async route => {
      if (route.request().url().includes('cdn.amplitude.com/')) return route.continue();
      const body = route.request().postData();
      if (body) payloads.push(JSON.parse(body));
      await route.fulfill({ json: { code: 200, events_ingested: 1 }, headers: { 'Access-Control-Allow-Origin': '*' } });
    });
    await page.route('http://localhost:5173/', route => route.fulfill({
      contentType: 'text/html', body: '<!doctype html><title>Engaged time E2E</title><button>Activity</button>',
    }));
    await page.goto('/');
    await page.addScriptTag({ url: '/src/gtm-polyfill.ts', type: 'module' });
    await page.evaluate(({ code, engagedTimeTracking }) => {
      const win = window as any;
      new Function('require', 'data', code)(win.require, {
        type: 'init', apiKey: 'gtm-engaged-time-e2e', defaultEventTracking: true,
        initOptionsMore: {
          fetchRemoteConfig: false, flushIntervalMillis: 100, flushQueueSize: 1,
          autocapture: {
            ...(engagedTimeTracking === undefined ? {} : { engagedTimeTracking }),
            pageViews: { trackHistoryChanges: 'all' },
            attribution: false, sessions: false, fileDownloads: false,
            formInteractions: false, elementInteractions: false, webVitals: false,
          },
        },
        gtmOnSuccess: () => { win.tagSucceeded = true; },
        gtmOnFailure: () => { win.tagFailed = true; },
      });
    }, { code, engagedTimeTracking });
    await expect.poll(() => page.evaluate(() => (window as any).tagSucceeded)).toBe(true);
    const pageViews = () => payloads.flatMap(p => [...(p.events || []), ...(p.instant_events || [])]).filter(e => e.event_type === '[Amplitude] Page Viewed');
    await expect.poll(() => pageViews().length).toBeGreaterThan(0);
    expect(scripts).toContain('https://cdn.amplitude.com/libs/analytics-browser-gtm-wrapper-2.52.0.min.js.br');
    expect(scripts).toContain('https://cdn.amplitude.com/libs/analytics-browser-gtm-2.52.0-min.js.gz');

    if (engagedTimeTracking) {
      await page.getByRole('button').click();
      // Force a final snapshot of the first page and start the next page view.
      await page.waitForTimeout(1100);
      await page.evaluate(() => history.pushState({}, '', '/next'));
      await expect.poll(() => pageViews().some(e => e.event_properties?.['[Amplitude] Engaged Time'] > 0)).toBe(true);
      await expect.poll(() => pageViews().some(e => e.event_properties?.['[Amplitude] Page Path'] === '/next')).toBe(true);
      expect(payloads.some(p => p.id && p.timeout === (typeof engagedTimeTracking === 'object' ? 10000 : 180000))).toBe(true);
      await expect.poll(() => payloads.some(p => p.timeout === 0 && p.instant_events?.some((e: any) => e.event_properties?.['[Amplitude] Engaged Time'] > 0))).toBe(true);
    } else {
      await page.evaluate(() => history.pushState({}, '', '/next'));
      await expect.poll(() => pageViews().length).toBeGreaterThan(1);
      expect(pageViews().every(e => e.event_properties?.['[Amplitude] Engaged Time'] === undefined)).toBe(true);
      expect(payloads.every(p => p.id === undefined && p.timeout === undefined)).toBe(true);
    }
    expect(await page.evaluate(() => (window as any).tagFailed)).toBeUndefined();
    expect(errors).toEqual([]);
  });
}
