export const INTENTIONS = 13;
const BURNS = INTENTIONS - 1;

const FIRST_HOUR = 8;
const FINAL_HOUR = 21;

export type BurnMode = 'hand' | 'self';
export type Prefs = { burnMode: BurnMode };

export type Ritual = {
  /** Shuffled when sealed. The first burns next; the last is the one that's kept. */
  intentions: string[];
  /** When each intention except the last is due, in order. */
  times: number[];
  /** Intentions that burned by themselves and haven't been shown yet. */
  unseen: number;
};

export function atHour(day: Date, hour: number, addDays = 0) {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate() + addDays, hour).getTime();
}

export function endOfRitual(day: Date) {
  return atHour(day, FINAL_HOUR);
}

/** Spaces the burns evenly from `start` to `end`, counting only the hours between 8 AM and 9 PM. */
export function burnTimes(start: number, end: number): number[] {
  const spans: [from: number, to: number][] = [];
  const firstDay = new Date(start);
  for (let day = 0; atHour(firstDay, FIRST_HOUR, day) < end; day++) {
    const from = Math.max(start, atHour(firstDay, FIRST_HOUR, day));
    const to = Math.min(end, atHour(firstDay, FINAL_HOUR, day));
    if (from < to) spans.push([from, to]);
  }

  const total = spans.reduce((sum, [from, to]) => sum + to - from, 0);
  return Array.from({ length: BURNS }, (_, i) => {
    let offset = Math.round((total * (i + 1)) / BURNS);
    for (const [from, to] of spans) {
      if (offset <= to - from) return from + offset;
      offset -= to - from;
    }
    return end;
  });
}

/** An intention nobody burns by hand goes at midnight. */
export function deadline(due: number) {
  return atHour(new Date(due), 0, 1);
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function sealRitual(intentions: string[], endsAt: number, now: number): Ritual {
  return {
    intentions: shuffle(intentions.map((text) => text.trim())),
    times: burnTimes(now, endsAt),
    unseen: 0,
  };
}

export function readyCount(ritual: Ritual, now: number) {
  return ritual.times.filter((due) => due <= now).length;
}

function burn(ritual: Ritual, count: number): Ritual {
  return { ...ritual, intentions: ritual.intentions.slice(count), times: ritual.times.slice(count) };
}

/** Burns the intention due at `due`, early or on time, unless it already went by itself. */
export function burnByHand(ritual: Ritual, due: number): Ritual {
  return ritual.times[0] === due ? burn(ritual, 1) : ritual;
}

/** Burns every intention whose time ran out. Returns the same object when there are none. */
export function burnOverdue(ritual: Ritual, mode: BurnMode, now: number): Ritual {
  const overdue = ritual.times.filter((due) => (mode === 'self' ? due : deadline(due)) <= now).length;
  if (overdue === 0) return ritual;
  return { ...burn(ritual, overdue), unseen: ritual.unseen + overdue };
}
