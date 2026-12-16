import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { extname, resolve } from 'node:path';

if (!process.argv[2]) throw new Error('Indica la carpeta dist de Bancada');
const root = resolve(process.argv[2]);
const output = new URL('../projects/bancada/software-factory-opus/', import.meta.url);
const read = file => readFileSync(root + file, 'utf8');
const sprite = readdirSync(root + '/_astro').find(file => /^icons\..+\.svg$/.test(file));
const icons = read('/_astro/' + sprite).replace('<svg ', '<svg width="0" height="0" aria-hidden="true" ');
const formats = {'.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon','.woff2':'font/woff2'};
function embed(file) {
  const mime = formats[extname(file)];
  if (!mime || file.includes('..')) throw new Error('Recurso inesperado ' + file);
  return 'data:' + mime + ';base64,' + readFileSync(root + file).toString('base64');
}

// Astro's external resource policy no longer matches the offline inline blocks.
function authorize(html) {
  const hashes = { style: new Set(), script: new Set() };
  for (const [, tag, body] of html.matchAll(/<(style|script)(?: type="module")?>([\s\S]*?)<\/\1>/g)) {
    const digest = createHash('sha256').update(body.replace(/\r\n?/g, '\n')).digest('base64');
    hashes[tag].add("'sha256-" + digest + "'");
  }
  return html.replace(/(<meta http-equiv="content-security-policy" content=")([^"]+)"/i,
    (_, prefix, policy) => prefix + policy.replace(/(script|style)-src [^;]*/g,
      (_, tag) => tag + "-src 'self' " + [...hashes[tag]].join(' ')) + '"');
}

for (const [source, target] of [['/index.html','index.html'], ['/legal-notice/index.html','legal.html']]) {
  const html = read(source)
    .replace(/<link[^>]*(?:rel="canonical"|rel="preload")[^>]*>|<meta[^>]*localhost:4322[^>]*>|<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
    .replace(/<script type="module" src="(\/_astro\/[^"]+)"><\/script>/g, (_, file) => '<script type="module">' + read(file) + '</script>')
    .replace(/<link[^>]*href="(\/_astro\/[^"]+\.css)"[^>]*>/g, (_, file) => '<style>' + read(file) + '</style>')
    .replace(/url\((\/_astro\/[^)]+)\)/g, (_, file) => 'url(' + embed(file) + ')')
    .replace(/\/_astro\/icons\.[^"]+\.svg#/g, '#')
    .replace(/<body[^>]*>/, body => body + icons)
    .replace(/(src|href)="(\/_astro\/[^"]+)"/g, (_, attr, file) => attr + '="' + embed(file) + '"')
    .replaceAll('href="/legal-notice/"','href="legal.html"')
    .replaceAll('href="/#', target === 'legal.html' ? 'href="index.html#' : 'href="#')
    .replaceAll('href="/"','href="index.html"');
  if (html.includes('/_astro/')) throw new Error('Quedan rutas de Astro sin convertir');
  writeFileSync(new URL(target, output), authorize(html));
}
