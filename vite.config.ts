import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vitest/config';

// GitHub Pages serves from /<repo>/; a relative base works there and locally.
// Set BASE_PATH (e.g. "/yinyangli-www/") to use an absolute base instead.
const base = process.env.BASE_PATH || './';

// The public URL of the site, e.g. "https://example.com/" or
// "https://user.github.io/yinyangli-www/". CI sets it from GitHub Pages.
// Canonical, Open Graph and sitemap URLs must be absolute, so without it
// they are left out of the build.
const rawSiteUrl = process.env.SITE_URL?.trim();
const siteUrl = rawSiteUrl ? rawSiteUrl.replace(/\/*$/, '/') : '';

function seo(): Plugin {
  return {
    name: 'yinyangli-seo',
    transformIndexHtml() {
      if (!siteUrl) return [];
      const image = `${siteUrl}og-image.jpg`;
      return [
        { tag: 'link', attrs: { rel: 'canonical', href: siteUrl }, injectTo: 'head' },
        { tag: 'meta', attrs: { property: 'og:url', content: siteUrl }, injectTo: 'head' },
        { tag: 'meta', attrs: { property: 'og:image', content: image }, injectTo: 'head' },
        { tag: 'meta', attrs: { name: 'twitter:image', content: image }, injectTo: 'head' },
        {
          tag: 'script',
          attrs: { type: 'application/ld+json' },
          children: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: '阴阳历 Yin-Yang Li',
            alternateName: ['Yin-Yang Li', '阴阳历'],
            url: siteUrl,
            image,
            description:
              'Free Chinese lunar calendar converter: turn Gregorian dates into 农历 lunar dates and back, find your Chinese zodiac animal and element, and list every year of each animal from 1 CE to 9999.',
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'Any',
            browserRequirements: 'Requires JavaScript',
            inLanguage: ['zh-Hans', 'en'],
            isAccessibleForFree: true,
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            license: 'https://www.gnu.org/licenses/gpl-3.0.html',
          }),
          injectTo: 'head',
        },
      ];
    },
    generateBundle() {
      const robots = siteUrl
        ? `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}sitemap.xml\n`
        : 'User-agent: *\nAllow: /\n';
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots });
      if (siteUrl) {
        const today = new Date().toISOString().slice(0, 10);
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source:
            '<?xml version="1.0" encoding="UTF-8"?>\n' +
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
            `  <url><loc>${siteUrl}</loc><lastmod>${today}</lastmod></url>\n` +
            '</urlset>\n',
        });
      }
    },
  };
}

// Files in dist/ that the service worker should not precache: crawler and
// social-preview files, and the worker itself.
const NOT_PRECACHED = new Set(['sw.js', 'robots.txt', 'sitemap.xml', 'og-image.jpg']);

function listFiles(dir: string, prefix = ''): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? listFiles(join(dir, e.name), `${prefix}${e.name}/`)
      : [`${prefix}${e.name}`],
  );
}

// Writes dist/sw.js from src/sw.js, with the list of files to precache and a
// version that changes whenever any of them does, so browsers pick up a
// new deploy.
function serviceWorker(): Plugin {
  let publicDir = '';
  return {
    name: 'yinyangli-sw',
    apply: 'build',
    enforce: 'post',
    configResolved(config) {
      publicDir = config.publicDir;
    },
    generateBundle(_options, bundle) {
      const files = new Map<string, string | Uint8Array>();
      for (const name of publicDir ? listFiles(publicDir) : []) {
        files.set(name, readFileSync(join(publicDir, name)));
      }
      for (const [name, out] of Object.entries(bundle)) {
        files.set(name, out.type === 'chunk' ? out.code : out.source);
      }
      const precache = [...files.keys()]
        .filter((f) => !NOT_PRECACHED.has(f) && !f.endsWith('.map'))
        .sort();
      if (!precache.includes('index.html')) {
        this.error('index.html is not in the bundle yet, so it cannot be precached');
      }
      const source = readFileSync(resolve(import.meta.dirname, 'src/sw.js'), 'utf8');
      const hash = createHash('sha256').update(source);
      for (const f of precache) hash.update(f).update(files.get(f)!);
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source:
          `const VERSION = ${JSON.stringify(hash.digest('hex').slice(0, 12))};\n` +
          `const PRECACHE = ${JSON.stringify(precache)};\n\n${source}`,
      });
    },
  };
}

export default defineConfig({
  base,
  plugins: [seo(), serviceWorker()],
  test: { environment: 'node' },
});
