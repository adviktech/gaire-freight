// Local preview server. `node serve.mjs` serves dist; `--watch` rebuilds when src or public changes.
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { watch } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(root, 'dist');
const port = Number(process.env.PORT) || 4321;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2',
  '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json',
};

const rebuild = () => spawnSync(process.execPath, [path.join(root, 'build.mjs')], { stdio: 'inherit' });

if (process.argv.includes('--watch')) {
  rebuild();
  let timer;
  for (const dir of ['src', 'public']) {
    watch(path.join(root, dir), { recursive: true }, () => {
      clearTimeout(timer);
      timer = setTimeout(rebuild, 80);
    });
  }
}

http
  .createServer(async (req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    let file = path.join(dist, pathname);
    if (!file.startsWith(dist)) return res.writeHead(403).end();
    try {
      if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html');
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-cache' });
      res.end(body);
    } catch {
      const body = await readFile(path.join(dist, '404.html')).catch(() => 'Not found. Run `npm run build` first.');
      res.writeHead(404, { 'content-type': TYPES['.html'] });
      res.end(body);
    }
  })
  .listen(port, '127.0.0.1', () => console.log(`Preview: http://localhost:${port}`));
