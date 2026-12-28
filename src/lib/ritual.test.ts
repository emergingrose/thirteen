import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  burnByHand,
  burnOverdue,
  burnTimes,
  changeTiming,
  deadline,
  endOfRitual,
  readyCount,
  sealRitual,
  type Timing,
} from './ritual.ts';

const HOUR = 3_600_000;
const at = (day: number, hour: number, minute = 0) => new Date(2027, 0, day, hour, minute).getTime();
const intentions = Array.from({ length: 13 }, (_, i) => `Intention ${i + 1}`);
const gaps = (times: number[]) => times.slice(1).map((time, i) => time - times[i]);

test('any hour: gaps are equal and the last burn is at the end', () => {
  const times = burnTimes(at(1, 9), at(5, 21), 'any');
  assert.equal(times.length, 12);
  assert.equal(times[11], at(5, 21));
  assert.deepEqual(new Set(gaps(times)), new Set([9 * HOUR]));
});

test('day: every burn is between 8 AM and 9 PM, even when several share a day', () => {
  for (const end of [2, 3, 7, 13, 40]) {
    const times = burnTimes(at(1, 22, 30), at(end, 21), 'day');
    assert.equal(times.length, 12);
    assert.equal(times[11], at(end, 21));
    assert.ok(gaps(times).every((gap) => gap > 0));
    for (const time of times) {
      const hour = new Date(time).getHours() + new Date(time).getMinutes() / 60;
      assert.ok(hour >= 8 && hour <= 21, new Date(time).toString());
    }
  }
});

test('evening: twelve evenings get one burn each', () => {
  const times = burnTimes(at(1, 12), at(12, 21), 'evening');
  assert.deepEqual(
    times,
    Array.from({ length: 12 }, (_, i) => at(i + 1, 21)),
  );
});

test('evening: burns share an evening when the date is close', () => {
  const times = burnTimes(at(1, 12), at(3, 21), 'evening');
  assert.deepEqual(times.slice(0, 4), [at(1, 19, 30), at(1, 20), at(1, 20, 30), at(1, 21)]);
  assert.equal(times[11], at(3, 21));
});

test('an ignored slip burns at midnight, with at least two hours of grace', () => {
  assert.equal(deadline(at(1, 9)), at(2, 0));
  assert.equal(deadline(at(1, 23)), at(2, 1));
});

test('by hand: a ready slip burns', () => {
  const ritual = sealRitual(intentions, at(12, 21), 'evening', at(1, 12));
  assert.equal(readyCount(ritual, at(1, 21)), 1);
  const burned = burnByHand(ritual, ritual.times[0]);
  assert.deepEqual(burned.slips, ritual.slips.slice(1));
  assert.equal(readyCount(burned, at(1, 22)), 0);
});

test('by hand: burning early uses up the next turn and leaves the rest alone', () => {
  const ritual = sealRitual(intentions, at(12, 21), 'evening', at(1, 12));
  const burned = burnByHand(ritual, ritual.times[0]);
  assert.deepEqual(burned.times, ritual.times.slice(1));
  assert.equal(burnOverdue(burned, 'self', at(1, 23)), burned);
});

test('by hand: a slip that already burned by itself does not take another with it', () => {
  const ritual = sealRitual(intentions, at(12, 21), 'evening', at(1, 12));
  const settled = burnOverdue(ritual, 'hand', at(2, 0));
  assert.equal(burnByHand(settled, ritual.times[0]), settled);
});

test('overdue slips burn by themselves, sooner in self mode', () => {
  const ritual = sealRitual(intentions, at(12, 21), 'evening', at(1, 12));
  assert.equal(burnOverdue(ritual, 'hand', at(1, 23)), ritual);
  assert.equal(burnOverdue(ritual, 'hand', at(2, 0)).slips.length, 12);
  assert.equal(burnOverdue(ritual, 'self', at(1, 21)).slips.length, 12);
  const later = burnOverdue(ritual, 'hand', at(4, 12));
  assert.equal(later.slips.length, 10);
  assert.equal(later.unseen, 3);
});

test('exactly one of the thirteen survives', () => {
  for (const mode of ['hand', 'self'] as const) {
    const ritual = sealRitual(intentions, at(12, 21), 'day', at(1, 12));
    const { slips, times } = burnOverdue(ritual, mode, at(20, 0));
    assert.equal(slips.length, 1);
    assert.equal(times.length, 0);
    assert.ok(intentions.includes(slips[0]));
  }
});

test('changing the timing keeps waiting slips, the count and the end', () => {
  const ritual = sealRitual(intentions, endOfRitual(new Date(2027, 0, 12)), 'evening', at(1, 12));
  for (const timing of ['any', 'day', 'evening'] as Timing[]) {
    const changed = changeTiming(ritual, timing, at(2, 22));
    assert.equal(changed.times.length, 12);
    assert.deepEqual(changed.times.slice(0, 2), ritual.times.slice(0, 2));
    assert.ok(changed.times[2] > at(2, 22));
    assert.equal(changed.times[11], at(12, 21));
  }
});
