import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { extname, resolve } from 'node:path';

if (!process.argv[2]) throw new Error('Indica la carpeta dist de Bancada');
const root = resolve(process.argv[2]);
const version = process.argv[3] || 'software-factory-opus';
const pages = [['/index.html','index.html'], ['/legal-notice/index.html','legal.html']];
if (version === 'software-factory-v2-astra') {
  pages.push(['/alta/index.html','alta.html'], ['/404.html','404.html']);
} else if (version === 'software-factory-v2-haiku') {
  pages.push(['/product/index.html','product.html'], ['/pricing/index.html','pricing.html'], ['/about/index.html','about.html'], ['/404.html','404.html']);
} else if (version !== 'software-factory-opus') {
  throw new Error('Versión de Software Factory desconocida');
}
const output = new URL('../projects/bancada/' + version + '/', import.meta.url);
mkdirSync(output, {recursive:true});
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

for (const [source, target] of pages) {
  const html = read(source)
    .replace(/<link[^>]*(?:rel="canonical"|rel="preload")[^>]*>|<meta[^>]*localhost:\d+[^>]*>|<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
    .replace(/<meta (?:property="og:(?:url|image[^"]*)"|name="twitter:[^"]*")[^>]*>/g, '')
    .replace(/<script type="module" src="(\/_astro\/[^"]+)"><\/script>/g, (_, file) => '<script type="module">' + read(file) + '</script>')
    .replace(/<link[^>]*href="(\/_astro\/[^"]+\.css)"[^>]*>/g, (_, file) => '<style>' + read(file) + '</style>')
    .replace(/url\((\/_astro\/[^)]+)\)/g, (_, file) => 'url(' + embed(file) + ')')
    .replace(/\/_astro\/icons\.[^"]+\.svg#/g, '#')
    .replace(/<body[^>]*>/, body => body + icons)
    .replace(/(src|href)="(\/_astro\/[^"]+)"/g, (_, attr, file) => attr + '="' + embed(file) + '"')
    .replaceAll('href="/legal-notice/"','href="legal.html"')
    .replaceAll('href="/#', target !== 'index.html' ? 'href="index.html#' : 'href="#')
    .replaceAll('href="/alta/"','href="alta.html"')
    .replaceAll('href="/"','href="index.html"')
    .replace(/href="\/(product|pricing|about)\/"/g, (_, slug) => 'href="' + slug + '.html"');
  if (html.includes('/_astro/')) throw new Error('Quedan rutas de Astro sin convertir');
  writeFileSync(new URL(target, output), authorize(html));
}
