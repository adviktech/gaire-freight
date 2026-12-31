import { site, nav } from '../site.mjs';
import { esc, logo, corner } from './ui.mjs';

const brand = `<a class="brand" href="/" aria-label="${site.name}, home">${logo()}<span class="brand-name">Gaire <span>Freight Line</span></span></a>`;

const header = (path) => `
<header class="site-header" data-header>
  <div class="wrap header-row">
    ${brand}
    <nav class="nav" id="nav" aria-label="Main">
      <ul>${nav
        .map((n) => `<li><a href="${n.href}"${path === n.href || path.startsWith(`${n.href}/`) ? ' aria-current="page"' : ''}>${n.label}</a></li>`)
        .join('')}</ul>
      <div class="nav-extra">
        <a href="${site.phone.href}">${site.phone.label}</a>
        <a href="mailto:${site.email}">${site.email}</a>
      </div>
    </nav>
    <div class="header-actions">
      <button class="theme" type="button" data-theme-toggle aria-pressed="false" aria-label="Night mode"><span class="theme-lamp" aria-hidden="true"></span></button>
      <a class="btn btn-plate btn-small" href="/get-a-quote"><span>Get a quote</span>${corner}</a>
      <button class="menu" type="button" data-menu aria-expanded="false" aria-controls="nav"><span class="menu-label">Menu</span><span class="menu-bars" aria-hidden="true"></span></button>
    </div>
  </div>
</header>`;

const footer = () => `
<footer class="site-footer">
  <div class="wrap footer-grid">
    <div class="footer-contact">
      <p class="open-now" data-open-now><span class="open-dot" aria-hidden="true"></span><span data-open-text>${site.hours[0].days}, ${site.hours[0].time}</span></p>
      <a class="footer-phone" href="${site.phone.href}">${site.phone.label}</a>
      <a class="link" href="mailto:${site.email}">${site.email}</a>
    </div>
    <nav aria-label="Footer"><ul class="footer-nav">${[...nav, { href: '/get-a-quote', label: 'Get a quote' }]
      .map((n) => `<li><a href="${n.href}">${n.label}</a></li>`)
      .join('')}</ul></nav>
    <address>
      ${site.legalName}<br>${site.address.street}<br>${site.address.city}, ${site.address.state} ${site.address.zip}
      <dl class="hours">${site.hours.map((h) => `<div><dt>${h.days}</dt><dd>${h.time}</dd></div>`).join('')}</dl>
    </address>
  </div>
  <div class="wrap footer-base">
    ${brand}
    <p>MC ${site.mc} &nbsp; USDOT ${site.dot}</p>
    <ul><li><a href="/privacy">Privacy</a></li><li><a href="/terms">Terms</a></li></ul>
    <p>&copy; ${new Date().getFullYear()} ${site.legalName}</p>
  </div>
</footer>`;

const orgSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: site.legalName,
  url: site.url,
  logo: `${site.url}/icon.svg`,
  foundingDate: String(site.founded),
  email: site.email,
  telephone: '+1-336-442-1139',
  address: {
    '@type': 'PostalAddress',
    streetAddress: site.address.street,
    addressLocality: site.address.city,
    addressRegion: site.address.state,
    postalCode: site.address.zip,
    addressCountry: 'US',
  },
  identifier: [
    { '@type': 'PropertyValue', propertyID: 'USDOT', value: site.dot },
    { '@type': 'PropertyValue', propertyID: 'MC', value: site.mc },
  ],
};

export function renderPage(page, assets) {
  const title = page.path === '/' || page.article ? page.title : `${page.title} | ${site.name}`;
  const scripts = ['main', ...(page.scripts ?? [])];
  const schema = [page.path === '/' ? orgSchema : null, page.schema].filter(Boolean);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(page.description)}">
${page.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${site.url}${page.path}">`}
<meta property="og:type" content="${page.article ? 'article' : 'website'}">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${site.url}${page.path}">
<meta property="og:image" content="${site.url}/og.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0b0d0c">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/barlow-condensed-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/dm-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<script>(()=>{const d=document.documentElement,g=k=>{try{return localStorage.getItem(k)}catch{return null}};d.classList.add('js');if(g('gfl-theme')==='night')d.dataset.theme='night';if(new URLSearchParams(location.search).has('review'))d.classList.add('review')})()</script>
<link rel="stylesheet" href="${assets.css}">
${scripts.map((s) => `<script type="module" src="${assets.js}/${s}.js"></script>`).join('\n')}
${schema.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n')}
</head>
<body class="${page.bodyClass ?? ''}">
<a class="skip" href="#main">Skip to content</a>
${header(page.path)}
<main id="main" tabindex="-1">
${page.body}
</main>
${footer()}
</body>
</html>
`;
}
