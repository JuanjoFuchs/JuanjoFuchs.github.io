// Needs `npm install` in scripts/ first: the poster loads the X and LinkedIn clients.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findLayoutLine } from './extract-social-content.js';

const POSTER = path.join(path.dirname(fileURLToPath(import.meta.url)), 'post-daily-social.js');

/** Dry-run the poster on a one-day campaign whose last tweet ends with `tail`. */
function dryRun(tail, linkedIn = 'A LinkedIn post.\n\n#Kindle #DIY') {
  const posts = fs.mkdtempSync(path.join(os.tmpdir(), 'social-'));
  try {
    fs.writeFileSync(path.join(posts, '2026-12-29-a-post.md'), `---
title: "A post"
permalink: /blog/a-post
---

Body.

{% comment %}
## Social Campaign

CAMPAIGN: a_20261229

### Tuesday

DATE: 2026-12-29

#### LinkedIn Post

${linkedIn}

#### X/Twitter Thread

Tweet 1:
First tweet.

Tweet 2:
Last tweet.${tail}

{% endcomment %}
`);
    const r = spawnSync(process.execPath, [POSTER, '--date', '2026-12-29', '--dry-run', '--posts-dir', posts], { encoding: 'utf8' });
    return { status: r.status, out: r.stdout + r.stderr };
  } finally {
    fs.rmSync(posts, { recursive: true, force: true });
  }
}

test('2026-12-29 incident: a divider that ends the campaign stays out of the last tweet', () => {
  const { status, out } = dryRun('\n\n---');
  assert.equal(status, 0, out);
  assert.match(out, /Tweet 2:\n {4}\| Last tweet\.\n/);
  assert.doesNotMatch(out, /\| -{3}/);
  assert.match(out, /failures: 0/);
});

test('the dry run prints the exact text of every piece', () => {
  const { out } = dryRun('');
  assert.match(out, /LinkedIn text:\n {4}\| A LinkedIn post\./);
  assert.match(out, /Tweet 1:\n {4}\| First tweet\./);
});

test('a layout line inside a tweet is refused, not posted', () => {
  const { out } = dryRun('\n\n---\nMore text.');
  assert.match(out, /X\/Twitter failed: not posted.*"---"/);
  assert.match(out, /failures: 1/);
});

test('a layout line inside a LinkedIn post is refused, not posted', () => {
  const { out } = dryRun('', 'A LinkedIn post.\n\nSUBJECT: a newsletter line');
  assert.match(out, /LinkedIn failed: not posted.*SUBJECT:/);
});

test('findLayoutLine names layout lines and leaves ordinary text alone', () => {
  for (const line of ['---', '## Newsletter', 'KIT_SENT: 2026-12-29', 'Tweet 4:', '{% endcomment %}', '\\#\\# Newsletter']) {
    assert.notEqual(findLayoutLine(`Text.\n${line}`), null, line);
  }
  for (const text of ['#Kindle #DIY', '\\#Kindle', 'Note: this is prose', 'one - two', '- a list item']) {
    assert.equal(findLayoutLine(text), null, text);
  }
});
