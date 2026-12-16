import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

for (const file of ['index.html', 'legal.html']) {
  const page = readFileSync(new URL('../projects/bancada/software-factory-opus/' + file, import.meta.url), 'utf8');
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
