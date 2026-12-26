/* The Persian-only app, server side (app-lang.js): what the server words itself is Persian whatever
   language the profile stored; APP_LANG= gives each profile its own back. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shownLang } from '../app-lang.js';
import { NUDGE_COPY } from '../nudge-copy.js';
import { CHECKIN_COPY } from '../checkin-copy.js';
import { WRAPPED_COPY } from '../wrapped-copy.js';
import { TRAINER_COPY } from '../trainers/push-copy.js';
import { restTimerPush } from '../push-messages.js';

test('every profile is addressed in Persian', () => {
  for (const lang of ['en', 'de-CH', '', undefined]) assert.equal(shownLang(lang), 'fa');
});

test('every push the server words has a Persian text', () => {
  for (const copy of [NUDGE_COPY, CHECKIN_COPY, WRAPPED_COPY, TRAINER_COPY]) assert.ok(copy.fa);
  assert.match(restTimerPush(shownLang('en')).title, /[\u0600-\u06ff]/);
});

test('APP_LANG= (empty) turns it off', async () => {
  process.env.APP_LANG = '';
  const off = await import('../app-lang.js?off');
  assert.equal(off.shownLang('de'), 'de');
  delete process.env.APP_LANG;
});
