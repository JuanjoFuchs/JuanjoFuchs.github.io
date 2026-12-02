import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decideSchedule } from './schedule-gate.js';

const EST = '0 21 * * 2-5';
const EDT = '0 16 * * 2-5';

test('2026-12-02 incident: Tuesday 21:00Z slot running at 11:29 ET Wednesday skips', () => {
  const d = decideSchedule(EST, new Date('2026-12-02T16:29:51Z'));
  assert.equal(d.post, false);
  assert.match(d.reason, /running late/);
});

test('EST slot on time (4 PM) posts that day, no rebuild on Wednesday', () => {
  const d = decideSchedule(EST, new Date('2026-12-02T21:05:00Z'));
  assert.deepEqual([d.post, d.campaignDate, d.rebuild], [true, '2026-12-02', false]);
});

test('EST slot delayed 6 h (10 PM ET) still posts its own day', () => {
  const d = decideSchedule(EST, new Date('2026-12-03T03:22:00Z'));
  assert.deepEqual([d.post, d.campaignDate], [true, '2026-12-02']);
});

test('EST slot delayed past Eastern midnight skips', () => {
  const d = decideSchedule(EST, new Date('2026-12-03T05:30:00Z'));
  assert.equal(d.post, false);
});

test('EDT slot in EST skips on offset', () => {
  const d = decideSchedule(EDT, new Date('2026-12-02T13:35:20Z'));
  assert.equal(d.post, false);
  assert.match(d.reason, /offset/);
});

test('EDT slot at noon EDT posts and rebuilds on Tuesday', () => {
  const d = decideSchedule(EDT, new Date('2026-10-20T16:10:00Z'));
  assert.deepEqual([d.post, d.campaignDate, d.rebuild], [true, '2026-10-20', true]);
});

test('EDT slot running late into the next morning skips', () => {
  const d = decideSchedule(EDT, new Date('2026-10-21T13:00:00Z'));
  assert.equal(d.post, false);
});

test('unknown schedule skips', () => {
  assert.equal(decideSchedule('0 9 * * 1', new Date()).post, false);
});
