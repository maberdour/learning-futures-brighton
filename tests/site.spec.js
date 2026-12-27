import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const read = path => JSON.parse(readFileSync(`src/data/${path}`, 'utf8'));
function collection(folder) {
  return readdirSync(`src/data/${folder}`).filter(file => file.endsWith('.json'))
    .map(file => ({ slug: file.slice(0, -5), ...read(`${folder}/${file}`) }));
}
const events = collection('events').sort((a, b) => b.date.localeCompare(a.date));
const supporters = collection('supporters').sort((a, b) => a.name.localeCompare(b.name));
const { embedCode = '' } = read('next-event.json');

const errors = new WeakMap();
test.beforeEach(async ({ page, baseURL }) => {
  const problems = [];
  errors.set(page, problems);
  page.on('pageerror', error => problems.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') problems.push(message.text());
  });
  page.on('response', response => {
    if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`);
  });
  page.on('requestfailed', request => problems.push(`${request.failure()?.errorText} ${request.url()}`));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === new URL(baseURL).origin) return route.continue();
    // Keep embedded registration offline; test the iframe, not Luma's service.
    return route.fulfill({ status: 200, contentType: 'text/html', body: '' });
  });
});
test.afterEach(({ page }) => {
  expect(errors.get(page), 'Unexpected browser or network errors').toEqual([]);
});

// Links are shared by both layouts. Check each local target once per worker.
const checked = new Set();
async function checkLinks(page) {
  const links = await page.locator('a[href]').evaluateAll(items => items.map(a => a.href));
  for (const href of links) {
    const url = new URL(href);
    if (url.origin !== new URL(page.url()).origin || checked.has(href)) continue;
    const response = url.hash
      ? await page.request.get(href, { maxRedirects: 0 })
      : await page.request.head(href, { maxRedirects: 0 });
    expect(response.ok(), `${href} returned ${response.status()}`).toBe(true);
    if (url.hash) {
      const exists = await page.evaluate(([html, id]) => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        return !!doc.getElementById(id);
      }, [await response.text(), decodeURIComponent(url.hash.slice(1))]);
      expect(exists, `Missing anchor: ${href}`).toBe(true);
    }
    if (/\.pdf$/i.test(url.pathname)) expect(response.headers()['content-type']).toContain('application/pdf');
    checked.add(href);
  }
}

async function checkPage(page) {
  if (test.info().project.name === 'desktop') await checkLinks(page);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  await expect(page.locator('a:not([href]), a[href=""], img:not([alt]), img[alt=""]')).toHaveCount(0);
  await expect(page.getByRole('link', { name: '', exact: true })).toHaveCount(0);
  // Trigger lazy images even when they are below the fold.
  await page.locator('img').evaluateAll(images => Promise.all(images.map(img => {
    img.loading = 'eager';
    return img.decode();
  })));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
}

async function checkPartners(container, partners) {
  for (const partner of partners) {
    const item = partner.url ? container.locator(`a[href=${JSON.stringify(partner.url)}]`).first() : container;
    if (partner.logo) await expect(item.getByAltText(partner.name || 'logo').first()).toBeVisible();
    if (partner.name && !partner.logo) await expect(item).toContainText(partner.name);
  }
}

test('homepage, keyboard navigation, registration and supporters', async ({ page, baseURL, hasTouch }) => {
  await page.goto('./');
  await expect(page).toHaveTitle(/Learning Futures Brighton/);
  await checkPage(page);
  await page.keyboard.press('Tab');
  await expect(page.locator('header a').first()).toBeFocused();
  const nav = page.getByRole('navigation');
  const next = nav.getByRole('link', { name: 'Next Event' });
  if (hasTouch) await next.tap();
  else await next.click();
  await expect(page).toHaveURL(`${baseURL}#next-event`);
  const section = page.locator('#next-event');
  const src = embedCode.match(/<iframe\b[^>]*?\ssrc\s*=\s*["']([^"']+)["']/i)?.[1];
  if (src && /^https:\/\/(?:[\w-]+\.)?(?:lu\.ma|luma\.com)\//i.test(src)) {
    const frame = section.locator('iframe');
    await expect(frame).toBeVisible();
    await expect(frame).toHaveAttribute('title', /\S/);
    await expect(frame).toHaveAttribute('src', src.replaceAll('&amp;', '&'));
  } else {
    await expect(section.locator('iframe')).toHaveCount(0);
    await expect(section.getByText('Next event coming soon')).toBeVisible();
    await expect(section.getByRole('link')).toHaveAttribute('href', 'https://luma.com/futuresbri');
  }
  const logos = page.locator('#supporters img');
  expect(await logos.evaluateAll(images => images.map(img => img.alt))).toEqual(supporters.map(s => s.name));
  await checkPartners(page.locator('#supporters'), supporters);
  await nav.getByText('Past Events').click();
  await expect(page).toHaveURL(`${baseURL}#past-events`);
  const cards = page.locator('#past-events a');
  await expect(cards.locator('h2')).toHaveText(events.map(event => event.title));
  for (const [i, event] of events.entries()) {
    await expect(cards.nth(i)).toHaveJSProperty('href', `${baseURL}past-events/${event.slug}/`);
  }
  await cards.first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(events[0].title);
  await page.getByText('All past events').click();
  await expect(page).toHaveURL(`${baseURL}#past-events`);
  await nav.getByText('Home').click();
  await expect(page).toHaveURL(baseURL);
});

for (const event of events) {
  test(`talks, resources and partners: ${event.slug}`, async ({ page, baseURL }) => {
    await page.goto(`past-events/${event.slug}/`);
    await checkPage(page);
    await expect(page.locator('h1')).toHaveText(event.title);
    const talks = page.getByRole('article');
    await expect(talks).toHaveCount(3);
    for (const [i, speaker] of [event.speaker1, event.speaker2, event.speaker3].entries()) {
      const talk = talks.nth(i);
      await expect(talk.getByRole('heading')).toHaveText(speaker.name);
      await expect(talk).toContainText(speaker.talkTitle);
      for (const [name, url] of [['Download slides', speaker.slides], ['Watch recording', speaker.videoUrl]]) {
        const link = talk.getByRole('link', { name });
        if (!url) {
          await expect(link).toHaveCount(0);
          continue;
        }
        const target = url.startsWith('/resources/') ? new URL(url.slice(1), baseURL) : new URL(url);
        if (target.origin !== new URL(baseURL).origin) expect(target.protocol).toBe('https:');
        await expect(link).toBeVisible();
        await expect(link).toHaveJSProperty('href', target.href);
      }
    }
    for (const [label, partners] of [
      ['Hosted by', [event.hostedBy]],
      ['Sponsored by', [event.sponsoredBy, event.sponsoredBy2, event.sponsoredBy3]],
      ['Supported by', [event.supportedBy]],
    ]) {
      const entries = partners.filter(p => p?.name || p?.logo || p?.url);
      if (!entries.length) continue;
      const group = page.locator('.partner-card').filter({ hasText: label });
      await expect(group).toBeVisible();
      await checkPartners(group, entries);
    }
  });
}

test('build path and indexing policy', async ({ request, baseURL }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Identical HTML at both sizes');
  const preview = process.env.PR_PREVIEW === 'true';
  expect(new URL(baseURL).pathname).toBe(preview ? '/learning-futures-brighton-preview/' : '/learning-futures-brighton/');
  for (const path of ['./', 'past-events/', ...events.map(e => `past-events/${e.slug}/`)]) {
    const html = await (await request.get(path)).text();
    expect(html.includes('content="noindex, nofollow"'), path).toBe(preview);
  }
});

test('archive redirect', async ({ page, baseURL }) => {
  await page.goto('past-events/');
  await expect(page).toHaveURL(`${baseURL}#past-events`);
  await expect(page.locator('#past-events')).toBeVisible();
});
