/**
 * The local picks board (Jake 12/6, guidebook kit): Claude drafts up to 10 real places per home,
 * each with its source and the day it was checked; Jake keeps, strikes or swaps each one on one
 * board per home before anything reaches a guide. Plain JavaScript so the CLI runs under bare Node.
 */

export const PICK_KINDS = [
  "grocery",
  "coffee",
  "dinner",
  "trail",
  "park",
  "urgent-care",
  "er",
  "day-trip",
  "kids",
  "event",
];
export const MAX_PICKS = 10;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Every problem with a drafted picks file, in plain words. Empty = ready for the board. */
export function checkPicks(file) {
  const errs = [];
  if (!file || typeof file.home !== "string" || !file.home.trim()) errs.push("home is required");
  const picks = Array.isArray(file?.picks) ? file.picks : [];
  if (!picks.length) errs.push("no picks drafted");
  if (picks.length > MAX_PICKS)
    errs.push(`${picks.length} picks drafted; the board takes ${MAX_PICKS} at most`);
  const names = new Set();
  picks.forEach((p, i) => {
    const at = `pick ${i + 1}${p?.name ? ` (${p.name})` : ""}`;
    if (!p?.name?.trim()) errs.push(`${at}: name is required`);
    else if (names.has(p.name.trim().toLowerCase())) errs.push(`${at}: drafted twice`);
    else names.add(p.name.trim().toLowerCase());
    if (!PICK_KINDS.includes(p?.kind))
      errs.push(`${at}: kind must be one of ${PICK_KINDS.join(", ")}`);
    if (!p?.note?.trim()) errs.push(`${at}: note is required (why a guest would go)`);
    if (!/^https:\/\//.test(p?.url ?? "")) errs.push(`${at}: url must be https`);
    if (!p?.source?.trim())
      errs.push(`${at}: source is required (owner notes, a review, the place's own page)`);
    if (!DAY.test(p?.checked ?? ""))
      errs.push(`${at}: checked must be the day it was checked, YYYY-MM-DD`);
  });
  return errs;
}

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** One page per home: each pick with Keep / Strike / Swap, and a button that copies Jake's decisions. */
export function picksBoardHtml(file) {
  const rows = file.picks
    .map(
      (p, i) => `<li class="pick" data-name="${esc(p.name)}">
  <div class="head"><span class="n">${i + 1}</span><h2>${esc(p.name)}</h2><span class="kind">${esc(p.kind)}</span>${p.distance ? `<span class="dist">${esc(p.distance)}</span>` : ""}</div>
  <p class="note">${esc(p.note)}</p>
  <p class="src">Source: ${esc(p.source)}, checked ${esc(p.checked)}. <a href="${esc(p.url)}" target="_blank" rel="noopener">Open the place's page</a></p>
  <fieldset><legend>Your call</legend>
    <label><input type="radio" name="p${i}" value="keep" checked> Keep</label>
    <label><input type="radio" name="p${i}" value="strike"> Strike</label>
    <label><input type="radio" name="p${i}" value="swap"> Swap for</label>
    <input type="text" class="swap" aria-label="Swap ${esc(p.name)} for" placeholder="the place you want instead">
  </fieldset>
</li>`,
    )
    .join("\n");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>Local picks: ${esc(file.home)}</title>
<style>
body{margin:0;background:#f7f4ee;color:#1f1c18;font:17px/1.5 Georgia,"Times New Roman",serif}
main{max-width:760px;margin:0 auto;padding:28px 18px 80px}
h1{font-size:30px;margin:0 0 6px}.lede{color:#5d574e;margin:0 0 24px}
ol{list-style:none;padding:0;margin:0}
.pick{background:#fff;border:1px solid #e2ddd3;border-radius:10px;padding:16px 18px;margin:0 0 14px}
.head{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px 12px}.head h2{font-size:21px;margin:0}
.n{font:600 14px/1 "Helvetica Neue",Arial,sans-serif;color:#8a8276}
.kind,.dist{font:500 13px/1.6 "Helvetica Neue",Arial,sans-serif;background:#efe9de;border-radius:99px;padding:0 10px}
.note{margin:8px 0}.src{font:14px/1.5 "Helvetica Neue",Arial,sans-serif;color:#5d574e;margin:0 0 10px}
fieldset{border:0;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;font:15px "Helvetica Neue",Arial,sans-serif}
legend{font-weight:600;margin-bottom:6px}label{min-height:44px;display:inline-flex;align-items:center;gap:6px}
.swap{flex:1 1 220px;min-height:40px;font:15px "Helvetica Neue",Arial,sans-serif;padding:0 10px;border:1px solid #cfc8bb;border-radius:8px}
button{font:600 16px "Helvetica Neue",Arial,sans-serif;background:#1f1c18;color:#fff;border:0;border-radius:10px;min-height:48px;padding:0 22px;margin-top:10px}
#out{white-space:pre-wrap;font:13px/1.4 Menlo,monospace;background:#fff;border:1px solid #e2ddd3;border-radius:8px;padding:12px;margin-top:14px}
</style></head>
<body><main>
<h1>Local picks: ${esc(file.home)}</h1>
<p class="lede">${file.picks.length} places drafted for the guide, each from a real source. Keep, strike or swap each one. Nothing reaches the guide until you copy your picks back.</p>
<ol>
${rows}
</ol>
<button type="button" id="copy">Copy my picks</button>
<div id="out" hidden></div>
</main>
<script>
document.getElementById("copy").addEventListener("click", async () => {
  const picks = [...document.querySelectorAll(".pick")].map((li, i) => {
    const call = li.querySelector('input[name="p' + i + '"]:checked').value;
    const swap = li.querySelector(".swap").value.trim();
    return { name: li.dataset.name, call, ...(call === "swap" ? { swapFor: swap } : {}) };
  });
  const text = JSON.stringify({ home: ${JSON.stringify(file.home)}, decidedOn: new Date().toISOString().slice(0, 10), picks }, null, 2);
  const out = document.getElementById("out");
  out.hidden = false; out.textContent = text;
  try { await navigator.clipboard.writeText(text); out.prepend("Copied. Paste it back in the chat.\\n\\n"); } catch {}
});
</script>
</body></html>
`;
}

/** Applies Jake's decisions: the picks he kept, in order. Swaps come back as names to draft next. */
export function applyDecisions(file, decisions) {
  if (decisions.home !== file.home)
    throw new Error(`decisions are for ${decisions.home}, not ${file.home}`);
  const byName = new Map(decisions.picks.map((d) => [d.name, d]));
  const missing = file.picks.filter((p) => !byName.has(p.name)).map((p) => p.name);
  if (missing.length) throw new Error(`no decision for: ${missing.join(", ")}`);
  return {
    kept: file.picks.filter((p) => byName.get(p.name).call === "keep"),
    struck: file.picks.filter((p) => byName.get(p.name).call === "strike").map((p) => p.name),
    swaps: decisions.picks
      .filter((d) => d.call === "swap")
      .map((d) => ({ out: d.name, in: d.swapFor ?? "" })),
  };
}
