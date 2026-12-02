#!/usr/bin/env node
/**
 * Decides whether a scheduled Daily Social Promotion run may post.
 *
 * GitHub cron is UTC-only, so each slot is pinned to one Eastern offset:
 *   "0 16 * * 2-5" = noon EDT, "0 21 * * 2-5" = 4 PM EST.
 * A slot posts only when (1) it matches today's offset, and (2) the Eastern
 * clock is at or past that slot's own time on the same Eastern day.
 *
 * Rule 2 exists because GitHub can run a slot many hours late. On 2026-12-02
 * Tuesday's 21:00Z slot ran at 16:29Z Wednesday (11:29 ET), and the old gate,
 * which checked only the offset, posted Wednesday's campaign entry at 11:30.
 *
 * CLI (used by the workflow): node schedule-gate.js "<cron>" [ISO time]
 * prints KEY=VALUE lines for $GITHUB_ENV.
 */

import { fileURLToPath } from 'node:url';

const SLOTS = {
  '0 16 * * 2-5': { offset: '-0400', easternHour: 12 }, // noon EDT
  '0 21 * * 2-5': { offset: '-0500', easternHour: 16 }, // 4 PM EST
};

function easternParts(now) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', hourCycle: 'h23', weekday: 'short',
      timeZoneName: 'longOffset',
    }).formatToParts(now).map((p) => [p.type, p.value]),
  );
  // timeZoneName is like "GMT-05:00"
  const offset = parts.timeZoneName.replace('GMT', '').replace(':', '');
  const dow = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[parts.weekday];
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    hour: Number(parts.hour),
    offset,
    dow,
  };
}

export function decideSchedule(schedule, now = new Date()) {
  const et = easternParts(now);
  const slot = SLOTS[schedule];
  const skip = (reason) => ({ post: false, rebuild: false, campaignDate: et.date, reason });

  if (!slot) return skip(`unknown schedule "${schedule}"`);
  if (slot.offset !== et.offset) {
    return skip(`"${schedule}" is for offset ${slot.offset}; Eastern offset is ${et.offset}`);
  }
  if (et.hour < slot.easternHour) {
    return skip(
      `"${schedule}" fires at ${slot.easternHour}:00 Eastern but it is ${et.hour}:xx on ${et.date}: ` +
      'a previous day\'s slot running late',
    );
  }
  return { post: true, rebuild: et.dow === 2, campaignDate: et.date, reason: 'on time' };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [schedule, iso] = process.argv.slice(2);
  const d = decideSchedule(schedule, iso ? new Date(iso) : new Date());
  console.error(`schedule-gate: ${d.post ? 'post' : 'skip'} (${d.reason})`);
  console.log(`SHOULD_POST_DAILY_SOCIAL=${d.post}`);
  console.log(`SHOULD_REBUILD_JEKYLL=${d.rebuild}`);
  console.log(`CAMPAIGN_DATE=${d.campaignDate}`);
}
