/**
 * Hero film checks: C48 C49 C50. They look at the muted film that fills the first screen of the home
 * page, at a desktop and a phone size, and hold the three ways an opening film has gone wrong:
 *
 *   C48  the still a visitor sees while the film loads is not the film's own first frame, so the
 *        open is a jump cut from one picture to another
 *   C49  the first shot cuts away too soon (under MIN_FIRST_SHOT seconds), so the open reads as a clip
 *   C50  the film starts before the whole loop is loaded, stops to load once it is
 *        playing, or never starts. The loaded-at-start rule is what makes this hold on any connection: a
 *        film streamed from canplay stops to load on an ordinary one even when the test machine's does not
 *
 * One measurement per page serves all three (two browser windows per size: one with the film blocked,
 * to see the still, and one that plays it). A page with no such film passes all three with a note.
 */
const fail = (item, detail) => ({ item, detail: detail ?? item });

/** The opening shot must hold this long before the first cut or dissolve begins. */
export const MIN_FIRST_SHOT = 5;
/** Mean luminance difference (0 to 255, 64x36 samples) above which the still is another picture. */
export const STILL_LIMIT = 12;
/** Mean luminance difference between frames 0.25 s apart (32x18 samples) that marks a cut. */
export const CUT_LIMIT = 9;
/** Seconds of playback watched for a pause to load. */
const WATCH = 12;
/** A film that has not started this long after the page loaded counts as not starting. */
const START_WAIT = 20;
/** Seconds of film ahead of the playhead under which a stop counts as a stop to load. */
const STARVED = 1;
const STEP = 0.25;
const MEDIA = /\.(mp4|m4v|webm|mov|m3u8)(\?|#|$)/i;

const SIZES = [
  ["desktop", { viewport: { width: 1440, height: 900 } }],
  [
    "phone",
    { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  ],
];

/** Mean absolute difference of two equal-length luminance arrays. */
export function meanDiff(a, b) {
  if (!a?.length || a.length !== b?.length) return Number.NaN;
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]);
  return s / a.length;
}

/**
 * Time of the first cut in a series of frame samples taken every `step` seconds from 0: the first
 * sample that differs from the one before it by more than `limit`. Null when the series never cuts.
 */
export function firstCut(samples, step = STEP, limit = CUT_LIMIT) {
  for (let i = 1; i < samples.length; i++) {
    if (meanDiff(samples[i - 1], samples[i]) > limit) return Math.round((i - 1) * step * 100) / 100;
  }
  return null;
}

/** In-page: records play and stall events of every video, from the first moment of the page. */
const LISTEN = `(() => {
  const log = (window.__wkFilm = []);
  for (const type of ["playing", "waiting"]) {
    document.addEventListener(type, (e) => {
      const v = e.target;
      if (!(v instanceof HTMLVideoElement)) return;
      let ahead = 0;
      for (let k = 0; k < v.buffered.length; k++)
        if (v.buffered.start(k) <= v.currentTime + 0.05 && v.buffered.end(k) > v.currentTime) ahead = v.buffered.end(k) - v.currentTime;
      log.push({ type, at: performance.now(), ct: v.currentTime, ahead, dur: v.duration, i: [...document.querySelectorAll("video")].indexOf(v) });
    }, true);
  }
})();`;

/** In-page: index of the muted video covering at least 40% of the first screen, or -1. */
function heroIndex() {
  const vs = [...document.querySelectorAll("video")];
  let best = -1;
  let bestArea = 0.4 * innerWidth * innerHeight;
  vs.forEach((v, i) => {
    const r = v.getBoundingClientRect();
    const w = Math.min(r.right, innerWidth) - Math.max(r.left, 0);
    const h = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
    const area = Math.max(0, w) * Math.max(0, h);
    if (v.muted && area >= bestArea) {
      best = i;
      bestArea = area;
    }
  });
  return best;
}

/** In-page: the video's box inside the window, for a screenshot clip. */
function clipOf(i) {
  const r = document.querySelectorAll("video")[i].getBoundingClientRect();
  const x = Math.max(0, r.left);
  const y = Math.max(0, r.top);
  return {
    x,
    y,
    width: Math.min(r.right, innerWidth) - x,
    height: Math.min(r.bottom, innerHeight) - y,
  };
}

