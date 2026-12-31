// Browser checks for the built site. Start the preview first (`npm start`), then:
// Add `pages`, `axe` or `flows` to run one part. The parts are independent and can run side by side.
//   TOOLS=/path/to/a/project AXE=/path/to/axe.min.js node tests/check.mjs
// TOOLS is any folder whose node_modules has playwright-core. Nothing here is needed to build or run the site.
import { createRequire } from 'node:module';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const base = process.env.BASE ?? 'http://localhost:4321';
const { chromium } = createRequire(path.join(process.env.TOOLS ?? process.cwd(), 'package.json'))('playwright-core');
const axe = process.env.AXE && (await readFile(process.env.AXE, 'utf8'));
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const pages = (await readdir(dist, { recursive: true })).filter((f) => f.endsWith('index.html')).map((f) => `/${path.dirname(f)}`.replace('/.', '/')).concat('/not-a-page');

const fails = [];
const ok = (cond, name) => { if (!cond) fails.push(name); };
const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
const open = async (url, { w = 1280, h = 800, reduce = false, night = false } = {}) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: reduce ? 'reduce' : 'no-preference' });
  if (night) await ctx.addInitScript(() => localStorage.setItem('gfl-theme', 'night'));
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fails.push(`${url}: script error ${e.message}`));
  page.setDefaultTimeout(6000);
  await page.goto(base + url);
  return page;
};
const pool = async (jobs, n = 6) => { const q = [...jobs]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await q.shift()().catch((e) => fails.push(`check stopped: ${e.message.split('\n')[0]}`)); })); };

const only = process.argv[2];
const jobs = [];
const links = new Set();
for (const url of pages) {
  if (!only || only === 'pages') jobs.push(async () => {
    const p = await open(url, { reduce: true });
    const info = await p.evaluate(() => ({
      links: [...document.querySelectorAll('a[href]')].map((a) => a.href),
      h1: document.querySelectorAll('h1').length, title: document.title, desc: document.querySelector('meta[name=description]')?.content ?? '',
      ids: [...document.querySelectorAll('[id]')].map((e) => e.id),
      heads: [...document.querySelectorAll('main h1,main h2,main h3')].map((h) => +h.tagName[1]),
    }));
    info.links.filter((l) => l.startsWith(base) && !l.includes('/not-a-page')).forEach((l) => links.add(l));
    ok(info.h1 === 1, `${url}: ${info.h1} h1 elements`);
    ok(info.title.length <= 75, `${url}: title is ${info.title.length} characters`);
    ok(info.desc.length > 30 && info.desc.length <= 175, `${url}: description is ${info.desc.length} characters`);
    ok(new Set(info.ids).size === info.ids.length, `${url}: duplicate ids`);
    info.heads.forEach((n, i) => ok(!i || n - info.heads[i - 1] <= 1, `${url}: heading level skipped`));
    for (const w of [320, 390, 768, 1024, 1440]) {
      await p.setViewportSize({ width: w, height: 800 });
      await p.waitForTimeout(120); // let the new size settle
      const measure = () => p.evaluate(() => {
        const W = document.documentElement.clientWidth;
        if (document.documentElement.scrollWidth > W) return 'page scrolls sideways';
        const bad = [...document.querySelectorAll('main h1,main h2,main h3,main p,main a,main button,main input,main label,header a,footer a,footer p')].find((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > W + 1 || r.left < -1) && getComputedStyle(e).position !== 'fixed' && !e.closest('.nav,.sr,.skip'); });
        return bad ? `${bad.tagName} "${bad.textContent.trim().slice(0, 30)}" is cut off` : '';
      });
      let over = await measure();
      if (over) { await p.waitForTimeout(500); over = await measure(); } // a busy machine can lag behind the resize
      ok(!over, `${url} at ${w}px: ${over}`);
    }
    await p.context().close();
  });
  if (axe && (!only || only === 'axe')) for (const [w, night] of [[1280, false], [1280, true], [390, false], [390, true]])
    jobs.push(async () => {
      const p = await open(url, { w, night, reduce: true });
      await p.evaluate(axe);
      const res = await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }));
      for (const v of res.violations) fails.push(`${url} ${w}px ${night ? 'night' : 'day'}: axe ${v.id} x${v.nodes.length}: ${v.nodes[0].target} ${v.nodes[0].any[0]?.message ?? ''}`);
      await p.context().close();
    });
}

