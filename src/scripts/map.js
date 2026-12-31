// Hovering or focusing a road in the list lights it on the map. Pressing it keeps it lit.
const map = document.querySelector('[data-map]');
if (map) {
  const buttons = [...document.querySelectorAll('[data-road-btn]')];
  let held = null;
  const show = (id) => {
    map.classList.toggle('has-active', !!id);
    map.querySelectorAll('[data-road]').forEach((g) => g.classList.toggle('active', g.dataset.road === id));
  };
  for (const b of buttons) {
    const id = b.dataset.roadBtn;
    b.addEventListener('pointerenter', () => show(id));
    b.addEventListener('focus', () => show(id));
    b.addEventListener('pointerleave', () => show(held));
    b.addEventListener('blur', () => show(held));
    b.addEventListener('click', () => {
      held = held === id ? null : id;
      buttons.forEach((o) => o.setAttribute('aria-pressed', o.dataset.roadBtn === held));
      show(held ?? id);
    });
  }
}
