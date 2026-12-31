import { site } from '../site.mjs';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const cx = (...c) => c.filter(Boolean).join(' ');

/** Marks a statement the owner should confirm. Visible only with ?review in the URL. */
export const check = (note) => `data-check="${esc(note)}"`;

/** The Gaire "g": ring, half ring, corner. Redrawn as vector from the existing logo. */
export const markPaths = {
  ring: 'M84 0a84 84 0 1 0 0 168a84 84 0 0 0 0-168Zm0 37a47 47 0 1 1 0 94a47 47 0 0 1 0-94Z',
  half: 'M0 168.5h37a47 47 0 0 0 94 0h37a84 84 0 0 1-168 0Z',
  corner: 'M116 0h52v50.4A90 90 0 0 0 116 0Z',
};
/** The lettering under the mark: Poppins Bold and Regular outlines, set where the original logo.png has them. */
const letters = {
  gaire: 'M23 287.6Q22.2 286.1 20.7 285.3Q19.1 284.5 17.1 284.5Q13.6 284.5 11.4 286.8Q9.3 289.1 9.3 293Q9.3 297.1 11.5 299.5Q13.8 301.8 17.7 301.8Q20.4 301.8 22.2 300.4Q24.1 299.1 24.9 296.5L15.7 296.5L15.7 291.1L31.5 291.1L31.5 297.9Q30.7 300.6 28.8 303Q26.8 305.3 23.9 306.8Q20.9 308.2 17.1 308.2Q12.7 308.2 9.2 306.3Q5.8 304.3 3.8 300.9Q1.9 297.4 1.9 293Q1.9 288.6 3.8 285.1Q5.8 281.7 9.2 279.7Q12.7 277.8 17.1 277.8Q22.5 277.8 26.1 280.4Q29.8 283 31 287.6ZM64.2 302.7L53.1 302.7L51.3 308L43.7 308L54.5 278.1L62.9 278.1L73.7 308L66 308ZM62.3 297.1L58.6 286.2L55 297.1ZM94.7 278.1L94.7 308L87.4 308L87.4 278.1ZM125.2 308L119 296.7L117.3 296.7L117.3 308L110 308L110 278.1L122.2 278.1Q125.7 278.1 128.2 279.4Q130.7 280.6 132 282.7Q133.2 284.9 133.2 287.5Q133.2 290.5 131.5 292.9Q129.8 295.2 126.6 296.2L133.5 308ZM117.3 291.6L121.8 291.6Q123.8 291.6 124.8 290.6Q125.8 289.6 125.8 287.8Q125.8 286.1 124.8 285.1Q123.8 284.2 121.8 284.2L117.3 284.2ZM155.4 284L155.4 290L165.2 290L165.2 295.6L155.4 295.6L155.4 302.2L166.4 302.2L166.4 308L148.1 308L148.1 278.1L166.4 278.1L166.4 284Z',
  freight: 'M14.1 315L14.1 317L6.3 317L6.3 323L12.6 323L12.6 324.9L6.3 324.9L6.3 333L4 333L4 315ZM37.1 333L32.8 325.7L29.9 325.7L29.9 333L27.6 333L27.6 315L33.4 315Q35.4 315 36.8 315.7Q38.2 316.4 38.9 317.6Q39.6 318.8 39.6 320.3Q39.6 322.2 38.6 323.6Q37.5 325 35.4 325.5L39.9 333ZM29.9 323.8L33.4 323.8Q35.3 323.8 36.3 322.8Q37.2 321.9 37.2 320.3Q37.2 318.7 36.3 317.9Q35.3 317 33.4 317L29.9 317ZM56.6 317L56.6 323L63.1 323L63.1 324.9L56.6 324.9L56.6 331.1L63.9 331.1L63.9 333L54.2 333L54.2 315L63.9 315L63.9 317ZM80.5 315L80.5 333L78.2 333L78.2 315ZM109.1 320.2Q108.3 318.7 106.9 317.8Q105.5 317 103.6 317Q101.8 317 100.2 317.8Q98.7 318.7 97.9 320.3Q97 321.9 97 324Q97 326.1 97.9 327.7Q98.7 329.3 100.2 330.2Q101.8 331 103.6 331Q106.3 331 108 329.5Q109.7 327.9 109.9 325.2L102.8 325.2L102.8 323.3L112.4 323.3L112.4 325.1Q112.2 327.3 111.1 329.2Q109.9 331 107.9 332.1Q106 333.2 103.6 333.2Q101.1 333.2 99.1 332Q97 330.8 95.8 328.7Q94.6 326.6 94.6 324Q94.6 321.4 95.8 319.3Q97 317.2 99.1 316Q101.1 314.8 103.6 314.8Q106.5 314.8 108.7 316.3Q110.9 317.7 111.9 320.2ZM140.3 315L140.3 333L138 333L138 324.9L128.8 324.9L128.8 333L126.5 333L126.5 315L128.8 315L128.8 322.9L138 322.9L138 315ZM166.3 315L166.3 317L161.4 317L161.4 333L159 333L159 317L154.1 317L154.1 315Z',
};
/** The full logo in its original colors: white and green, no background. Place it on black only: the white would vanish on a light page. */
export const logo = () =>
  `<svg class="logo" viewBox="0 0 168 334" aria-hidden="true" focusable="false"><path class="mark-ring" d="${markPaths.ring}"/><path class="mark-half" d="${markPaths.half}"/><path class="mark-corner" d="${markPaths.corner}"/><path class="logo-gaire" d="${letters.gaire}"/><path class="logo-freight" d="${letters.freight}"/></svg>`;