if (!only || only === 'flows') {
jobs.push(async () => { // quote form
  const p = await open('/get-a-quote', { w: 390 });
  const next = () => p.locator('[data-step]:not([hidden]) button[type=submit]').click();
  await next();
  ok(await p.locator('[data-summary] li').count() === 2, 'quote: empty step 1 should list 2 errors');
  ok(await p.evaluate(() => document.activeElement.matches('[data-summary]')), 'quote: focus should move to the summary');
  await p.fill('#f-pickup', 'High Point, NC'); await p.fill('#f-delivery', 'Atlanta, GA');
  ok(await p.locator('#f-pickup-error').isHidden(), 'quote: error should clear once fixed');
  ok((await p.locator('[data-lane=to]').textContent()) === 'Atlanta, GA', 'quote: sign should show the lane');
  await p.fill('#f-pickupDate', '2020-01-01'); await next();
  ok(await p.locator('#f-pickupDate-error').isVisible(), 'quote: past date should be refused');
  await p.fill('#f-pickupDate', ''); await next();
  await p.fill('#f-pallets', '6'); await next();
  await p.fill('#f-fullName', 'Test Person'); await p.fill('#f-email', 'nope'); await next();
  ok(await p.locator('#f-email-error').isVisible(), 'quote: bad email should be refused');
  await p.fill('#f-email', 'test@example.com'); await next();
  ok((await p.locator('[data-outcome-title]').textContent()) === 'Ready, but not sent', 'quote: should say nothing was sent');
  const slip = await p.locator('[data-outcome-slip]').textContent();
  ok(slip.includes('Delivery city or ZIP: Atlanta, GA') && slip.includes('Pallets: 6'), `quote: details missing: ${slip}`);
  ok((await p.locator('[data-mailto]').getAttribute('href')).startsWith('mailto:ops@gairefreight.com?subject='), 'quote: mail link');
  await p.click('[data-edit]'); ok(await p.inputValue('#f-pickup') === 'High Point, NC', 'quote: edit should keep answers');
  await p.context().close();
});
jobs.push(async () => { // sending states, against a stubbed endpoint
  for (const [status, title] of [[200, 'Sent'], [500, 'That did not send']]) {
    const p = await open('/contact-us');
    await p.route('**/stub', (r) => r.fulfill({ status }));
    await p.evaluate(() => (document.querySelector('[data-form]').dataset.endpoint = '/stub'));
    await p.fill('#f-name', 'Test'); await p.fill('#f-email', 'a@example.com'); await p.fill('#f-message', 'Hello'); await p.click('#contact button[type=submit]');
    await p.waitForSelector('[data-outcome]:not([hidden])');
    ok((await p.locator('[data-outcome-title]').textContent()) === title, `contact: ${status} should show "${title}"`);
    await p.context().close();
  }
});
jobs.push(async () => { // driver form
  const p = await open('/become-a-driver');
  for (const [k, v] of Object.entries({ firstName: 'A', lastName: 'B', phone: '3364421139', email: 'a@example.com', city: 'High Point' })) await p.fill(`#f-${k}`, v);
  await p.selectOption('#f-state', 'NC'); await p.click('[data-step="0"] button[type=submit]');
  await p.click('[data-step="1"] button[type=submit]');
  ok(await p.locator('[data-summary] li').count() === 2, 'driver: both agreements are required');
  await p.check('input[value="CDL A"]'); await p.check('#f-fit'); await p.check('#f-terms'); await p.click('[data-step="1"] button[type=submit]');
  const slip = await p.locator('[data-outcome-slip]').textContent();
  ok(slip.includes('Your license: CDL A') && slip.includes('State: NC'), `driver: details missing: ${slip}`);
  ok(!/social|birth/i.test(await p.locator('#driver').innerHTML()), 'driver: must not ask for SSN or date of birth');
  await p.context().close();
});
jobs.push(async () => { // planner hands over to the quote form
  const p = await open('/ship-freight');
  await p.locator('#pallets').focus(); await p.keyboard.press('End');
  ok((await p.locator('[data-out=title]').textContent()) === 'Full truckload', 'planner: 26 pallets should suggest FTL');
  ok(await p.locator('.cell.on').count() === 26, 'planner: 26 cells filled');
  await p.click('[data-quote]'); await p.waitForURL('**/get-a-quote');
  ok(await p.inputValue('#f-pallets') === '26' && (await p.inputValue('#f-freightType')).includes('FTL'), 'planner: should prefill the quote');
  await p.context().close();
});
jobs.push(async () => { // menu, theme, filter
  const p = await open('/blogs', { w: 390 });
  const menu = p.locator('[data-menu]');
  await menu.click(); await p.locator('#nav a').first().waitFor({ state: 'visible' }); ok(await p.evaluate(() => document.querySelector('main').inert), 'menu: page behind is inert');
  await p.keyboard.press('Tab'); await p.keyboard.press('Escape');
  ok(await menu.getAttribute('aria-expanded') === 'false' && await menu.evaluate((e) => e === document.activeElement), 'menu: Escape closes and returns focus');
  await p.click('[data-theme-toggle]'); await p.reload();
  ok(await p.evaluate(() => document.documentElement.dataset.theme === 'night'), 'theme: remembered');
  await p.click('[data-filter] [data-cat="Compliance"]'); ok(await p.locator('.post-list li:visible').count() === 1, 'filter: Compliance shows 1');
  await p.context().close();
});
jobs.push(async () => { // hero: opens on the footage, closes into the mark beside the record
  const p = await open('/');
  await p.waitForTimeout(2100); // the mark opens on a first visit
  const alpha = () => p.evaluate(() => { const c = document.querySelector('.hero canvas'), x = c.getContext('2d'), n = 24; let k = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) k += x.getImageData(Math.floor((c.width * (i + 0.5)) / n), Math.floor((c.height * (j + 0.5)) / n), 1, 1).data[3] > 250; return k / (n * n); });
  const at = (f) => p.evaluate((q) => { const h = document.querySelector('[data-hero]'); scrollTo({ top: (h.offsetHeight - innerHeight) * q, behavior: 'instant' }); }, f).then(() => p.waitForTimeout(150));
  const see = (s) => p.locator(s).evaluate((e) => +getComputedStyle(e).opacity);
  ok(await alpha() === 0, 'hero: the footage should be fully open at the top');
  ok(await p.evaluate(() => { const v = document.querySelector('.hero video'); return !v.paused && v.currentTime > 0; }), 'hero: the video should be playing');
  await p.click('.hero [data-yard-toggle]'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => document.querySelector('.hero video').paused) && (await p.getAttribute('.hero [data-yard-toggle]', 'aria-label')) === 'Play background video', 'hero: the pause button should pause');
  await at(1);
  ok(await alpha() > 0.75, 'hero: the mark should close at the end');
  ok(await see('.hero-about') === 1 && await see('.hero-copy') === 0, 'hero: the record should replace the headline');
  await at(0); ok(await see('.hero-copy') === 1 && await alpha() === 0, 'hero: scrolling back should reopen it');
  await p.fill('#lane-from', 'High Point, NC'); await p.fill('#lane-to', '30303'); await p.click('[data-lane-form] button'); await p.waitForURL('**/get-a-quote*');
  ok(await p.inputValue('#f-pickup') === 'High Point, NC' && await p.inputValue('#f-delivery') === '30303', 'hero: the lane should carry over to the quote form');
  ok(!(await p.url()).includes('30303'), 'hero: the lane must stay out of the address');
  await p.context().close();
  const r = await open('/', { reduce: true });
  await r.waitForTimeout(400);
  ok(await r.evaluate(() => !document.querySelector('.hero video').src), 'hero: reduced motion should not load the video');
  ok(await r.evaluate(() => getComputedStyle(document.querySelector('.hero-about')).opacity === '1' && document.querySelector('.hero-about').getBoundingClientRect().top >= innerHeight - 1), 'hero: reduced motion shows both parts in the page');
  ok(await r.evaluate(() => [...document.querySelectorAll('[data-rise]')].every((e) => getComputedStyle(e).opacity === '1')), 'reveals: reduced motion hides nothing');
  await r.context().close();
});
jobs.push(async () => { // map
  const p = await open('/');
  const b = p.locator('[data-road-btn=i95]'); await b.click();
  ok(await p.evaluate(() => document.querySelectorAll('[data-map] .active').length === 2) && await b.getAttribute('aria-pressed') === 'true', 'map: picking I-95 lights the road and its cities');
  await p.context().close();
});
for (const reduce of [false, true]) jobs.push(async () => { // both hero parts must fit under the header, at every size
  for (const [w, h] of [[320, 568], [360, 640], [360, 740], [375, 667], [390, 700], [412, 915], [768, 1024], [844, 390], [1024, 768], [1280, 620], [1280, 700], [1366, 768], [1920, 1080], [2560, 1300]]) {
    const p = await open('/', { w, h, reduce });
    const name = `hero at ${w}x${h}${reduce ? ' reduced' : ''}`;
    const box = (s) => p.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(), t = document.querySelector('[data-header]').getBoundingClientRect().bottom; return [Math.round(r.top - t), Math.round(innerHeight - r.bottom)]; }, s);
    const [t1] = await box('.hero h1'); ok(t1 >= 0, `${name}: headline is under the header by ${-t1}px`);
    if (h >= 560) { const [, b1] = await box('.hero-side'); ok(b1 >= 0, `${name}: quote fields run ${-b1}px off screen`); }
    if (!reduce && h >= 560) {
      await p.evaluate(() => { const e = document.querySelector('[data-hero]'); scrollTo({ top: e.offsetHeight - innerHeight, behavior: 'instant' }); }); await p.waitForTimeout(150);
      const top = Math.min((await box('.hero-mark'))[0], (await box('.hero-about-text'))[0]), low = Math.min((await box('.hero-about-text'))[1], (await box('.hero-mark'))[1]);
      if (w <= 760) ok(await p.evaluate(() => document.querySelector('.hero-mark').getBoundingClientRect().bottom <= document.querySelector('.hero-about-text').getBoundingClientRect().top), `${name}: the mark touches the heading`);
      ok(top >= 0 && low >= 0, `${name}: the record does not fit (${top}px above, ${low}px below)`);
    }
    await p.context().close();
  }
});
jobs.push(async () => { // loading
  for (const url of ['/', '/become-a-driver', '/get-a-quote']) {
    const p = await open(url, { w: 390, h: 844 });
    await p.waitForTimeout(2200);
    const m = await p.evaluate(() => new Promise((res) => { let cls = 0, lcp = 0, el; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); new PerformanceObserver((l) => l.getEntries().forEach((e) => { lcp = e.startTime; el = e.element?.tagName; })).observe({ type: 'largest-contentful-paint', buffered: true }); setTimeout(() => res({ cls: +cls.toFixed(4), lcp: Math.round(lcp), el, kb: Math.round(performance.getEntriesByType('resource').reduce((a, r) => a + r.transferSize, performance.getEntriesByType('navigation')[0].transferSize) / 1024) }), 300); }));
    console.log(url, m); ok(m.cls < 0.05, `${url}: layout shift ${m.cls}`);
    await p.context().close();
  }
});
}

await pool(jobs);
for (const l of links) { const u = new URL(l); const res = await fetch(l); ok(res.ok, `broken link ${l}`); if (u.hash) ok((await res.text()).includes(`id="${u.hash.slice(1)}"`), `missing anchor ${l}`); }
await browser.close();
console.log(`${pages.length} pages, ${links.size} internal links checked`);
if (fails.length) { console.log(`\n${fails.length} problems:\n${[...new Set(fails)].join('\n')}`); process.exit(1); }
console.log('All checks passed');
