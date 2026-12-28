import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  burnByHand,
  burnOverdue,
  burnTimes,
  deadline,
  readyCount,
  sealRitual,
} from './ritual.ts';

const at = (day: number, hour: number, minute = 0) => new Date(2027, 0, day, hour, minute).getTime();
const intentions = Array.from({ length: 13 }, (_, i) => `Intention ${i + 1}`);
const gaps = (times: number[]) => times.slice(1).map((time, i) => time - times[i]);

test('every burn is between 8 AM and 9 PM, even when several share a day', () => {
  for (const end of [2, 3, 7, 13, 40]) {
    const times = burnTimes(at(1, 22, 30), at(end, 21));
    assert.equal(times.length, 12);
    assert.equal(times[11], at(end, 21));
    assert.ok(gaps(times).every((gap) => gap > 0));
    for (const time of times) {
      const hour = new Date(time).getHours() + new Date(time).getMinutes() / 60;
      assert.ok(hour >= 8 && hour <= 21, new Date(time).toString());
    }
  }
});

test('burns are evenly spaced: twelve full days get one each', () => {
  const times = burnTimes(at(1, 8), at(12, 21));
  assert.deepEqual(
    times,
    Array.from({ length: 12 }, (_, i) => at(i + 1, 21)),
  );
});

test('an ignored intention burns at midnight', () => {
  assert.equal(deadline(at(1, 9)), at(2, 0));
  assert.equal(deadline(at(1, 21)), at(2, 0));
});

test('by hand: a ready intention burns', () => {
  const ritual = sealRitual(intentions, at(12, 21), at(1, 8));
  assert.equal(readyCount(ritual, at(1, 21)), 1);
  const burned = burnByHand(ritual, ritual.times[0]);
  assert.deepEqual(burned.intentions, ritual.intentions.slice(1));
  assert.equal(readyCount(burned, at(1, 22)), 0);
});

test('by hand: burning early uses up the next turn and leaves the rest alone', () => {
  const ritual = sealRitual(intentions, at(12, 21), at(1, 8));
  const burned = burnByHand(ritual, ritual.times[0]);
  assert.deepEqual(burned.times, ritual.times.slice(1));
  assert.equal(burnOverdue(burned, 'self', at(1, 23)), burned);
});

test('by hand: an intention that already burned by itself does not take another with it', () => {
  const ritual = sealRitual(intentions, at(12, 21), at(1, 8));
  const settled = burnOverdue(ritual, 'hand', at(2, 0));
  assert.equal(burnByHand(settled, ritual.times[0]), settled);
});

test('overdue intentions burn by themselves, sooner in self mode', () => {
  const ritual = sealRitual(intentions, at(12, 21), at(1, 8));
  assert.equal(burnOverdue(ritual, 'hand', at(1, 23)), ritual);
  assert.equal(burnOverdue(ritual, 'hand', at(2, 0)).intentions.length, 12);
  assert.equal(burnOverdue(ritual, 'self', at(1, 21)).intentions.length, 12);
  const later = burnOverdue(ritual, 'hand', at(4, 12));
  assert.equal(later.intentions.length, 10);
  assert.equal(later.unseen, 3);
});

test('exactly one of the thirteen survives', () => {
  for (const mode of ['hand', 'self'] as const) {
    const ritual = sealRitual(intentions, at(12, 21), at(1, 12));
    const { intentions: left, times } = burnOverdue(ritual, mode, at(20, 0));
    assert.equal(left.length, 1);
    assert.equal(times.length, 0);
    assert.ok(intentions.includes(left[0]));
  }
});
