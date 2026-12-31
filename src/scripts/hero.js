// Home hero. The footage is seen through the Gaire "g": the mark opens to fill the screen on the first visit,
// and closes again as you scroll, ending as the logo itself. Without motion the CSS shows both parts in place.
const root = document.querySelector('[data-hero]');
const header = document.querySelector('[data-header]');
const live = matchMedia('(prefers-reduced-motion:no-preference) and (min-height:560px)'); // same query as home.css

/* The header turns solid once the hero has gone by. */
const past = () => header.classList.toggle('past', root.getBoundingClientRect().bottom < header.offsetHeight);
addEventListener('scroll', past, { passive: true });
past();

/* Lane fields carry over to the quote form. */
const lane = root.querySelector('[data-lane-form]');
lane.addEventListener('submit', () => {
  const [pickup, delivery] = [...lane.querySelectorAll('input')].map((i) => i.value.trim());
  try { sessionStorage.setItem('gfl-load', JSON.stringify({ pickup, delivery })); } catch {}
});

const canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d');
const stage = root.querySelector('.hero-stage'), copy = root.querySelector('.hero-copy'), about = root.querySelector('.hero-about'), record = root.querySelector('.hero-about-text');
const slot = root.querySelector('.hero-mark'), yard = root.querySelector('.yard');
// Same geometry as markPaths in src/components/ui.mjs, 168 x 253 units.
const window_ = new Path2D('M84 0a84 84 0 1 0 0 168a84 84 0 0 0 0-168Zm0 37a47 47 0 1 1 0 94a47 47 0 0 1 0-94ZM0 168.500h37a47 47 0 0 0 94 0h37a84 84 0 0 1-168 0Z');
const tip = new Path2D('M116 0h52v50.400A90 90 0 0 0 116 0Z');
const EYE = [18.5, 84]; // a point inside the ring: the camera passes through it

const clamp = (v) => Math.min(1, Math.max(0, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
let W = 0, H = 0, end = null, opening = 0;

function measure() {
  const k = Math.min(devicePixelRatio, 1.5);
  W = stage.clientWidth; H = stage.clientHeight;
  canvas.width = Math.round(W * k); canvas.height = Math.round(H * k);
  ctx.setTransform(k, 0, 0, k, 0, 0);
  const s = stage.getBoundingClientRect(), r = slot.getBoundingClientRect();
  end = { x: r.left - s.left, y: r.top - s.top, k: r.width / 168 };
}
function draw(shut) { // 0 = open, 1 = the finished mark
  const near = smooth(0.35, 1, shut), wide = (Math.hypot(W, H) * 1.35) / 37;
  const k = wide * (end.k / wide) ** shut, e = smooth(0.25, 1, shut);
  const left = W / 2 + (end.x + EYE[0] * end.k - W / 2) * e - EYE[0] * k, top = H / 2 + (end.y + EYE[1] * end.k - H / 2) * e - EYE[1] * k;

  // As the mark closes, move the trucks to where it lands and lift the shade over them.
  // On phones that is the green truck itself. The limits keep the edge of the footage out of the mark.
  const phone = W <= 760;
  const dx = phone ? end.x + 84 * end.k - W * 0.6 : 0, dy = phone ? end.y + 126 * end.k - H * 0.36 : end.y + 253 * end.k - H * 0.7;
  const within = (d, start, stop, size) => (d < 0 ? Math.max(d, Math.min(0, stop - size)) : Math.min(d, Math.max(0, start)));
  yard.style.transform = near ? `translate(${within(dx * near, left, left + 168 * k, W).toFixed(1)}px,${within(dy * near, top, top + 253 * k, H).toFixed(1)}px)` : '';
  stage.style.setProperty('--shut', near.toFixed(3));

  ctx.clearRect(0, 0, W, H);
  if (shut <= 0) return;
  ctx.fillStyle = '#0b0d0c';
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(left, top); ctx.scale(k, k);
  ctx.globalCompositeOperation = 'destination-out'; ctx.fill(window_, 'evenodd');
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = `rgba(255,255,255,${0.14 * near})`; ctx.fill(window_, 'evenodd');
  ctx.fillStyle = '#36b36f'; ctx.fill(tip);
  ctx.restore();
}
const scrolled = () => clamp(-root.getBoundingClientRect().top / Math.max(1, root.offsetHeight - innerHeight));
function render() {
  if (!live.matches) { copy.style.cssText = about.style.cssText = record.style.cssText = stage.style.cssText = yard.style.cssText = ''; copy.inert = false; return; }
  const p = scrolled(), out = smooth(0.03, 0.22, p), back = smooth(0.56, 0.74, p);
  draw(Math.max(opening, smooth(0.04, 0.72, p)));
  copy.style.opacity = 1 - out; copy.style.transform = `translateY(${-out * 40}px)`; copy.inert = out > 0.9;
  about.style.opacity = back; record.style.transform = `translateY(${(1 - back) * 28}px)`; about.style.pointerEvents = back > 0.5 ? '' : 'none';
}
let queued = false;
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; render(); }); } };
addEventListener('scroll', queue, { passive: true });
new ResizeObserver(() => { measure(); render(); }).observe(stage);
live.addEventListener('change', () => { measure(); render(); });

// Tabbing into the second part brings it on screen.
about.addEventListener('focusin', () => { if (live.matches && scrolled() < 0.74) scrollTo({ top: root.offsetTop + (root.offsetHeight - innerHeight) * 0.9 }); });

/* First visit: open the mark. */
measure();
let first = false;
try { first = !sessionStorage.getItem('gfl-opened'); sessionStorage.setItem('gfl-opened', '1'); } catch {}
if (live.matches && first && scrollY < 10) {
  const t0 = performance.now(), LEN = 1500;
  opening = 1;
  const step = (now) => {
    const t = clamp((now - t0 - 250) / LEN);
    opening = 1 - t * t * (3 - 2 * t);
    render();
    if (t < 1) requestAnimationFrame(step); else { opening = 0; render(); }
  };
  requestAnimationFrame(step);
}
render();
root.classList.add('ready');
