/**
 * Prerenders every route to static HTML after `vite build`, so pages paint before JavaScript
 * loads and link previews (WhatsApp, Facebook) see the right title, description and image.
 *
 * Output:
 *   dist/index.html              home page
 *   dist/<route>/index.html      every other page, incl. one per package
 *   dist/404.html                not-found page (served with status 404)
 *   dist/spa.html                empty app shell (fallback)
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { packages } from '../src/data/packages';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');

const routes = [
  '/',
  '/packages',
  ...packages.map((p) => `/packages/${p.slug}`),
  '/services',
  '/about',
  '/gallery',
  '/contact',
  '/plan-trip',
  '/book',
  '/refund-policy',
  '/terms',
  '/privacy-policy',
];

const HEAD_RE = /<!--head:start-->[\s\S]*?<!--head:end-->/;

async function main() {
  const shell = readFileSync(path.join(dist, 'index.html'), 'utf8');
  if (!shell.includes('<!--app-->') || !HEAD_RE.test(shell)) {
    throw new Error('dist/index.html is missing the <!--app--> or <!--head:start/end--> markers');
  }
  // Keep a clean shell for client-only fallback rendering
  writeFileSync(path.join(dist, 'spa.html'), shell.replace('<!--app-->', ''));

  const entry = pathToFileURL(path.join(ssrDir, 'entry-server.js')).href;
  const { render } = (await import(entry)) as typeof import('../src/entry-server');

  const write = async (url: string, outFile: string) => {
    const { html, head } = await render(url);
    const page = shell.replace(HEAD_RE, head).replace('<!--app-->', html);
    mkdirSync(path.dirname(outFile), { recursive: true });
    writeFileSync(outFile, page);
  };

  for (const url of routes) {
    const out = url === '/' ? path.join(dist, 'index.html') : path.join(dist, url, 'index.html');
    await write(url, out);
  }
  await write('/__not-found__', path.join(dist, '404.html'));

  if (existsSync(ssrDir)) rmSync(ssrDir, { recursive: true, force: true });
  console.log(`Prerendered ${routes.length} routes + 404.html`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
