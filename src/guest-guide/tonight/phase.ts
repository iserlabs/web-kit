/**
 * Which moment of the stay it is, for the "tonight" look. The page runs this
 * exact source in the browser (it is inlined into the page head), and the
 * kit's tests call the same source here, so the tested function and the
 * shipped one cannot drift apart.
 *
 * Inputs, all explicit, so the result never depends on the machine running it:
 * - now: milliseconds since the epoch (the device clock).
 * - deviceOffsetMin: the device's UTC offset in minutes, east positive
 *   (`-new Date().getTimezoneOffset()`). Used only when there are no dates.
 * - stay: the booking, as one ISO 8601 interval of two moments that each carry
 *   their UTC offset: "2026-12-04T16:00-05:00/2026-12-07T10:00-05:00". A date
 *   or time with no offset is refused (no timezone-less strings), and so is an
 *   interval whose end is not after its start; either falls back to the clock.
 *   A "+" read back from a URL as a space is restored.
 * - inHour: the hour the way in opens, house time (15.75 = 3:45 PM).
 *
 * With dates, days and hours are the house's own (the offset in each moment).
 * Without them, the device's local hour decides: 6 PM to 6 AM leads with the
 * way in at night, the rest of the day keeps the guide's own order.
 */

export type StayPhase = "default" | "before" | "arrive" | "stay" | "eve" | "leave";

export type PhaseResult = {
  phase: StayPhase;
  /** The low-glare night palette: 6 PM to 6 AM, house time (device time without dates). */
  night: boolean;
  /** The day of the stay, 1 on arrival day, 0 before it or without dates. */
  day: number;
  /** The hour now, house time (device time without dates), 0 to 24. */
  hour: number;
  /** Whether booking dates decided the phase. */
  dated: boolean;
  /** The booking's last day, YYYY-MM-DD house time, when dated (the checkout ticks are kept per stay). */
  outDay: string;
};

/** The phase function as browser source. ES5, no dependencies. */
export const PHASE_SRC = `function tonightPhase(now, deviceOffsetMin, stay, inHour) {
  var DAY = 86400000, HOUR = 3600000;
  function parse(s) {
    var m = /^(\\d{4})-(\\d{2})-(\\d{2})T(\\d{2}):(\\d{2})(?::(\\d{2})(?:\\.\\d+)?)?(Z|[+-]\\d{2}:?\\d{2})$/.exec(s);
    if (!m) return null;
    var off = 0;
    if (m[7] !== 'Z') {
      var z = m[7].replace(':', '');
      off = (z.charAt(0) === '-' ? -1 : 1) * (parseInt(z.slice(1, 3), 10) * 60 + parseInt(z.slice(3, 5), 10));
    }
    var ms = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)) - off * 60000;
    return isNaN(ms) ? null : { ms: ms, off: off };
  }
  function day(local) { return Math.floor(local / DAY); }
  function hour(local) { return (((local % DAY) + DAY) % DAY) / HOUR; }
  function iso(local) { return new Date(day(local) * DAY).toISOString().slice(0, 10); }
  var a = null, b = null;
  if (typeof stay === 'string') {
    var parts = stay.replace(/ /g, '+').split('/');
    if (parts.length === 2) { a = parse(parts[0]); b = parse(parts[1]); }
    if (!a || !b || b.ms <= a.ms) { a = null; b = null; }
  }
  if (!a || !b) {
    var h0 = hour(now + deviceOffsetMin * 60000);
    var dark = h0 >= 18 || h0 < 6;
    return { phase: dark ? 'arrive' : 'default', night: dark, day: 0, hour: h0, dated: false, outDay: '' };
  }
  var nowIn = now + a.off * 60000, nowOut = now + b.off * 60000;
  var d = day(nowIn) - day(a.ms + a.off * 60000);
  var dOut = day(b.ms + b.off * 60000) - day(nowOut);
  var hIn = hour(nowIn), hOut = hour(nowOut);
  var phase;
  if (d < 0) phase = 'before';
  else if (d === 0) phase = hIn < inHour ? 'before' : 'arrive';
  else if (d === 1 && hIn < 5 && dOut >= 0) phase = 'arrive';
  else if (dOut < 0) phase = 'leave';
  else if (dOut === 0) phase = hOut < 4 ? 'eve' : 'leave';
  else if (dOut === 1 && hOut >= 17) phase = 'eve';
  else phase = 'stay';
  return { phase: phase, night: hOut >= 18 || hOut < 6, day: d < 0 ? 0 : d + 1, hour: phase === 'before' || phase === 'arrive' ? hIn : hOut, dated: true, outDay: iso(b.ms + b.off * 60000) };
}`;

/**
 * The phase for a clock, a device offset, an optional booking interval and the
 * hour the way in opens. Built from PHASE_SRC, the very text the page runs.
 */
export const tonightPhase = new Function(`${PHASE_SRC}\nreturn tonightPhase;`)() as (
  now: number,
  deviceOffsetMin: number,
  stay: string | null,
  inHour: number,
) => PhaseResult;

/** "3:45 PM", "4 PM", "10:00 AM", "Noon" as an hour of the day (15.75), else undefined. */
export function hourOf(text: string | undefined): number | undefined {
  if (!text) return undefined;
  if (/^\s*noon\b/i.test(text)) return 12;
  const m = /^\s*(\d{1,2})(?::(\d{2}))?\s*([AP])\.?M\.?\b/i.exec(text);
  if (!m) return undefined;
  const h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  if (h < 1 || h > 12 || min > 59) return undefined;
  const pm = (m[3] ?? "").toUpperCase() === "P";
  return (h % 12) + (pm ? 12 : 0) + min / 60;
}
