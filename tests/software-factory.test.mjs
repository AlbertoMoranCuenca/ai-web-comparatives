import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const versions = {
  'software-factory-opus': ['index.html', 'legal.html'],
  'software-factory-v2-astra': ['index.html', 'legal.html', 'alta.html', '404.html'],
  'software-factory-v2-haiku': ['index.html', 'product.html', 'pricing.html', 'about.html', 'legal.html', '404.html'],
};

for (const file of Object.entries(versions).flatMap(([version, files]) => files.map(name => version + '/' + name))) {
  const page = readFileSync(new URL('../projects/bancada/' + file, import.meta.url), 'utf8');
  test(file + ' works without an Astro server', () => {
    assert.doesNotMatch(page, /localhost:\d+|\/_astro\/|(?:href|src)="\//);
    for (const [, href] of page.matchAll(/<a\s[^>]*?href="([^"#]+)[^"]*"/g)) {
      if (href.startsWith('https://')) continue;
      assert.ok(versions[file.split('/')[0]].includes(href), 'Unexpected link ' + href);
    }
  });
  const policy = page.match(/<meta http-equiv="content-security-policy" content="([^"]+)"/i)?.[1];
  for (const tag of ['style','script']) {
    test(file + ' authorizes embedded ' + tag + ' blocks', () => {
      const directive = policy?.split(';').map(d => d.trim()).find(d => d.startsWith(tag + '-src '));
      assert.ok(directive);
      const blocks = [...page.matchAll(new RegExp('<' + tag + '(?: type="module")?>([\\s\\S]*?)</' + tag + '>', 'g'))];
      assert.ok(blocks.length);
      for (const [, body] of blocks) {
        const hash = createHash('sha256').update(body.replace(/\r\n?/g, '\n')).digest('base64');
        assert.ok(directive.includes("'sha256-" + hash + "'"), 'Blocked inline ' + tag);
      }
    });
  }
}
