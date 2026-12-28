export const SLIPS = 13;
const BURNS = SLIPS - 1;

const HOUR = 60 * 60 * 1000;
const FINAL_HOUR = 21;

export type BurnMode = 'hand' | 'self';
export type Timing = 'day' | 'evening' | 'any';
export type Prefs = { burnMode: BurnMode; timing: Timing };

export type Ritual = {
  /** Shuffled when sealed. The first burns next; the last is the one that's kept. */
  slips: string[];
  /** When each slip except the last is due, in order. */
  times: number[];
  endsAt: number;
  /** Slips that burned by themselves and haven't been shown yet. */
  unseen: number;
};

const WINDOWS: Record<Exclude<Timing, 'any'>, [open: number, close: number]> = {
  day: [8, FINAL_HOUR],
  evening: [19, FINAL_HOUR],
};

export function atHour(day: Date, hour: number, addDays = 0) {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate() + addDays, hour).getTime();
}

export function endOfRitual(day: Date) {
  return atHour(day, FINAL_HOUR);
}

/** Spaces `count` burns evenly from `start` to `end`, counting only the hours `timing` allows. */
export function burnTimes(start: number, end: number, timing: Timing, count = BURNS): number[] {
  const spans: [from: number, to: number][] = [];
  if (timing === 'any') {
    spans.push([start, end]);
  } else {
    const [open, close] = WINDOWS[timing];
    const firstDay = new Date(start);
    for (let day = 0; atHour(firstDay, open, day) < end; day++) {
      const from = Math.max(start, atHour(firstDay, open, day));
      const to = Math.min(end, atHour(firstDay, close, day));
      if (from < to) spans.push([from, to]);
    }
  }

  const total = spans.reduce((sum, [from, to]) => sum + to - from, 0);
  return Array.from({ length: count }, (_, i) => {
    let offset = Math.round((total * (i + 1)) / count);
    for (const [from, to] of spans) {
      if (offset <= to - from) return from + offset;
      offset -= to - from;
    }
    return end;
  });
}

/** A slip nobody burns by hand goes at midnight, but always gets at least two hours. */
export function deadline(due: number) {
  return Math.max(atHour(new Date(due), 0, 1), due + 2 * HOUR);
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function sealRitual(intentions: string[], endsAt: number, timing: Timing, now: number): Ritual {
  return {
    slips: shuffle(intentions.map((text) => text.trim())),
    times: burnTimes(now, endsAt, timing),
    endsAt,
    unseen: 0,
  };
}

export function readyCount(ritual: Ritual, now: number) {
  return ritual.times.filter((due) => due <= now).length;
}

function burn(ritual: Ritual, count: number): Ritual {
  return { ...ritual, slips: ritual.slips.slice(count), times: ritual.times.slice(count) };
}

/** Burns the slip due at `due`, early or on time, unless it already went by itself. */
export function burnByHand(ritual: Ritual, due: number): Ritual {
  return ritual.times[0] === due ? burn(ritual, 1) : ritual;
}

/** Burns every slip whose time ran out. Returns the same object when there are none. */
export function burnOverdue(ritual: Ritual, mode: BurnMode, now: number): Ritual {
  const overdue = ritual.times.filter((due) => (mode === 'self' ? due : deadline(due)) <= now).length;
  if (overdue === 0) return ritual;
  return { ...burn(ritual, overdue), unseen: ritual.unseen + overdue };
}

/** Respaces the slips that aren't due yet; ones already waiting keep their place. */
export function changeTiming(ritual: Ritual, timing: Timing, now: number): Ritual {
  const ready = ritual.times.filter((due) => due <= now);
  const upcoming = ritual.times.length - ready.length;
  if (upcoming === 0) return ritual;
  return { ...ritual, times: [...ready, ...burnTimes(now, ritual.endsAt, timing, upcoming)] };
}