/** In-page: pause the film, step through its opening and return a luminance sample per step. */
async function sampleShots({ i, step, until }) {
  const v = document.querySelectorAll("video")[i];
  v.pause();
  const c = document.createElement("canvas");
  c.width = 32;
  c.height = 18;
  const g = c.getContext("2d", { willReadFrequently: true });
  const seek = (t) =>
    new Promise((res) => {
      const done = () => res(true);
      v.addEventListener("seeked", done, { once: true });
      // a busy machine can be slow to seek: give it 8 s, then take a paused frame at the right time
      setTimeout(() => res(Math.abs(v.currentTime - t) < 0.05 && v.readyState >= 2), 8000);
      v.currentTime = t;
    });
  const out = [];
  const end = Math.min(until, (v.duration || 0) - 0.05);
  for (let t = 0; t <= end + 1e-6; t += step) {
    if (!(await seek(t))) return { error: `the film would not seek to ${t.toFixed(2)} s` };
    g.drawImage(v, 0, 0, 32, 18);
    let d;
    try {
      d = g.getImageData(0, 0, 32, 18).data;
    } catch {
      return {
        error: "the film is served from another site without CORS, so its frames cannot be read",
      };
    }
    const lum = [];
    for (let k = 0; k < d.length; k += 4)
      lum.push(0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]);
    out.push(lum);
  }
  return { samples: out, duration: v.duration };
}

/** In-page: luminance of a PNG (data URL) scaled to 64x36. */
async function lumaOf(src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 36;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0, 64, 36);
  const d = g.getImageData(0, 0, 64, 36).data;
  const lum = [];
  for (let k = 0; k < d.length; k += 4)
    lum.push(0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]);
  return lum;
}

/** Plays the film at one size and measures all three things. */
async function measureSize(fresh, url, opts) {
  const play = await fresh({ navigate: false, ...opts });
  try {
    const { page } = play;
    await page.addInitScript({ content: LISTEN });
    await page.goto(url, { waitUntil: "load", timeout: 60000 });
    const i = await page.evaluate(heroIndex);
    if (i < 0) return { none: true };

    // wait for it to start
    let started = false;
    for (let w = 0; w < START_WAIT * 4 && !started; w++) {
      started = await page.evaluate((k) => {
        const v = document.querySelectorAll("video")[k];
        return !v.paused && v.currentTime > 0.2;
      }, i);
      if (!started) await page.waitForTimeout(250);
    }
    if (!started) return { i, notStarted: true };

    // watch it play
    for (let w = 0; w < (WATCH + 14) * 4; w++) {
      const [ct, dur] = await page.evaluate((k) => {
        const v = document.querySelectorAll("video")[k];
        return [v.currentTime, v.duration];
      }, i);
      if (ct >= Math.min(WATCH, (Number.isFinite(dur) ? dur : WATCH) - 0.3)) break;
      await page.waitForTimeout(250);
    }
    const log = await page.evaluate(() => window.__wkFilm ?? []);
    const mine = log.filter((e) => e.i === i);
    const first = mine.findIndex((e) => e.type === "playing");
    const start = mine[first];
    // the whole loop in hand: a site that started with 14 s of a 32 s loop loaded still stopped at 9 s
    const need = Number.isFinite(start?.dur) && start.dur > 0 ? start.dur - 0.5 : WATCH;
    const aheadAtStart = start ? Math.round(start.ahead * 10) / 10 : 0;
    const stalls = mine
      .slice(first + 1)
      // a stop to LOAD: the browser had under STARVED seconds of film ahead of it. A stop with the film
      // in hand is the machine's decoder catching up, which a slow test machine shows and a visitor's does not.
      .filter((e) => e.type === "waiting" && e.ct > 0.3 && e.ahead < STARVED)
      .map((e) => Math.round(e.ct * 10) / 10);

    // the film's first frame as shown
    const shots = await page.evaluate(sampleShots, { i, step: STEP, until: MIN_FIRST_SHOT + 3 });
    await page.evaluate(
      (k) =>
        new Promise((res) => {
          const v = document.querySelectorAll("video")[k];
          v.pause();
          v.addEventListener("seeked", () => res(), { once: true });
          setTimeout(res, 4000);
          v.currentTime = 0;
        }),
      i,
    );
    await page.waitForTimeout(400);
    const clip = await page.evaluate(clipOf, i);
    const frame = await page.screenshot({ clip });

    // the still, with every film file refused
    const still = await fresh({ navigate: false, ...opts });
    let stillShot;
    try {
      await still.page.route(MEDIA, (r) => r.abort());
      await still.page.goto(url, { waitUntil: "load", timeout: 60000 });
      await still.page.waitForTimeout(2500);
      stillShot = await still.page.screenshot({ clip: await still.page.evaluate(clipOf, i) });
    } finally {
      await still.close();
    }
    const [a, b] = await Promise.all(
      [stillShot, frame].map((buf) =>
        page.evaluate(lumaOf, `data:image/png;base64,${buf.toString("base64")}`),
      ),
    );
    return {
      i,
      stillDiff: Math.round(meanDiff(a, b) * 10) / 10,
      shots,
      cut: shots.samples ? firstCut(shots.samples) : null,
      stalls,
      aheadAtStart,
      need: Math.round(need * 10) / 10,
    };
  } finally {
    await play.close();
  }
}

