/**
 * The Peak look, verbatim from the live hand-built guide (peakhouse.html, read 2026-12-02), less its
 * edit-view layer. Kept as one string so the rendered page matches the live one rule for rule.
 */
export const PEAK_CSS = String.raw`:root{
  --ink:#141413; --ink-2:#3a3936; --muted:#6b675f;
  --paper:#f7f5f1; --card:#ffffff; --line:#e3ded5; --line-2:#cfc8bc;
  --accent:#8a6a35; --accent-2:#b89470; --night:#121211;
  --fill-bg:#f1ead9; --fill-line:#a88a5c;
  --serif:"Libre Caslon Display", "Libre Caslon Text", Georgia, serif;
  --sans:"Hanken Grotesk", system-ui, sans-serif;
  --mono:"Geist Mono", ui-monospace, monospace;
  --gutter:clamp(16px, 4.5vw, 56px);
  --max:1180px;
  color-scheme: light;
}
*{box-sizing:border-box}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
body{margin:0;background:var(--paper);color:var(--ink);font:400 16.5px/1.65 var(--sans);overflow-x:hidden;-webkit-font-smoothing:antialiased}
img{max-width:100%;display:block}
a{color:var(--ink);text-decoration-color:var(--accent-2);text-underline-offset:4px;text-decoration-thickness:1px}
h1,h2{font-family:var(--serif);font-weight:400;line-height:1.02;margin:0;letter-spacing:-.015em}
h3{font:500 15px/1.35 var(--sans);letter-spacing:.01em;margin:0}
p{margin:0 0 1em}
.wrap{max-width:var(--max);margin:0 auto;padding:0 var(--gutter)}
.label{font:500 13px/1 var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}

/* ---------- template layer ---------- */

/* ---------- hero ---------- */
.hero{position:relative;min-height:100vh;min-height:100dvh;display:grid;grid-template-rows:auto 1fr;color:#fff;background:#2a2622;overflow:hidden}
.band{position:relative;z-index:2;background:linear-gradient(180deg,rgba(12,11,10,.62),rgba(12,11,10,.3));color:#fff}
.band .wrap{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:76px;border-bottom:1px solid rgba(255,255,255,.22)}
.mark{font:500 13px/1 var(--sans);letter-spacing:.12em;text-transform:uppercase}
.mark span{opacity:.55;margin:0 .5em}
.band small{font:400 13px var(--sans);letter-spacing:.12em;color:rgba(255,255,255,.9);text-transform:uppercase}
.hero-img{position:absolute;inset:0;z-index:0}
.hero-img img{width:100%;height:100%;object-fit:cover;object-position:58% 50%}
.hero-img::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(12,11,10,.55) 0%,rgba(12,11,10,0) 22%,rgba(12,11,10,0) 48%,rgba(12,11,10,.72) 100%)}
.hero-copy{position:relative;z-index:1;align-self:end;padding-bottom:clamp(36px,8vh,96px)}
.kicker{font:500 13px var(--sans);letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.85);margin-bottom:22px;display:flex;align-items:center;gap:14px}
.kicker::before{content:"";width:36px;height:1px;background:rgba(255,255,255,.7)}
.hero h1{font-size:clamp(44px,7vw,104px);max-width:12ch;text-wrap:balance}
.hero-sub{max-width:46ch;font-size:clamp(15.5px,1.25vw,17.5px);font-weight:400;line-height:1.7;margin:26px 0 0;color:rgba(255,255,255,.9)}
.elev{position:absolute;right:var(--gutter);bottom:clamp(36px,8vh,96px);z-index:1;text-align:right;font:500 13px/1.6 var(--sans);letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.8)}
.elev b{display:block;font:400 clamp(26px,2.6vw,36px)/1 var(--serif);letter-spacing:0;text-transform:none;color:#fff;margin-bottom:8px}
@media (max-width:720px){.elev{display:none}.band small{display:none}}
@media (max-height:620px){.hero h1{font-size:clamp(36px,5.4vw,68px)}.hero-sub{margin-top:12px}.kicker{margin-bottom:10px}.band .wrap{min-height:58px}}
@media (max-height:460px){.hero-sub{display:none}.hero h1{font-size:clamp(30px,4.6vw,50px)}.band .wrap{min-height:48px}}

/* ---------- essentials ---------- */
.essentials{position:relative;z-index:3;background:var(--card);border-bottom:1px solid var(--line)}
.ess-grid{display:grid;grid-template-columns:repeat(4,1fr);margin:0}
.ess{padding:30px 28px 32px 0;min-width:0;border-right:1px solid var(--line)}
.ess + .ess{padding-left:28px}
.ess:last-child{border-right:0}
.ess dt{font:500 13px var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-bottom:12px}
.ess dd{margin:0;font:400 26px/1.15 var(--serif)}
.ess dd .sub{display:block;font:400 15.5px/1.6 var(--sans);color:var(--ink-2);margin-top:8px}
.ess .code{font:500 17px/1.3 var(--mono);word-break:break-all}
.copy{margin-top:12px;font:500 13px var(--sans);letter-spacing:.2em;text-transform:uppercase;background:transparent;color:var(--ink);border:1px solid var(--ink);padding:9px 16px;cursor:pointer;min-height:44px}
.copy:hover{background:var(--ink);color:#fff}
.essentials a{color:var(--ink)}
@media (max-width:960px){.ess-grid{grid-template-columns:1fr 1fr}.ess{border-bottom:1px solid var(--line)}.ess:nth-child(2n){border-right:0}.ess:nth-child(2n+1){padding-left:0}.ess:nth-child(n+3){border-bottom:0}}
@media (max-width:480px){.ess-grid{grid-template-columns:1fr}.ess,.ess + .ess{border-right:0;padding:22px 0;border-bottom:1px solid var(--line)}.ess:last-child{border-bottom:0}}

/* ---------- section nav ---------- */
.toc{position:sticky;top:0;z-index:20;background:#f7f5f1;backdrop-filter:saturate(1.2) blur(10px);-webkit-backdrop-filter:saturate(1.2) blur(10px);border-bottom:1px solid var(--line)}
.toc ol{list-style:none;margin:0 auto;padding:0 var(--gutter);display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;max-width:var(--max)}
.toc ol::-webkit-scrollbar{display:none}
.toc a{display:inline-flex;align-items:center;min-height:52px;white-space:nowrap;text-decoration:none;color:var(--muted);font:500 13px var(--sans);letter-spacing:.12em;text-transform:uppercase;padding:0 14px;border-bottom:1px solid transparent;margin-bottom:-1px}
.toc li:first-child a{padding-left:0}
.toc a:hover{color:var(--ink)}
.toc a[aria-current="true"]{color:var(--ink);border-bottom-color:var(--ink)}

/* ---------- sections ---------- */
section.part{padding:clamp(56px,8vw,112px) 0;scroll-margin-top:53px}
section.part + section.part{border-top:1px solid var(--line)}
.part-head{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(20px,6vw,96px);align-items:end}
.part-head .num{font:500 13px var(--sans);letter-spacing:.12em;color:var(--accent);display:block;margin-bottom:18px;text-transform:uppercase}
.part-head h2{font-size:clamp(36px,4.4vw,60px)}
.lede{font-size:clamp(16.5px,1.35vw,18.5px);font-weight:400;line-height:1.7;color:var(--ink-2);margin:0;max-width:56ch}
.body{margin-top:clamp(36px,5vw,64px)}
@media (max-width:820px){.part-head{grid-template-columns:1fr;align-items:start}}

.steps{list-style:none;margin:0;padding:0;display:grid;border-top:1px solid var(--ink)}
.steps li{display:grid;grid-template-columns:44px 1fr;gap:16px;padding:20px 0;border-bottom:1px solid var(--line)}
.steps .n{font:400 13px/1.9 var(--mono);color:var(--accent)}
.steps b{display:block;font-weight:500;margin-bottom:3px}
.steps p{margin:0;color:var(--ink-2);font-weight:400}

.cols{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(24px,4vw,56px)}
@media (max-width:760px){.cols{grid-template-columns:1fr}}

.note{background:var(--card);border:1px solid var(--line);padding:28px 30px}
.note h3{font:400 24px/1.15 var(--serif);letter-spacing:-.01em;margin-bottom:14px}
.note p{font-weight:400;color:var(--ink-2)}
.note p:last-child{margin-bottom:0}
.note.pine{background:transparent;border-color:var(--line-2)}
.er-lede{margin:0 0 18px;color:var(--ink-2)}
.er-list{list-style:none;margin:0;padding:0;border-top:1px solid var(--gold)}
.er-list li{display:grid;grid-template-columns:110px minmax(0,1fr) 110px auto;gap:6px clamp(16px,2.4vw,32px);align-items:center;padding:16px 0;border-bottom:1px solid var(--line)}
.er-list .kind{font:500 13px/1.4 var(--sans);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.er-main b{display:block;font:400 clamp(21px,2vw,24px)/1.2 var(--serif);color:var(--ink)}
.er-note{display:block;color:var(--ink-2);font-size:15px;margin-top:2px}
.er-addr{display:inline-block;margin-top:4px;font-size:15.5px;color:var(--ink-2);text-decoration:underline;text-decoration-color:var(--line-2);text-underline-offset:4px;min-height:24px}
.er-drive{font:400 22px/1.1 var(--serif);color:var(--ink);white-space:nowrap}
.er-drive small{display:block;font:400 14px var(--sans);color:var(--muted);margin-top:4px}
.er-list .dir{margin-top:0}
@media (max-width:700px){.er-list li{grid-template-columns:minmax(0,1fr) auto;align-items:start}.er-list .kind{grid-column:1/-1}.er-main{grid-column:1}.er-drive{grid-column:2;grid-row:2;text-align:right}.er-list .dir{grid-column:1/-1}}

.rooms{width:100%;border-collapse:collapse;font-size:16px;border-top:1px solid var(--ink)}
.rooms th,.rooms td{text-align:left;padding:18px 16px 18px 0;border-bottom:1px solid var(--line);vertical-align:top}
.rooms th{font:500 13px var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.rooms td{font-weight:400;color:var(--ink-2)}
.rooms td:first-child{font:400 21px/1.25 var(--serif);color:var(--ink);white-space:nowrap;padding-right:24px}
.rooms td:nth-child(2){font-weight:500;color:var(--ink)}
@media (max-width:560px){.rooms thead{display:none}.rooms tr{display:block;padding:14px 0;border-bottom:1px solid var(--line)}.rooms td{display:block;border:0;padding:2px 0}}

.kv{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0;border-top:1px solid var(--line);margin-top:clamp(36px,5vw,56px)}
.kv div{padding:26px 28px 28px 0;border-bottom:1px solid var(--line)}
.kv div:nth-child(odd){border-right:1px solid var(--line)}
.kv div:nth-child(even){padding-left:28px}
.kv h3{margin-bottom:8px}
.kv p{margin:0;font-size:16px;font-weight:400;color:var(--ink-2)}
@media (max-width:900px){.kv{grid-template-columns:1fr 1fr}.kv div{border-right:0!important;padding-left:0!important}.kv div:nth-child(odd){border-right:1px solid var(--line)!important;padding-right:24px}.kv div:nth-child(even){padding-left:24px!important}}
@media (max-width:560px){.kv{grid-template-columns:1fr}.kv div:nth-child(odd),.kv div:nth-child(even){border-right:0!important;padding:22px 0!important}}

.rules{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;column-gap:clamp(28px,5vw,72px);border-top:1px solid var(--ink)}
.rules li{padding:20px 0;border-bottom:1px solid var(--line)}
.rules b{display:block;font:400 22px/1.25 var(--serif);margin-bottom:6px;letter-spacing:-.005em}
.rules span{color:var(--ink-2);font-size:16px;font-weight:400}
@media (max-width:760px){.rules{grid-template-columns:1fr}}

.places{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:clamp(20px,2.6vw,36px) clamp(18px,2.4vw,32px)}
.place{display:flex;flex-direction:column}
.place figure{margin:0;overflow:hidden;background:#dcd6cb}
.place:nth-child(1),.place:nth-child(4){grid-column:span 7}.place:nth-child(2),.place:nth-child(3){grid-column:span 5}
.place:nth-child(1) figure,.place:nth-child(4) figure{aspect-ratio:7/4.4}.place:nth-child(2) figure,.place:nth-child(3) figure{aspect-ratio:5/4.4}
.place img{width:100%;height:100%;object-fit:cover;transition:transform 1.2s cubic-bezier(.2,.7,.2,1)}
.place .in{padding:20px 0 0}
.place .dist{font:500 13px var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--accent)}
.place h3{font:400 26px/1.15 var(--serif);letter-spacing:-.01em;margin:10px 0 10px}
.place p{font-size:16px;font-weight:400;color:var(--ink-2);margin:0}
@media (max-width:900px){.places{grid-template-columns:1fr 1fr}.place:nth-child(n){grid-column:auto}.place:nth-child(n) figure{aspect-ratio:4/3}}
@media (max-width:600px){.places{grid-template-columns:1fr}}
.distances{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border-top:1px solid var(--ink);margin-top:clamp(36px,5vw,56px)}
.distances div{padding:18px 16px 0 0}
.distances b{display:block;font:400 34px/1.05 var(--serif);letter-spacing:-.01em}
.distances span{display:block;margin-top:6px;font:400 14px/1.45 var(--sans);letter-spacing:0;color:var(--muted)}
@media (max-width:760px){.distances{grid-template-columns:repeat(2,1fr);row-gap:18px}}
.picks{margin-top:clamp(36px,5vw,56px)}

.sos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-top:1px solid rgba(255,255,255,.5)}
.sos div{padding:26px 28px 6px 0}
.sos div + div{padding-left:28px;border-left:1px solid rgba(255,255,255,.14)}
.sos h3{font:400 23px/1.2 var(--serif);margin-bottom:12px;color:#fff}
.sos p{margin:0;color:rgba(255,255,255,.8);font-size:16px;font-weight:400;line-height:1.8}
.sos a{color:#fff;text-decoration-color:var(--accent-2)}
@media (max-width:820px){.sos{grid-template-columns:1fr}.sos div,.sos div + div{padding:22px 0;border-left:0;border-bottom:1px solid rgba(255,255,255,.14)}}
.dark{background:var(--night);color:#f7f5f1;border-bottom:0}
.dark .lede{color:rgba(255,255,255,.82)}
.dark .part-head .num{color:var(--accent-2)}

footer{background:var(--night);color:rgba(255,255,255,.75);padding:clamp(56px,8vw,96px) 0 44px;border-top:1px solid rgba(255,255,255,.12)}
footer .sign{font:400 clamp(30px,3.6vw,48px)/1.08 var(--serif);color:#fff;max-width:18ch;letter-spacing:-.015em;margin-bottom:22px}
footer p{font-size:16px;font-weight:400;max-width:60ch}
footer strong{font-weight:500;color:#fff}
.credits{margin-top:48px;padding-top:20px;border-top:1px solid rgba(255,255,255,.12);font-size:13px!important;line-height:1.7;color:rgba(255,255,255,.62)}
.credits a{color:rgba(255,255,255,.7)}

/* ---------- ultra layer ---------- */
.mark{font:400 15px/1 var(--serif);letter-spacing:.38em;text-transform:uppercase}
.mark span{display:none}
.band .wrap{justify-content:center;position:relative}
.band small{position:absolute;right:var(--gutter)}
.band .side{position:absolute;left:var(--gutter);font:500 13px var(--sans);letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.78)}
@media (max-width:720px){.band .side{display:none}}
.hero-copy{text-align:center;display:flex;flex-direction:column;align-items:center}
.kicker::after{content:"";width:36px;height:1px;background:rgba(255,255,255,.7)}
.hero h1{max-width:14ch;margin:0 auto}
.hero-sub{margin-left:auto;margin-right:auto;text-align:center}
.cue{position:absolute;left:50%;bottom:0;z-index:1;width:1px;height:clamp(24px,5vh,56px);background:linear-gradient(rgba(255,255,255,0),rgba(255,255,255,.85))}
@media (max-height:460px){.cue{display:none}}
.interlude{position:relative;height:clamp(300px,52vh,620px);overflow:hidden;background:#2a2622;color:#fff}
.interlude img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.interlude::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(12,11,10,.1),rgba(12,11,10,.55))}
.interlude figcaption{position:absolute;z-index:1;left:0;right:0;bottom:clamp(28px,6vh,64px);text-align:center;padding:0 var(--gutter)}
.interlude figcaption b{display:block;font:400 clamp(30px,4.4vw,64px)/1.05 var(--serif);letter-spacing:-.015em}
.interlude figcaption span{display:block;margin-top:12px;font:400 15px var(--sans);letter-spacing:0;color:rgba(255,255,255,.88)}

/* ---------- cover tuning for the house photo ---------- */
.hero h1{font-size:clamp(42px,5.8vw,92px)}
.hero-copy{padding-bottom:clamp(30px,6vh,72px)}
.hero-sub{max-width:54ch}
.hero-img img{object-position:50% 50%}
.hero-img::after{background:linear-gradient(180deg,rgba(12,11,10,.55) 0%,rgba(12,11,10,0) 18%,rgba(12,11,10,0) 38%,rgba(12,11,10,.7) 64%,rgba(12,11,10,.9) 100%)}
@media (max-width:720px){.hero-img img{object-position:50% 45%}}

/* ---------- house photography ---------- */
.framed{margin:0}
.framed img{width:100%;aspect-ratio:3/2;object-fit:cover;background:#dcd6cb}
.framed.tall img{aspect-ratio:4/5;object-position:70% 75%}
.framed figcaption,.gallery figcaption{margin-top:10px;font:400 14px var(--sans);letter-spacing:0;color:var(--muted)}
.gallery{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:clamp(10px,1.4vw,18px)}
.gallery figure{margin:0;overflow:hidden}
.gallery img{width:100%;height:100%;object-fit:cover;background:#dcd6cb;transition:transform 1.4s cubic-bezier(.2,.7,.2,1)}
.gallery figure{display:flex;flex-direction:column}
.gallery figure img{flex:1;min-height:0}
.g1{grid-column:1/8;aspect-ratio:7/4.6}.g2{grid-column:8/13}.g3{grid-column:1/6}.g4{grid-column:6/13;aspect-ratio:7/4.6}.g5{grid-column:1/7;aspect-ratio:3/2}.g6{grid-column:7/13;aspect-ratio:3/2}
@media (max-width:760px){.gallery{grid-template-columns:1fr 1fr}.g1,.g4{grid-column:1/-1;aspect-ratio:3/2}.g2,.g3,.g5,.g6{grid-column:auto;aspect-ratio:4/5}}
.aside{margin:22px 0 0;font-size:16px;font-weight:400;color:var(--muted);max-width:68ch}
.split-grid{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:clamp(28px,6vw,96px);align-items:start}
.split .num{font:500 13px var(--sans);letter-spacing:.12em;color:var(--accent);display:block;margin-bottom:18px;text-transform:uppercase}
.split h2{font-size:clamp(36px,4.4vw,60px)}
.alt{position:relative;padding-left:28px;border-left:1px solid var(--line-2);display:grid;gap:clamp(28px,4vw,48px)}
.alt-row{position:relative}
.alt-row::before{content:"";position:absolute;left:-33px;top:.55em;width:9px;height:9px;border-radius:50%;background:var(--paper);border:1.5px solid var(--accent)}
.alt-row.top::before{background:var(--accent)}
.alt-row b{display:block;font:400 clamp(44px,5.6vw,76px)/1 var(--serif);letter-spacing:-.02em;color:var(--ink)}
.alt-row.top b{color:var(--accent)}
.alt-row span{display:block;margin-top:8px;font:400 15px/1.5 var(--sans);color:var(--muted)}
.alt-lede{margin-bottom:28px}
.picks-h{font:400 clamp(26px,2.6vw,34px)/1.1 var(--serif);letter-spacing:-.01em;margin-bottom:18px}
.tiff .num-unused{font:500 13px var(--sans);letter-spacing:.12em;color:var(--accent);display:block;margin-bottom:6px;text-transform:uppercase}
@media (max-width:860px){.split-grid{grid-template-columns:1fr}.framed.tall img{aspect-ratio:3/2}}

/* ---------- polish 2026-10-14: guest view first, actions within reach ---------- */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 18px;font:500 14px/1 var(--sans);letter-spacing:.02em;text-decoration:none;border:1px solid var(--ink);color:var(--ink);background:transparent;cursor:pointer;border-radius:2px}
.btn.solid{background:var(--ink);color:#f7f5f1}
.btn[hidden]{display:none}
.btn:hover{background:var(--ink);color:#f7f5f1}
a:focus-visible,button:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.host-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.essentials .btn.solid{color:#f7f5f1}
.ess .copy{font:500 14px var(--sans);letter-spacing:.02em;text-transform:none}
.ess .code.pass{font:500 24px/1.2 var(--mono);letter-spacing:-.01em;word-break:break-all}
.ess .sub b{font-weight:500;color:var(--ink)}
.dir{display:flex;width:fit-content;align-items:center;gap:6px;margin-top:6px;min-height:44px;font:500 14px var(--sans);color:var(--ink);text-decoration:underline;text-decoration-color:var(--accent-2);text-underline-offset:5px}
.dir::after{content:"\2197";font-size:13px;color:var(--accent)}
.dark .dir{color:#fff}
.dark .dir::after{color:var(--accent-2)}
.picks.tiff .rules span{display:block}
.picks.tiff .dir{margin-top:2px}
.checklist li{grid-template-columns:1fr;align-items:start}
.checklist .n{display:none}
.check{display:grid;grid-template-columns:28px 1fr;gap:14px;cursor:pointer;align-items:start;position:relative}
.check input{position:absolute;opacity:0;width:1px;height:1px;margin:0}
.check .box{width:26px;height:26px;border:1.5px solid var(--ink);border-radius:2px;margin-top:1px;display:grid;place-items:center;background:var(--card);transition:background .2s}
.check .box::after{content:"";width:12px;height:7px;border-left:2px solid #f7f5f1;border-bottom:2px solid #f7f5f1;transform:rotate(-45deg) translate(1px,-1px);opacity:0}
.check input:checked+.box{background:var(--accent);border-color:var(--accent)}
.check input:checked+.box::after{opacity:1}
.check input:checked~div b{text-decoration:line-through;text-decoration-color:var(--accent-2);color:var(--muted)}
.check input:checked~div p{color:var(--muted)}
.check input:focus-visible+.box{outline:2px solid var(--accent);outline-offset:3px}
.progress{display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:18px;font:500 15px var(--sans)}
.progress .bar{flex:1 1 160px;height:4px;background:var(--line);position:relative;overflow:hidden}
.progress .bar i{position:absolute;top:0;bottom:0;left:0;width:0;background:var(--accent);transition:width .3s}
.progress button{font:500 14px var(--sans);background:none;border:0;color:var(--muted);text-decoration:underline;text-underline-offset:4px;cursor:pointer;min-height:44px;min-width:44px;padding:0 4px}
.progress.done .msg{color:var(--accent)}
.dock{display:none}
@media (max-width:720px){
  .dock{display:grid;grid-template-columns:repeat(3,1fr);position:fixed;left:0;right:0;bottom:0;z-index:40;background:rgba(20,20,19,.96);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);padding:6px 6px calc(6px + env(safe-area-inset-bottom));gap:6px}
  .hero-copy{padding-bottom:calc(clamp(30px,6vh,72px) + 64px + env(safe-area-inset-bottom))}
  .cue{bottom:calc(64px + env(safe-area-inset-bottom))}
  .dock a,.dock button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:52px;color:#f7f5f1;text-decoration:none;background:transparent;border:0;font:500 14px/1.1 var(--sans);cursor:pointer;border-radius:2px}
  .dock small{font:400 13px/1 var(--sans);color:rgba(255,255,255,.75)}
  footer{padding-bottom:calc(108px + env(safe-area-inset-bottom))}
}
@media print{
  @page{margin:14mm}
  body{background:#fff;font-size:11pt}
  .hero{min-height:0!important;display:block;color:var(--ink);background:none}
  .hero-img{position:relative;height:3.4in}
  .hero-img::after{display:none}
  .hero-img img{animation:none}
  .band{position:absolute;left:0;right:0;top:0}
  .hero-copy{color:var(--ink);padding:20px 0 0}
  .hero-sub{color:var(--ink-2)}
  .elev{display:none}
  section.part{padding:22px 0}
  .steps li,.rules li,.kv div,.note,.place,.sos div,.rooms tr{break-inside:avoid}
  .part-head{break-after:avoid}
  .dark,footer{background:#fff;color:var(--ink)}
  .dark .lede,.sos p,footer p,.credits{color:var(--ink-2)!important}
  .sos h3,footer .sign,footer strong,.sos a{color:var(--ink)}
  .places{grid-template-columns:1fr 1fr}
  .place:nth-child(n){grid-column:auto}
  .place:nth-child(n) figure{aspect-ratio:16/9}
  .check .box{border-color:var(--ink)}
  .gallery{display:none}
  .framed img,.framed.tall img{aspect-ratio:auto;height:2.2in;width:100%;object-fit:cover}
  .split-grid,.cols{grid-template-columns:1fr 1fr;gap:20px}
  .body{margin-top:16px}
  .part-head h2{font-size:26pt}
  .kv div{padding:12px 16px 12px 0}
}

/* ---------- gold layer 2026-10-14: gold, glint and motion that never hides text ---------- */

:root{--gold:#c9a568;--gold-hi:#f4e2b4;--gold-ink:#8a6a35;--gold-mid:#e6c98f;--gold-line:linear-gradient(90deg,var(--gold-ink),var(--gold) 45%,var(--gold-hi) 50%,var(--gold) 55%,var(--gold-ink))}
.gold-text{color:var(--gold-mid);background:linear-gradient(100deg,var(--gold-mid) 0%,var(--gold-mid) 42%,var(--gold-hi) 48%,var(--gold-hi) 52%,var(--gold-mid) 58%,var(--gold-mid) 100%);background-size:300% 100%;background-position:100% 0;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:glint 7s cubic-bezier(.45,.05,.25,1) .8s 3 both}
@keyframes glint{0%{background-position:100% 0}26%,100%{background-position:0 0}}
footer .sign .gold-text{animation-delay:1.5s;animation-iteration-count:1}
.mark{color:var(--gold-mid)}
.elev b{color:var(--gold-mid)}
.band .wrap{border-bottom:0;background:linear-gradient(90deg,transparent,rgba(201,165,104,.55),transparent) bottom/100% 1px no-repeat}
.hero-img img{animation:settle 18s cubic-bezier(.2,.6,.3,1) both;transform-origin:50% 45%}
@keyframes settle{from{transform:scale(1.07)}to{transform:scale(1)}}
.cue{background:linear-gradient(rgba(201,165,104,0),rgba(201,165,104,.9))}
/* section heads: a gold rule draws in as each one arrives */
.part-head h2::after,.split h2::after{content:"";display:block;width:56px;height:2px;margin-top:20px;background:var(--gold-line);background-size:200% 100%;transform-origin:left}
.dark .part-head h2::after{background:linear-gradient(90deg,var(--gold),var(--gold-hi))}
.steps,.rules,.rooms{border-top:1px solid var(--gold)}
.steps .n{color:var(--gold-ink)}
.distances{border-top:1px solid var(--gold)}
.distances b{color:var(--gold-ink)}
.toc a[aria-current="true"]{border-bottom:2px solid var(--gold);color:var(--ink)}
.interlude figcaption b{color:var(--gold-hi);text-shadow:0 1px 18px rgba(0,0,0,.35)}
.picks-h{color:var(--gold-ink)}
.place h3,.rules b{transition:color .3s}
/* altitude gauge in gold */
.alt{border-left:0}
.alt::before{content:"";position:absolute;left:0;top:.4em;bottom:.4em;width:1px;background:linear-gradient(180deg,var(--gold),var(--gold-ink));transform-origin:bottom}
.alt-row::before{border-color:var(--gold-ink)}
.alt-row.top::before{background:var(--gold);border-color:var(--gold);box-shadow:0 0 0 0 rgba(201,165,104,.55);animation:beacon 2.8s ease-out 1.2s 3}
@keyframes beacon{0%{box-shadow:0 0 0 0 rgba(201,165,104,.6)}70%,100%{box-shadow:0 0 0 12px rgba(201,165,104,0)}}
.alt-row.top b{color:var(--gold-ink)}
/* buttons catch the light */
.btn,.copy{position:relative;overflow:hidden;isolation:isolate}
.btn.solid{border-color:#141413;box-shadow:inset 0 0 0 1px rgba(201,165,104,.35)}
.btn::after,.copy::after,.dock button::after,.dock a::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(105deg,transparent 30%,rgba(244,226,180,.55) 50%,transparent 70%);transform:translateX(-120%);transition:transform .8s cubic-bezier(.2,.7,.2,1);pointer-events:none}
.btn:hover::after,.copy:hover::after,.btn:focus-visible::after{transform:translateX(120%)}
.copy.done{border-color:var(--gold);color:var(--gold-ink)}
/* checklist: gold fill, a glint when ticked, a shimmer when finished */
.check input:checked+.box{background:linear-gradient(135deg,var(--gold-ink),var(--gold) 55%,var(--gold-mid));border-color:var(--gold-ink);animation:tick .5s cubic-bezier(.2,.9,.3,1.4)}
@keyframes tick{0%{transform:scale(.7)}60%{transform:scale(1.12)}100%{transform:scale(1)}}
.progress .bar i{background:linear-gradient(90deg,var(--gold-ink),var(--gold),var(--gold-hi),var(--gold),var(--gold-ink));background-size:200% 100%}
.progress.done .bar i{animation:shimmer 1.6s ease-out 1}
@keyframes shimmer{to{background-position:-200% 0}}
.progress.done .msg{color:var(--gold-ink)}
/* phone dock trimmed in gold */
@media (max-width:720px){
  .dock{border-top:1px solid rgba(201,165,104,.45)}
  .dock a,.dock button{position:relative;overflow:hidden;isolation:isolate}
  .dock a:active::after,.dock button:active::after{transform:translateX(120%)}
  .dock small{color:var(--gold-mid)}
}
/* scroll-driven touches, decoration only: nothing starts hidden */
@supports ((animation-timeline: view()) and (animation-range: entry)){
  @media (prefers-reduced-motion:no-preference){
    .part-head h2::after,.split h2::after{animation:draw linear both;animation-timeline:view();animation-range:entry 10% cover 30%}
    @keyframes draw{from{transform:scaleX(0)}to{transform:scaleX(1)}}
    .interlude img{animation:drift-y linear both;animation-timeline:view();animation-range:cover}
    .interlude{overflow:hidden}
    @keyframes drift-y{from{transform:scale(1.12) translateY(-4%)}to{transform:scale(1.12) translateY(4%)}}
    .alt::before{animation:rise-line linear both;animation-timeline:view();animation-range:entry 20% cover 45%}
    @keyframes rise-line{from{transform:scaleY(.15)}to{transform:scaleY(1)}}
  }
}
@media (prefers-reduced-motion:reduce){
  .gold-text,.hero-img img,.alt-row.top::before,.progress.done .bar i,.check input:checked+.box{animation:none}
  .btn::after,.copy::after{transition:none}
}
.essentials{border-top:1px solid var(--gold);box-shadow:inset 0 1px 0 rgba(244,226,180,.6)}
.ess dt{color:var(--gold-ink)}
.ess .code.pass{text-decoration:underline;text-decoration-color:rgba(201,165,104,.55);text-decoration-thickness:2px;text-underline-offset:6px}
@media print{.gold-text{-webkit-text-fill-color:currentColor;background:none;color:#8a6a35}.hero-img img{animation:none}}

/* Tiffany's picks with photos */
.pick-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(28px,4vw,48px) clamp(20px,3vw,40px);border-top:1px solid var(--gold);padding-top:clamp(24px,3vw,36px)}
.pick{display:flex;flex-direction:column}
.pick-img{display:block;position:relative;overflow:hidden;aspect-ratio:3/2;background:#dcd6cb}
.pick-img img{width:100%;height:100%;object-fit:cover;transition:transform 1.2s cubic-bezier(.2,.7,.2,1)}
.pick-img::after{content:"";position:absolute;inset:0;box-shadow:inset 0 0 0 1px rgba(201,165,104,.0);transition:box-shadow .5s}
.pick:hover .pick-img img{transform:scale(1.035)}
.pick:hover .pick-img::after{box-shadow:inset 0 0 0 1px rgba(201,165,104,.9)}
.pick .in{padding-top:18px;border-top:2px solid var(--gold);margin-top:-2px;position:relative}
.pick .kind{display:block;font:500 13px var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--gold-ink)}
.pick h4{font:400 clamp(24px,2.4vw,30px)/1.15 var(--serif);letter-spacing:-.01em;margin:8px 0 8px;color:var(--ink)}
.pick p{margin:0 0 4px;font-size:16px;color:var(--ink-2)}
.pick .addr{color:var(--muted);font-size:15px}
.picks-credit{margin:18px 0 0;font-size:13px;color:var(--muted)}
@media (max-width:640px){.pick-grid{grid-template-columns:1fr}}
@media print{.pick-grid{grid-template-columns:1fr 1fr}.pick-img{aspect-ratio:16/9}.pick{break-inside:avoid}}
@media (prefers-reduced-motion:reduce){.pick-img img,.pick-img::after{transition:none}}

/* ---------- 0+ 2026-10-15: the Start here pass, labels in sentence case, a large-screen frame ---------- */
:root{--gold-deep:#7a5c2b}
/* fewer tracked capitals: the nav and the rooms table read as words */
.toc a{font:500 15px var(--sans);letter-spacing:0;text-transform:none;color:var(--ink-2)}
.rooms th{font:500 14px var(--sans);letter-spacing:0;text-transform:none;color:var(--ink-2)}
/* the welcome line sits above the h1 and matches it */
.hero .h1-pre{font:400 clamp(42px,5.8vw,92px)/1.02 var(--serif);letter-spacing:-.015em;margin:0;color:#fff}
@media (max-width:720px){.dock{grid-template-columns:repeat(4,1fr)}}
/* cover button */
.btn.gold{background:linear-gradient(135deg,var(--gold-mid),var(--gold) 60%,#b8925a);color:#141413;border-color:var(--gold);font-weight:600}
.btn.gold:hover{background:var(--gold-hi);color:#141413}
.btn.gold::after{background:linear-gradient(105deg,transparent 30%,rgba(255,250,232,.8) 50%,transparent 70%)}
.start-btn{margin-top:30px;min-height:52px;padding:0 30px;font-size:16px;letter-spacing:.02em}
.start-btn::after{animation:sweep 1.4s cubic-bezier(.3,.6,.2,1) 1.6s 2 both}
@keyframes sweep{from{transform:translateX(-120%)}to{transform:translateX(120%)}}
@media (max-height:620px){.start-btn{margin-top:18px;min-height:48px}}
@media (max-height:460px){.start-btn{margin-top:12px;min-height:44px}}
/* the pass */
.start{position:relative;z-index:3;background:var(--paper);padding:clamp(40px,6vw,88px) 0 clamp(48px,7vw,104px);scroll-margin-top:0}
.start-head{margin-bottom:clamp(24px,3.4vw,44px)}
.start-head h2{font-size:clamp(40px,5vw,68px)}
.start-head h2::after{content:"";display:block;width:56px;height:2px;margin-top:18px;background:var(--gold-line);background-size:200% 100%}
.start-head p{margin:0;max-width:52ch;color:var(--ink-2);font-size:clamp(16.5px,1.3vw,18px);line-height:1.65}
.pass{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));background:var(--card);border:1px solid var(--line);position:relative;box-shadow:0 1px 0 rgba(20,20,19,.03),0 24px 60px -36px rgba(60,44,20,.28)}
.pass::before{content:"";position:absolute;left:-1px;right:-1px;top:-1px;height:3px;background:var(--gold-line);background-size:200% 100%;z-index:1}
.pi{min-width:0;padding:clamp(22px,2.6vw,36px) clamp(20px,2.6vw,40px);border-bottom:1px solid var(--line)}
.p-addr,.p-park{grid-column:span 7;border-right:1px solid var(--line)}
.p-wifi,.p-door{grid-column:span 5}
.p-wifi{background:#fbf7ee}
.p-times{grid-column:1/-1}
.p-host{grid-column:1/-1;border-bottom:0;background:var(--night);color:#f7f5f1;display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:0;padding:0}
.pl{display:flex;align-items:baseline;gap:12px;font:500 15px/1.3 var(--sans);letter-spacing:0;color:var(--ink);margin:0 0 14px}
.pl .n{font:400 13px/1 var(--mono);color:var(--gold-ink)}
.pv{font:400 clamp(26px,2.5vw,34px)/1.12 var(--serif);letter-spacing:-.01em;margin:0;color:var(--ink);text-wrap:balance}
.addr-v{font-size:clamp(26px,2.9vw,40px);max-width:16ch}
.ps{margin:10px 0 0;color:var(--ink-2);font-size:16px}
.pt{margin:0 0 12px;color:var(--ink-2);font-size:16px;line-height:1.6}
.pt:last-child{margin-bottom:0}
.pt.keep b.kc{color:var(--ink);font-weight:600}
.acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}
.wifi{margin:0;display:grid;gap:14px}
.wifi div{display:grid;gap:2px}
.wifi dt{font:400 14px var(--sans);color:var(--ink-2)}
.wifi dd{margin:0;font:400 clamp(22px,2vw,26px)/1.2 var(--serif);color:var(--ink)}
.wifi .code{font:500 clamp(24px,2.3vw,30px)/1.2 var(--mono);letter-spacing:-.01em;word-break:break-all;color:var(--ink);text-decoration:underline;text-decoration-color:rgba(201,165,104,.6);text-decoration-thickness:2px;text-underline-offset:7px}
.copy-btn.done{border-color:var(--gold);background:var(--gold-mid);color:#141413}
.lockrows{margin:0;display:grid;gap:12px}
.lockrows div{display:grid;grid-template-columns:96px 1fr;gap:12px}
.lockrows dt{font:500 15px/1.6 var(--sans);color:var(--ink)}
.lockrows dd{margin:0;color:var(--ink-2);font-size:16px;line-height:1.6}
.fallback{margin:16px 0 0;font-weight:500;color:var(--ink)}
.fallback + .acts{margin-top:10px}
.times{display:grid;grid-template-columns:max-content max-content minmax(0,1fr);gap:0;align-items:stretch}
.phone a,.er a{white-space:nowrap}
.t{display:flex;flex-direction:column;padding-right:clamp(16px,2.4vw,36px);border-right:1px solid var(--line)}
.t + .t{padding-left:clamp(16px,2.4vw,36px)}
.tl{font:500 15px var(--sans);color:var(--ink-2)}
.tv{font:400 clamp(40px,4.2vw,60px)/1 var(--serif);letter-spacing:-.02em;color:var(--ink);margin:8px 0 10px;white-space:nowrap}
.ts{font-size:15.5px;color:var(--ink-2);line-height:1.5;max-width:21ch}
.ladder{margin:0;padding-left:clamp(16px,2.4vw,36px);align-self:center;font-size:16px;line-height:1.65;color:var(--ink-2);max-width:46ch}
.host,.sos-pass{padding:clamp(24px,2.8vw,40px) clamp(20px,2.6vw,40px)}
.sos-pass{border-left:1px solid rgba(255,255,255,.14)}
.p-host .pl{color:#fff}
.p-host .pl .n{color:var(--gold-mid)}
.p-host .pv{color:var(--gold-mid)}
.phone{margin:2px 0 0;font:500 19px/1.3 var(--mono)}
.phone a{display:inline-flex;align-items:center;min-height:44px}
.phone a,.er a{color:#fff;text-decoration-color:var(--gold)}
.p-host .ps{color:rgba(255,255,255,.8)}
.rule911{font:400 clamp(22px,2.1vw,28px)/1.25 var(--serif);color:#fff;margin:0;max-width:24ch;text-wrap:balance}
.er{margin:20px 0 0;color:rgba(255,255,255,.82);font-size:16px;line-height:1.6;max-width:52ch}
.erl{display:block;font:500 15px var(--sans);color:#fff;margin-bottom:2px}
.p-host .btn.ghost{color:#f7f5f1;border-color:rgba(247,245,241,.4)}
.p-host .btn.ghost:hover{background:#f7f5f1;color:#141413}
.p-host a:focus-visible,.p-host button:focus-visible{outline-color:var(--gold-mid)}
@media (max-width:1020px){
  .p-addr,.p-park,.p-wifi,.p-door{grid-column:1/-1;border-right:0}
  .p-host{grid-template-columns:1fr}
  .sos-pass{border-left:0;border-top:1px solid rgba(255,255,255,.14)}
  .times{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
  .ladder{grid-column:1/-1;padding:18px 0 0;margin-top:18px;border-top:1px solid var(--line);max-width:none}
  .t + .t{border-right:0}
}
@media (max-width:480px){
  .pass{margin:0 calc(var(--gutter) * -1);border-left:0;border-right:0}
  .pass::before{left:0;right:0}
  .pass{box-shadow:none}
  .lockrows div{grid-template-columns:1fr;gap:0}
  .tv{font-size:clamp(25px,8.2vw,40px)}
  .t{padding-right:14px}
  .t + .t{padding-left:14px}
}
/* large screens: a wider frame and a larger cover title, so 1728px is composed rather than padded */
@media (min-width:1560px){
  :root{--max:1320px}
  body{font-size:17px}
  .hero h1,.hero .h1-pre{font-size:clamp(92px,5.6vw,116px)}
  .hero-sub{font-size:19px}
}
@media (prefers-reduced-motion:reduce){.start-btn::after{animation:none}}
@media print{
  .start{padding:10px 0 18px;break-after:page}
  .hero .h1-pre{color:var(--ink)}
  .start-btn,.pass .acts{display:none!important}
  .pass{box-shadow:none;border-color:#bbb}
  .p-host,.p-host .pv,.p-host .pl,.rule911,.erl,.phone a,.er a{background:#fff!important;color:var(--ink)!important}
  .p-host .ps,.er{color:var(--ink-2)!important}
  .pi{break-inside:avoid}
}
`;
