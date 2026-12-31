const bar = document.querySelector('[data-filter]');
bar?.addEventListener('click', (e) => {
  const b = e.target.closest('[data-cat]');
  if (!b) return;
  bar.querySelectorAll('[data-cat]').forEach((x) => x.setAttribute('aria-pressed', x === b));
  const items = [...document.querySelectorAll('.post-list [data-cat]')];
  items.forEach((li) => (li.hidden = b.dataset.cat !== 'All' && li.dataset.cat !== b.dataset.cat));
  const n = items.filter((li) => !li.hidden).length;
  document.querySelector('[data-filter-status]').textContent = `${n} ${n === 1 ? 'article' : 'articles'} shown`;
});