const memo = new Map();
/** One measurement per page, shared by the three checks. */
export function measureFilm(fresh, url) {
  if (!memo.has(url)) {
    memo.set(
      url,
      (async () => {
        const out = {};
        for (const [name, opts] of SIZES) out[name] = await measureSize(fresh, url, opts);
        return out;
      })(),
    );
  }
  return memo.get(url);
}

const noFilm = (m) => Object.values(m).every((s) => s.none);

export const C48 = {
  id: "C48",
  title: "the hero film opens on the still shown while it loads",
  viewport: "desktop",
  scope: "home",
  async run({ fresh, url }) {
    const m = await measureFilm(fresh, url);
    if (noFilm(m)) return { fails: [], note: "no hero film" };
    const fails = [];
    for (const [size, s] of Object.entries(m)) {
      if (s.none || s.notStarted) continue;
      if (!(s.stillDiff <= STILL_LIMIT))
        fails.push(
          fail(
            `${size} still differs by ${s.stillDiff}`,
            `${size}: the still shown while the film loads is not its first frame (differs by ${s.stillDiff} of 255, limit ${STILL_LIMIT}), so the film opens on a jump cut; make the poster the film's frame 0`,
          ),
        );
    }
    return {
      fails,
      note: Object.entries(m)
        .map(([k, s]) => `${k} ${s.stillDiff ?? "-"}`)
        .join(", "),
    };
  },
};

export const C49 = {
  id: "C49",
  title: `the hero film's first shot holds at least ${MIN_FIRST_SHOT} s`,
  viewport: "desktop",
  scope: "home",
  async run({ fresh, url }) {
    const m = await measureFilm(fresh, url);
    if (noFilm(m)) return { fails: [], note: "no hero film" };
    const fails = [];
    const errs = [];
    for (const [size, s] of Object.entries(m)) {
      if (s.none || s.notStarted) continue;
      if (s.shots?.error) {
        errs.push(`${size}: ${s.shots.error}`);
        continue;
      }
      if (s.cut != null && s.cut < MIN_FIRST_SHOT)
        fails.push(
          fail(
            `${size} first shot ${s.cut} s`,
            `${size}: the film's first shot holds ${s.cut} s before it changes (at least ${MIN_FIRST_SHOT} s), so the open reads as a clip`,
          ),
        );
    }
    if (!fails.length && errs.length) return { unproven: errs.join("; ") };
    return {
      fails,
      note: Object.entries(m)
        .map(([k, s]) => `${k} ${s.cut == null ? `over ${MIN_FIRST_SHOT}` : s.cut} s`)
        .join(", "),
    };
  },
};

export const C50 = {
  id: "C50",
  title: "the hero film starts and plays without stopping to load",
  viewport: "desktop",
  scope: "home",
  async run({ fresh, url }) {
    const m = await measureFilm(fresh, url);
    if (noFilm(m)) return { fails: [], note: "no hero film" };
    const fails = [];
    for (const [size, s] of Object.entries(m)) {
      if (s.none) continue;
      if (s.notStarted)
        fails.push(
          fail(
            `${size} never started`,
            `${size}: the film had not started ${START_WAIT} s after the page loaded`,
          ),
        );
      else if (s.aheadAtStart < s.need)
        fails.push(
          fail(
            `${size} started with ${s.aheadAtStart} s loaded`,
            `${size}: the film started with ${s.aheadAtStart} s of it loaded (needs all ${s.need} s), so it stops to load on an ordinary connection; load the whole file before it plays`,
          ),
        );
      else if (s.stalls.length)
        fails.push(
          fail(
            `${size} stopped at ${s.stalls.join(", ")} s`,
            `${size}: the film stopped to load at ${s.stalls.join(", ")} s in the first ${WATCH} s; load the whole file before it plays, or cut its size`,
          ),
        );
    }
    return {
      fails,
      note: Object.entries(m)
        .map(([k, s]) => `${k} started with ${s.aheadAtStart ?? "-"} s loaded`)
        .join(", "),
    };
  },
};

export const FILM = [C48, C49, C50];