/** The corner of the mark, used everywhere an arrow is needed. */
export const corner = `<svg class="corner" viewBox="0 1 15 15" aria-hidden="true" focusable="false"><path d="M.5 1H15v14.500A24 24 0 0 0 .5 1Z"/></svg>`;

export const button = ({ href, label, kind = 'plate', attrs = '' }) =>
  `<a class="btn btn-${kind}" href="${href}" ${attrs}><span>${label}</span>${corner}</a>`;

export const submit = (label, attrs = '') =>
  `<button class="btn btn-plate" type="submit" ${attrs}><span>${label}</span>${corner}</button>`;

export const link = (href, label, attrs = '') => `<a class="link" href="${href}" ${attrs}>${label}${corner}</a>`;

/** Panel in one brand color. tone: black, green or white. */
export const sign = ({ tone = 'black', tab = '', body, plate = '', cls = '', tag = 'div', attrs = '' }) =>
  `<${tag} class="${cx('sign', `sign-${tone}`, tab && 'has-tab', cls)}" ${attrs}>${
    tab ? `<p class="sign-tab">${tab}</p>` : ''
  }<div class="sign-face"><div class="sign-body">${body}</div>${plate}</div></${tag}>`;

export const plate = (href, label) => `<a class="sign-plate" href="${href}"><span>${label}</span>${corner}</a>`;

export const pageHead = ({ title, lead, extra = '', cls = '' }) =>
  `<header class="page-head wrap ${cls}"><h1>${title}</h1>${lead || extra ? `<div class="page-head-side">${lead ? `<p class="lead">${lead}</p>` : ''}${extra}</div>` : ''}</header>`;

/** Footage of a truck yard, graded to the logo colors. Decorative, so it has no text alternative.
    `tall` adds a portrait cut for phones. Behaviour in scripts/yard.js. */
const YARD = { wide: [1920, 1080], band: [1600, 720] };
export const yard = ({ cut = 'wide', tall = false, cls = '', eager = false }) => `
<div class="${cx('yard', cls)}" data-yard="${cut}"${tall ? ' data-tall' : ''}>
  <picture>${tall ? '<source media="(max-width:700px) and (orientation:portrait)" srcset="/media/yard-tall.jpg" width="720" height="1280">' : ''}<img src="/media/yard-${cut}.jpg" width="${YARD[cut][0]}" height="${YARD[cut][1]}" alt="" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}></picture>
  <video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>
  ${eager === 'bare' ? '' : yardButton}
</div>`;
export const yardButton = `<button class="yard-btn" type="button" data-yard-toggle hidden aria-label="Pause background video"><svg class="i-pause" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h3.500v12H3zM9.500 2H13v12H9.500z"/></svg><svg class="i-play" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z"/></svg></button>`;

/** Registration numbers, as printed on the live site. */
export const facts = () => `<dl class="facts"><div><dt>USDOT number</dt><dd>${site.dot}</dd></div><div><dt>MC number</dt><dd>${site.mc}</dd></div><div><dt>Founded</dt><dd>${site.founded}</dd></div></dl>`;
export const record = () => `<div class="record on-black" role="group" aria-label="Company registration">${logo()}${facts()}</div>`;

/** Shared closing choice: shippers go green, drivers go black. */
export const fork = () => `
<section class="fork" aria-label="Choose your route">
  <a class="fork-lane fork-green" href="/get-a-quote">
    <span class="fork-who">Shippers and brokers</span>
    <span class="fork-big">Get a quote</span>
    <span class="fork-more">Send the lane and the load. We reply within 24 hours.</span>${corner}
  </a>
  <a class="fork-lane fork-black" href="/become-a-driver">
    <img src="/media/yard-road.jpg" width="1200" height="800" alt="" loading="lazy">
    <span class="fork-who">Professional drivers</span>
    <span class="fork-big">Drive with us</span>
    <span class="fork-more">See the job, then send a short first application.</span>${corner}
  </a>
</section>`;
