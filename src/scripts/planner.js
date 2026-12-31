// Pallet planner: fills a 26-position trailer plan and suggests a freight type.
const root = document.querySelector('[data-planner]');
if (root) {
  const input = root.querySelector('input[type=range]');
  const cells = [...root.querySelectorAll('[data-cell]')];
  const out = Object.fromEntries(['count', 'title', 'text'].map((k) => [k, root.querySelector(`[data-out=${k}]`)]));
  const go = root.querySelector('[data-quote]');
  const advice = (n) =>
    n <= 6 ? ['Less than truckload', 'Your pallets share the trailer with other freight, so you pay for the space you use.', 'Less than truckload (LTL)']
    : n <= 14 ? ['Ask us to price both', 'Loads this size can go either way. Weight, freight class and timing usually decide it.', '']
    : ['Full truckload', 'Most of the trailer is yours. One pickup, one delivery, and no other freight on board.', 'Full truckload (FTL)'];
  let type = '';
  const update = () => {
    const n = +input.value, [title, text, t] = advice(n);
    type = t;
    cells.forEach((c, i) => c.classList.toggle('on', i < n));
    out.count.textContent = `${n} ${n === 1 ? 'pallet' : 'pallets'}`;
    if (out.title.textContent !== title) { out.title.textContent = title; out.text.textContent = text; }
    input.style.setProperty('--fill', `${((n - 1) / 25) * 100}%`);
    input.setAttribute('aria-valuetext', `${n} ${n === 1 ? 'pallet' : 'pallets'}. ${title}.`);
  };
  input.addEventListener('input', update);
  go.addEventListener('click', () => {
    try { sessionStorage.setItem('gfl-load', JSON.stringify({ type, pallets: input.value })); } catch {}
  });
  update();
}
