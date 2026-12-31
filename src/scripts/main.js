// Behaviour shared by every page: header, menu, night mode, reveals, opening hours.
const doc = document.documentElement;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* Header */
const header = $('[data-header]');
const onScroll = () => header.classList.toggle('stuck', scrollY > 24);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Menu */
const menu = $('[data-menu]');
const outside = [$('main'), $('.site-footer')];
function setMenu(open) {
  menu.setAttribute('aria-expanded', open);
  header.classList.toggle('open', open);
  document.body.style.overflow = open ? 'hidden' : '';
  outside.forEach((el) => (el.inert = open));
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && header.classList.contains('open')) { setMenu(false); menu.focus(); }
});
matchMedia('(min-width:1081px)').addEventListener('change', (e) => e.matches && setMenu(false));

/* Night mode */
const theme = $('[data-theme-toggle]');
const syncTheme = () => theme.setAttribute('aria-pressed', doc.dataset.theme === 'night');
theme.addEventListener('click', () => {
  if (doc.dataset.theme === 'night') delete doc.dataset.theme; else doc.dataset.theme = 'night';
  try { localStorage.setItem('gfl-theme', doc.dataset.theme ?? 'day'); } catch {}
  syncTheme();
});
syncTheme();

/* Reveals */
const seen = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    seen.unobserve(e.target);
    e.target.classList.add('in');
  }
}, { rootMargin: '0px 0px -8% 0px' });
$$('[data-rise],[data-draw]').forEach((el) => seen.observe(el));

/* Open now, in Eastern Time. Hours mirror src/site.mjs. */
const open = $('[data-open-now]');
if (open) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).map((p) => [p.type, p.value]),
  );
  const weekend = /Sat|Sun/.test(parts.weekday), hour = +parts.hour;
  const [from, to] = weekend ? [8, 18] : [6, 22];
  const isOpen = hour >= from && hour < to;
  const nextWeekend = hour < from ? weekend : /Fri|Sat/.test(parts.weekday);
  const clock = (h) => `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`;
  $$('[data-open-now]').forEach((el) => {
    el.classList.toggle('is-open', isOpen);
    $('[data-open-text]', el).textContent = isOpen ? `Open now, until ${clock(to)} Eastern` : `Closed now, opens ${clock(nextWeekend ? 8 : 6)} Eastern`;
  });
}
