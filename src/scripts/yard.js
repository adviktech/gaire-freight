// Footage loops. The still loads first; the video is fetched only if motion is welcome, and only near the screen.
const still = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(max-width:700px) and (orientation:portrait)');

for (const box of document.querySelectorAll('[data-yard]')) {
  const video = box.querySelector('video');
  const btn = box.querySelector('[data-yard-toggle]') ?? box.parentElement.querySelector('[data-yard-toggle]');
  let held = still.matches || navigator.connection?.saveData === true; // paused by choice
  const label = () => {
    btn.classList.toggle('paused', held);
    btn.setAttribute('aria-label', held ? 'Play background video' : 'Pause background video');
  };
  const play = () => {
    if (!video.src) video.src = `/media/yard-${box.hasAttribute('data-tall') && phone.matches ? 'tall' : box.dataset.yard}.mp4`;
    video.play().then(() => video.classList.add('on')).catch(() => { held = true; label(); });
  };
  btn.hidden = false;
  label();
  btn.addEventListener('click', () => { held = !held; label(); if (held) video.pause(); else play(); });
  still.addEventListener('change', () => { if (still.matches) { held = true; label(); video.pause(); } });
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !held) play(); else video.pause(); }, { rootMargin: '100px' }).observe(box);
}
