// Static build: page modules in src/pages -> plain HTML in dist.
// No dependencies. Run with `node build.mjs`.
import { readdir, readFile, writeFile, mkdir, cp, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

const root = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(root, 'src');
const dist = path.join(root, 'dist');

// Order matters: tokens first, page-specific rules last.
const STYLES = ['tokens', 'base', 'components', 'home', 'pages', 'forms'];

const hash = (s) => createHash('sha256').update(s).digest('hex').slice(0, 8);
const minifyCss = (s) =>
  s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{};,])\s*/g, '$1').trim();

export async function build() {
  const t0 = performance.now();
  await rm(dist, { recursive: true, force: true });
  await mkdir(path.join(dist, 'assets'), { recursive: true });
  await cp(path.join(root, 'public'), dist, { recursive: true });

  const css = minifyCss(
    (await Promise.all(STYLES.map((f) => readFile(path.join(src, 'styles', `${f}.css`), 'utf8')))).join('\n'),
  );
  const cssName = `site.${hash(css)}.css`;
  await writeFile(path.join(dist, 'assets', cssName), css);

  // Browser modules import each other by relative path, so they share one hashed folder.
  const scripts = (await readdir(path.join(src, 'scripts'))).filter((f) => f.endsWith('.js'));
  const bodies = await Promise.all(scripts.map((f) => readFile(path.join(src, 'scripts', f), 'utf8')));
  const jsDir = `assets/js-${hash(bodies.join(''))}`;
  await mkdir(path.join(dist, jsDir), { recursive: true });
  await Promise.all(scripts.map((f, i) => writeFile(path.join(dist, jsDir, f), bodies[i])));

  // A fresh query string lets the dev server rebuild edited modules in a child process or in place.
  const { renderPage } = await import(pathToFileURL(path.join(src, 'components', 'layout.mjs')));
  const { site } = await import(pathToFileURL(path.join(src, 'site.mjs')));
  const files = (await readdir(path.join(src, 'pages'))).filter((f) => f.endsWith('.mjs'));
  const pages = (
    await Promise.all(files.map(async (f) => (await import(pathToFileURL(path.join(src, 'pages', f)))).default))
  ).flat();

  for (const page of pages) {
    const html = renderPage(page, { css: `/assets/${cssName}`, js: `/${jsDir}` });
    const out = page.path === '/404' ? path.join(dist, '404.html') : path.join(dist, page.path, 'index.html');
    await mkdir(path.dirname(out), { recursive: true });
    await writeFile(out, html);
  }

  const indexable = pages.filter((p) => !p.noindex);
  await writeFile(
    path.join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable
      .map((p) => `  <url><loc>${site.url}${p.path}</loc></url>`)
      .join('\n')}\n</urlset>\n`,
  );
  await writeFile(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
  console.log(`Built ${pages.length} pages in ${Math.round(performance.now() - t0)} ms`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await build();
