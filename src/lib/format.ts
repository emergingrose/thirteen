const DAY = 24 * 60 * 60 * 1000;

function startOfDay(time: number) {
  return new Date(time).setHours(0, 0, 0, 0);
}

function formatClock(date: Date) {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

/** "midnight" or "1:30 AM" */
export function formatDeadline(time: number) {
  const date = new Date(time);
  return date.getHours() === 0 && date.getMinutes() === 0 ? 'midnight' : formatClock(date);
}

/** "today at 9:00 PM", "tomorrow at 9:00 PM", "on Fri, Jan 8 at 9:00 PM" */
export function formatWhen(time: number, now: number) {
  const date = new Date(time);
  const clock = formatClock(date);
  const daysAway = Math.round((startOfDay(time) - startOfDay(now)) / DAY);
  if (daysAway === 0) return `today at ${clock}`;
  if (daysAway === 1) return `tomorrow at ${clock}`;
  const day = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  return `on ${day} at ${clock}`;
}

export function formatPace(times: number[], now: number) {
  const days = Math.round((startOfDay(times[times.length - 1]) - startOfDay(now)) / DAY);
  const gap = days / times.length;
  if (gap >= 1.5) return `about one every ${Math.round(gap)} days`;
  if (gap > 0.67) return 'about one a day';
  return `about ${Math.round(1 / gap)} a day`;
}
