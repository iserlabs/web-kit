/**
 * The "tonight" look's stylesheet, from the hybrid board's direction 1
 * prototype (guide-hybrid-board/proto/d1.html). Day and night palettes in
 * OKLCH; corners 14 outside, 8 inside; with reduced motion nothing moves.
 */
export const TONIGHT_CSS = `:root{
  color-scheme: light;
  --ground: oklch(0.975 0.008 85);
  --raised: oklch(0.995 0.004 85);
  --ink: oklch(0.24 0.02 255);
  --muted: oklch(0.43 0.02 255);
  --hairline: rgb(0 0 0 / 0.1);
  --accent: oklch(0.50 0.13 42);
  --on-accent: oklch(0.99 0.005 85);
  --scrim: rgb(10 12 20 / 0.86);
  --r: 14px; --pad: 16px; --r-in: 8px;
  --display: "Schibsted Grotesk", "Schibsted Grotesk Fallback", "Atkinson Hyperlegible", sans-serif;
  --text: "Atkinson Hyperlegible", "Atkinson Hyperlegible Fallback", "Schibsted Grotesk", sans-serif;
  --s1: 13px; --s2: 16px; --s3: 19px; --s4: 24px; --s5: 34px; --s6: 46px;
}
html.night{
  color-scheme: dark;
  --ground: oklch(0.19 0.02 255);
  --raised: oklch(0.245 0.022 255);
  --ink: oklch(0.96 0.008 85);
  --muted: oklch(0.80 0.015 85);
  --hairline: rgb(255 255 255 / 0.12);
  --accent: oklch(0.82 0.13 75);
  --on-accent: oklch(0.2 0.02 255);
}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-padding-bottom:84px}
body{margin:0;background:var(--ground);color:var(--ink);font:400 var(--s2)/1.5 var(--text);padding-bottom:84px}
html.ready body{transition:background-color .3s,color .3s}
a{color:inherit}
h1,h2,h3{font-family:var(--display);margin:0;text-wrap:balance}
p{text-wrap:pretty}
.wrap{max-width:560px;margin:0 auto;padding:0 20px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}

/* the first screen */
.first{min-height:100vh;min-height:100dvh;display:flex;flex-direction:column}
.photo{position:relative;height:40vh;height:40dvh;min-height:260px;max-height:460px;overflow:hidden;background:var(--raised)}
.photo img{width:100%;height:100%;object-fit:cover;display:block;object-position:var(--pos,50% 50%)}
.photo .id{position:absolute;left:20px;right:20px;bottom:16px;z-index:1;color:oklch(0.99 0.005 85)}
/* The scrim sits behind the words, sized by them: at 0.86 the brightest photo pixel under any
   letter is held to a luminance of 0.14, so the near-white type keeps 5:1 or more (WCAG AA,
   4.5:1, even for the small town line) over any photograph. It fades out above the words, so
   the photo's subject, set by its focus, stays clear above the title. */
.photo .id::before{content:"";position:absolute;z-index:-1;left:-20px;right:-20px;bottom:-16px;top:-64px;background:linear-gradient(to top, var(--scrim) calc(100% - 64px), rgb(10 12 20 / 0) 100%)}
.photo .town{font:700 var(--s1)/1.2 var(--text);letter-spacing:.06em;text-transform:uppercase}
.photo h1{font-size:var(--s6);line-height:1;font-weight:800;letter-spacing:-0.02em;margin-top:6px}
.brand{position:absolute;top:0;left:0;right:0;z-index:1;padding:14px 20px 40px;color:oklch(0.99 0.005 85);font:700 var(--s1)/1.2 var(--text);letter-spacing:.06em;text-transform:uppercase;background:linear-gradient(to bottom, var(--scrim) calc(100% - 26px), rgb(10 12 20 / 0))}
.first > .wrap{flex:1;display:flex;flex-direction:column;width:100%}
.clock{padding:14px 0 6px}
.clock .row{display:flex;justify-content:space-between;align-items:baseline;gap:12px}
.clock .lbl{font:700 var(--s1)/1.2 var(--text);letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.clock output{font:700 var(--s3)/1.2 var(--display);text-align:right}

.now{background:var(--raised);border-radius:var(--r);padding:18px var(--pad) var(--pad);margin:10px 0 18px}
html.ready .now{transition:background-color .3s}
.now h2{font-size:var(--s5);line-height:1.05;font-weight:800;letter-spacing:-0.01em}
.now .sub{color:var(--muted);margin:8px 0 0}
.tiles{display:grid;grid-template-columns:1fr 1fr;gap:14px 16px;margin:16px 0 4px}
.tile .k{display:block;font:700 var(--s1)/1.2 var(--text);letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.tile .n{display:block;font:800 var(--s4)/1.1 var(--display);margin:4px 0 2px}
.tile .v{display:block;font-size:var(--s1);line-height:1.35;color:var(--muted)}
.acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 20px;border-radius:var(--r-in);font:700 var(--s2)/1 var(--text);text-decoration:none;border:1.5px solid currentColor;background:transparent;color:var(--ink);cursor:pointer;text-align:center}
.btn.fill{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
.peek{display:grid;grid-template-columns:84px 1fr;gap:12px;align-items:center;margin-top:14px}
.peek.bare{grid-template-columns:1fr}
.peek img{width:84px;height:84px;object-fit:cover;border-radius:var(--r-in)}
.peek b{display:block;font:700 var(--s3)/1.2 var(--display)}
.peek span{font-size:var(--s1);color:var(--muted)}
.quick{list-style:none;margin:14px 0 0;padding:0}
.quick li{padding:12px 0;border-top:1px solid var(--hairline)}
.quick b{display:block;font-family:var(--display);font-size:var(--s3)}
.check{list-style:none;margin:14px 0 0;padding:0}
.check li{border-top:1px solid var(--hairline)}
.check label{display:grid;grid-template-columns:28px 1fr;gap:10px;padding:12px 0;cursor:pointer;min-height:48px}
.check input{width:24px;height:24px;margin:2px 0 0;accent-color:var(--accent)}
.check b{display:block}
.check span{font-size:var(--s1);color:var(--muted)}
.check input:checked + div b{text-decoration:line-through;text-decoration-thickness:2px}
.count{font:700 var(--s3)/1.2 var(--display);margin-top:12px}

/* the column: one long guide, reordered to follow the stay */
main{display:block}
section.part{padding:56px 0 8px}
section.part > .wrap > h2{font-size:var(--s5);line-height:1.08;font-weight:800;letter-spacing:-0.01em}
section.part .lede{color:var(--muted);margin:10px 0 0}
ol.steps{list-style:none;margin:18px 0 0;padding:0;position:relative}
ol.steps > li{display:grid;grid-template-columns:40px 1fr;gap:12px;padding:0 0 26px;position:relative}
ol.steps > li::before{content:"";position:absolute;left:19px;top:40px;bottom:0;width:2px;background:var(--hairline)}
ol.steps > li:last-child::before{display:none}
.num{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font:800 var(--s2)/1 var(--display);border:2px solid var(--ink);color:var(--ink)}
ol.steps h3{font-size:var(--s3);line-height:1.25;margin:8px 0 6px}
ol.steps p{margin:0 0 8px}
ol.steps img,.rows img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:var(--r-in);display:block;margin:6px 0 8px;height:auto}
.fix{font-size:var(--s2);border-left:3px solid var(--accent);padding:6px 0 6px 12px;margin:6px 0 0}
.room{margin:22px 0 0;background:var(--raised);border-radius:var(--r);overflow:hidden}
.room > img{width:100%;aspect-ratio:16/10;object-fit:cover;display:block;height:auto}
.room .in{padding:14px var(--pad) 4px}
.room h3{font-size:var(--s4);line-height:1.15}
.room .intro{color:var(--muted);margin:8px 0 0}
.room dl{margin:8px 0 0}
.room dt{font:700 var(--s2)/1.3 var(--display);margin-top:12px}
.room dd{margin:2px 0 12px}
.room p.line{margin:12px 0}
.tiers{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;margin:8px 0 12px}
.tiers dt{font:700 var(--s2)/1.3 var(--display);margin:0}
.tiers dd{margin:0}
.rows{margin:14px 0 0}
.rows > div{padding:12px 0;border-top:1px solid var(--hairline)}
.rows b{display:block;font-family:var(--display)}
.rows p{margin:0 0 6px}
.links{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0 0}
.wifi .k{font:700 var(--s1)/1.2 var(--text);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin-top:14px;display:block}
.wifi .pw{font:700 var(--s4)/1.2 var(--text);letter-spacing:.02em;margin:4px 0 0;word-break:break-all}
footer{padding:40px 20px 24px;color:var(--muted);font-size:var(--s1);text-align:center}
footer p{margin:0 0 6px}

/* the bar */
.bar{position:fixed;left:0;right:0;bottom:0;z-index:5;background:var(--ink);color:var(--ground);display:grid;grid-template-columns:repeat(var(--n,4),1fr);padding:6px 6px calc(6px + env(safe-area-inset-bottom))}
html.ready .bar{transition:background-color .3s}
.bar a,.bar button{min-height:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;background:none;border:0;color:inherit;font:700 var(--s2)/1.1 var(--text);text-decoration:none;cursor:pointer;border-radius:10px}
.bar small{font:400 var(--s1)/1.1 var(--text);opacity:.85}
.sheet{position:fixed;left:0;right:0;bottom:0;z-index:6;background:var(--raised);color:var(--ink);border-radius:var(--r) var(--r) 0 0;padding:20px 20px calc(24px + env(safe-area-inset-bottom));box-shadow:0 -8px 30px rgb(0 0 0 / .18);transform:translateY(110%);transition:transform .25s}
.sheet.open{transform:none}
.sheet h2{font-size:var(--s4)}
.copied{font-size:var(--s1);color:var(--muted);min-height:20px;margin-top:8px}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
@media (orientation:landscape) and (max-height:700px){
 .first{display:grid;grid-template-columns:1fr 1fr;height:100vh;height:100dvh;min-height:0}
 .photo{height:auto;max-height:none;min-height:0}
 .photo img{object-position:var(--pos-l,var(--pos,50% 50%))}
 .first > .wrap{overflow-y:auto;max-width:none;width:100%;padding-bottom:24px}
 .bar{right:50%}
}
@media (orientation:portrait) and (max-height:700px){.photo h1{font-size:var(--s5)}}
@media print{.bar,.sheet,.acts{display:none}body{padding-bottom:0}.first{min-height:0}}
`;
