/**
 * The Euclid look ("The Alley Plate"), verbatim from its builder (build_d1.py, read 2026-12-02), less
 * the @font-face rules: the faces load from the font option, or from Google Fonts by default.
 */
export const EUCLID_CSS = String.raw`:root{color-scheme:light;
 --ground:oklch(95.24% 0.0107 73.4);--sheet:oklch(98.68% 0.0058 84.6);--ink:oklch(31.18% 0 0);--accent:oklch(40% 0.0365 236.6);
 --soft:oklch(40.4% 0.0158 67.6);--deep:oklch(91.96% 0.0143 74.9);--rule:oklch(87.12% 0.0191 74.5);
 --hairline:rgb(49 49 49 / .12);--scrim:.9;
 --serif:"Source Serif 4",Georgia,serif;--sans:"Source Sans 3","Helvetica Neue",Arial,sans-serif;
 --gut:clamp(20px,.6rem + 2.4vw,56px);--r:12px;--ri:8px;
 --fs-label:16px;--fs-small:16px;--fs-body:18px;--fs-lede:20px;--fs-h3:20px;--fs-h2:clamp(32px,1rem + 1.8vw,39px);--fs-h1:clamp(46px,1.6rem + 3vw,56px)}
*{box-sizing:border-box;margin:0}
html{-webkit-text-size-adjust:100%;scroll-padding-top:76px;scroll-behavior:smooth}
body{background:var(--ground);color:var(--ink);font:400 var(--fs-body)/1.56 var(--sans);font-variant-numeric:lining-nums tabular-nums;overflow-wrap:break-word}
img,video{display:block;max-width:100%;height:auto}
a{color:inherit}
h1,h2,h3{font-weight:400;text-wrap:balance;letter-spacing:0}
p,li,dd{text-wrap:pretty}
ol,ul{padding:0;list-style:none}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
:focus-visible{outline:3px solid var(--accent);outline-offset:3px;border-radius:4px}
.wrap{max-width:1600px;margin:0 auto;padding:0 var(--gut)}
.num{font-family:var(--serif);font-weight:600;font-variant-numeric:lining-nums tabular-nums}

/* header */
.bar{position:sticky;top:0;z-index:20;background:var(--ground);border-bottom:1px solid var(--hairline)}
.bar .wrap{display:flex;align-items:center;gap:12px;min-height:60px}
.bar img{width:28px;height:auto}
.bar b{font:600 15px/1.2 var(--sans);letter-spacing:.01em}
.bar .tel{margin-left:auto;display:none;align-items:center;min-height:44px;padding:0 4px;font:600 16px var(--sans);text-decoration:none;color:var(--accent)}

/* buttons */
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;min-width:48px;padding:0 22px;border-radius:999px;font:600 16px/1 var(--sans);text-decoration:none;border:1.5px solid var(--accent);color:var(--accent);background:transparent;cursor:pointer}
.btn.fill{background:var(--accent);color:var(--sheet)}
.acts{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
.tl{font-weight:600;color:var(--accent);white-space:nowrap;padding:12px 0;margin:-12px 0}

/* the first screen: unit and arrival card */
.unit{padding:32px 0 0}
h1{font:400 var(--fs-h1)/1 var(--serif);letter-spacing:-.018em}
.floor{margin-top:12px;font-size:var(--fs-lede);line-height:1.45;max-width:28em}
.card{margin-top:26px;background:var(--sheet);border-radius:var(--r);padding:22px 20px 8px;box-shadow:0 0 0 1px var(--hairline)}
.figs{display:grid;grid-template-columns:1fr 1fr;gap:0;border-bottom:1px solid var(--hairline);margin:0 -20px;padding:0 20px 6px}
.fig{padding:4px 0 16px}
.fig:nth-child(odd){padding-right:14px;border-right:1px solid var(--hairline)}
.fig:nth-child(even){padding-left:16px}
.fig:nth-child(-n+2){box-shadow:inset 0 -1px 0 var(--hairline);padding-bottom:17px;margin-bottom:14px}
.fig .k{display:block;font:600 var(--fs-label)/1.3 var(--sans);color:var(--soft)}
.fig .n{display:block;font-size:39px;line-height:1.05;margin:6px 0 6px;letter-spacing:0;white-space:nowrap}
.fig .n small{font:inherit;font-size:22px;letter-spacing:0}
.fig .n.sm{font-size:22px;line-height:1.2;white-space:normal}
.fig .v{display:block;font-size:var(--fs-small);line-height:1.4}
.ess{border-top:0}
.ess li{padding:16px 0;border-bottom:1px solid var(--hairline)}
.ess li:last-child{border-bottom:0}
.ess .k{display:block;font:600 var(--fs-label)/1.3 var(--sans);color:var(--soft);margin-bottom:3px}
.ess .v{display:block}

/* arrival */
.route{padding-bottom:8px}
#arrival{padding-top:56px}
h2{font:400 var(--fs-h2)/1.08 var(--serif);letter-spacing:0}
.lede{font-size:var(--fs-lede);line-height:1.5;max-width:32em;margin-top:12px}

/* the plate */
.plate{margin:26px calc(var(--gut) * -1) 0;position:relative}
.plate .frame{position:relative;background:var(--sheet);line-height:0}
.plate .frame>img{width:100%;height:auto;aspect-ratio:1266/760}
.plate svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.plate .halo{fill:none;stroke:var(--sheet);stroke-width:7;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke;opacity:var(--scrim)}
.plate .line{fill:none;stroke:var(--accent);stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}
.plate .line.foot{stroke-dasharray:.014 .012;stroke-width:3}
.pin{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;display:grid;place-items:center;text-decoration:none;border-radius:50%}
.pin span{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--sheet);color:var(--accent);box-shadow:inset 0 0 0 2px var(--accent),0 1px 0 rgb(49 49 49 / .25);font:600 17px/1 var(--serif);transition:background-color .15s,color .15s}
.pin.on span{background:var(--accent);color:var(--sheet);box-shadow:inset 0 0 0 2px var(--sheet),0 1px 0 rgb(49 49 49 / .25)}
.pin:hover span{background:var(--accent);color:var(--sheet)}
.key{margin:6px var(--gut) 0;border-top:0}
.key li{border-bottom:1px solid var(--hairline)}
.key a{display:grid;grid-template-columns:32px 1fr;gap:14px;align-items:center;min-height:52px;padding:8px 0;text-decoration:none;font-size:var(--fs-small);line-height:1.3}
.key .d{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;box-shadow:inset 0 0 0 2px var(--accent);color:var(--accent);font:600 17px/1 var(--serif)}
.key a.on .d{background:var(--accent);color:var(--sheet)}
.printrow{margin:14px var(--gut) 0;display:none}
html.js .printrow{display:block}

/* steps */
.steps{margin-top:30px;border-top:1px solid var(--rule)}
.step{display:grid;grid-template-columns:44px 1fr;gap:0 14px;padding:26px 0 30px;border-bottom:1px solid var(--rule);scroll-margin-top:76px}
.step h3{grid-column:1/-1;position:relative;display:grid;grid-template-columns:44px 1fr;gap:0 14px;justify-items:center;align-items:start;font:600 19px/40px var(--serif);color:var(--accent);margin-top:-6px}
.step h3::before{content:'';position:absolute;left:2px;top:0;width:40px;height:40px;border-radius:50%;border:1.5px solid var(--accent);box-sizing:border-box;z-index:-1}
.step h3 .t{justify-self:start;font:600 var(--fs-h3)/1.3 var(--sans);color:var(--ink);padding-top:7px}
.step.pinned h3{color:var(--sheet)}.step.pinned h3::before{background:var(--accent)}
.step{isolation:isolate}
.step .body{grid-column:2;margin-top:2px}
.step .body>p{margin-top:8px;max-width:34em}
.step .media{grid-column:1/-1;margin-top:18px;display:grid;gap:10px;grid-template-columns:1fr 1fr}
.step .media>*{grid-column:1/-1}
.step .media img,.step .media video{width:100%;border-radius:var(--ri);aspect-ratio:4/3;object-fit:cover;background:var(--deep)}
.step .media .half{grid-column:auto}
.step .media .solo{grid-column:1/-1;max-width:260px}
.step .media .solo video{aspect-ratio:352/640}
.step .media .half img,.step .media .half video{aspect-ratio:3/4}
.step .media figure{margin:0}
.vid{position:relative}
.vid video{cursor:pointer}
.vid .vposter{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:var(--ri);pointer-events:none}
.vid.started .vposter{display:none}
.vplay{position:absolute;left:50%;top:50%;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;border:1.5px solid var(--accent);background:var(--sheet);color:var(--accent);display:grid;place-items:center;cursor:pointer;padding:0}
.vplay svg{fill:currentColor}
.vplay .i-pause{display:none}
.vid.playing .vplay{left:auto;top:auto;right:8px;bottom:8px;margin:0;width:44px;height:44px}
.vid.playing .vplay .i-play{display:none}.vid.playing .vplay .i-pause{display:inline}
.vplay:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
@media print{.vplay{display:none}}
.fix{margin-top:14px;background:var(--deep);border-radius:var(--ri);padding:10px 14px;font-size:var(--fs-small);line-height:1.45;max-width:34em}
.branch{margin-top:6px}
.branch a{display:inline-flex;align-items:center;min-height:44px;font-weight:600;color:var(--accent)}

/* checkout */
#checkout{padding-top:88px}
.co{margin-top:28px;border-top:1px solid var(--rule)}
.co .step{padding:22px 0 24px}
.miniplate{position:relative;line-height:0;border-radius:var(--ri);overflow:hidden}
.miniplate img{aspect-ratio:1266/760!important;border-radius:0!important}
.miniplate .pin{pointer-events:none}
.after{margin-top:18px;background:var(--deep);border-radius:var(--r);padding:20px}
.after p+p{margin-top:12px}
.pass{margin-top:16px;max-width:34em}

/* help: the back of the card */
#help{margin-top:88px;background:var(--deep);padding:56px 0 64px}
.callnum{display:block;margin:18px 0 4px;font:500 29px/1.1 var(--serif);letter-spacing:0}
.callnum a{text-decoration:none;display:inline-flex;align-items:center;min-height:48px}
.hgrid{display:grid;gap:30px;margin-top:36px}
.hgrid h3,.hgrid .hh{font:600 var(--fs-h3)/1.3 var(--sans);margin-bottom:8px}
.hgrid ol{display:grid;gap:8px;counter-reset:f}
.hgrid ol li{position:relative;padding-left:28px;counter-increment:f}
.hgrid ol li::before{content:counter(f);position:absolute;left:0;top:0;font:600 18px/1.56 var(--serif);color:var(--accent)}
.first{max-width:40em}

/* reference: quiet */
.ref{padding-top:88px}
.ref h2{font-size:clamp(28px,1rem + 1.4vw,36px)}
.apt{display:grid;gap:22px;margin-top:22px}
.apt .ph{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.apt .ph img{border-radius:var(--ri);width:100%;aspect-ratio:4/5;object-fit:cover}
.lines li{padding:12px 0;border-bottom:1px solid var(--hairline);max-width:40em}
.lines li:first-child{box-shadow:inset 0 1px 0 var(--hairline);padding-top:13px}
.sub{font:600 var(--fs-h3)/1.3 var(--sans);margin:26px 0 10px}
.ledger{display:grid;gap:34px;margin-top:22px}
.ledger h3{font:400 clamp(26px,1rem + .9vw,29px)/1.08 var(--serif);margin-bottom:12px}
.ledger p+p{margin-top:8px}
.rows li{padding:14px 0;border-bottom:1px solid var(--hairline);max-width:44em}
.rows li:first-child{box-shadow:inset 0 1px 0 var(--hairline);padding-top:15px}
.rows b{display:block;font-weight:600}
.rows img{margin-top:12px;border-radius:var(--ri);width:min(100%,360px)}
.tiers{display:grid;grid-template-columns:auto 1fr;gap:8px 20px;margin-top:12px;align-items:baseline}
.tiers dt{font:600 22px/1.2 var(--serif)}
.roof{margin-top:20px;border-radius:var(--ri);width:100%;aspect-ratio:16/9;object-fit:cover}
.links{display:flex;flex-wrap:wrap;gap:0 22px;margin-top:10px}
.links a{min-height:44px;display:inline-flex;align-items:center;color:var(--accent);font-weight:600}
.foot{padding:56px 0 64px;margin-top:88px;color:var(--soft);font-size:var(--fs-small)}
.foot p+p{margin-top:8px}
.print-only{display:none}

@media (min-width:600px){
 .bar .tel{display:inline-flex}
 .plate{margin-left:0;margin-right:0}
 .plate .frame{border-radius:var(--r);overflow:hidden}
 .key,.printrow{margin-left:0;margin-right:0}
 .step .media{grid-column:2}
 .apt{grid-template-columns:1fr 1fr;align-items:start}
 .ledger{grid-template-columns:1fr 1fr;gap:40px 56px}
}
@media (min-width:1024px){
 .route .wrap{display:grid;grid-template-columns:minmax(0,55fr) minmax(0,45fr);gap:0 clamp(40px,4vw,80px);align-items:start}
 .rail{grid-column:1;grid-row:1/span 2;position:sticky;top:84px;padding-top:40px}
 .rail .plate{margin:0;max-width:760px}
 .rail .key,.rail .printrow{max-width:760px}
 .key{display:grid;grid-template-columns:1fr 1fr;column-gap:24px}
 .unit,#arrival{grid-column:2}
 .unit{padding-top:40px}
 #arrival .plate,#arrival .key,#arrival .printrow{display:none}
 .step,.step h3{grid-template-columns:52px 1fr}
 .step h3{font-size:20px;line-height:44px}.step h3::before{width:44px;height:44px;left:4px}.step h3 .t{padding-top:9px}
 .co{columns:2;column-gap:64px;border-top:0}
 .co>li{break-inside:avoid;border-top:1px solid var(--rule);border-bottom:0}
 .co>li:nth-child(5){break-before:column;-webkit-column-break-before:always}
 .after,.pass{max-width:calc(50% - 32px);margin-left:calc(50% + 32px)}
 .after{margin-top:-8px}
 .hgrid{grid-template-columns:1fr 1.3fr 1.1fr;gap:48px}
}
@media (max-width:1023.98px){.rail{display:none}}
/* phone on its side: the plate fits under the header, whole, so every pin shows at once */
@media (orientation:landscape) and (max-height:500px){
 .plate .frame{max-width:calc((100vh - 96px) * 1266 / 760);max-width:calc((100dvh - 96px) * 1266 / 760);margin:0 auto}
 .key{max-width:calc((100dvh - 96px) * 1266 / 760);margin-left:auto;margin-right:auto;display:grid;grid-template-columns:1fr 1fr;column-gap:20px}
 .printrow{max-width:calc((100dvh - 96px) * 1266 / 760);margin-left:auto;margin-right:auto}
}


/* motion: route draws once, pins fill */
html.js .plate .line,html.js .plate .halo{stroke-dasharray:1 1;stroke-dashoffset:1}
html.js .plate .line.foot{stroke-dasharray:.014 .012;stroke-dashoffset:0;opacity:0}
html.js .plate.drawn .line,html.js .plate.drawn .halo{stroke-dashoffset:0;transition:stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1)}
html.js .plate.drawn .line.foot{stroke-dashoffset:0;opacity:1;transition:opacity .4s .8s}
@media (prefers-reduced-motion:reduce){
 html{scroll-behavior:auto}
 html.js .plate .line,html.js .plate .halo{stroke-dashoffset:0!important;transition:none!important}
 html.js .plate .line.foot{opacity:1!important}
 .pin span{transition:none}
}

/* the signature prints: one US Letter card */
@media print{
 @page{size:letter;margin:.45in}
 html,body{background:#fff}
 body{font-size:10.5pt;line-height:1.35}
 #arrival,#checkout,#help,.ref,.foot,.printrow,.acts{display:none!important}
 .route .wrap{display:block;padding:0;max-width:none}
 .rail{display:block!important;position:static;padding:0}
 .rail .plate{max-width:none;margin:0}
 .plate .frame{border-radius:6px;overflow:hidden}
 .plate .frame>img{width:100%}
 .plate .halo{stroke-width:4}
 .bar{display:block!important;position:static;border:0}
 .bar .wrap{padding:0;min-height:0;margin-bottom:.08in}
 .bar .tel{display:inline-flex!important;min-height:0}
 .plate .line,.plate .halo{stroke-dashoffset:0!important;transition:none!important}
 .plate .line.foot{stroke-dasharray:.014 .012!important;opacity:1!important}
 .pin span{background:#fff!important;color:var(--accent)!important;box-shadow:inset 0 0 0 2px var(--accent)!important;width:22px;height:22px;font-size:11pt}
 .key{display:grid!important;grid-template-columns:1fr 1fr;column-gap:.3in;margin:.06in 0 0}
 .key a{min-height:0;padding:3px 0;font-size:9.5pt;grid-template-columns:20px 1fr;gap:8px}
 .key .d{width:20px;height:20px;font-size:10pt;box-shadow:inset 0 0 0 1.5px var(--accent)}
 .unit{padding:.12in 0 0;display:grid;grid-template-columns:auto 1fr;gap:0 .25in;align-items:end}
 h1{font-size:26pt}
 .floor{margin:0;font-size:10.5pt;grid-column:2;align-self:end}
 .card{grid-column:1/-1;margin-top:.1in;padding:.08in .14in 0;box-shadow:0 0 0 1px #ccc;break-inside:avoid}
 .figs{grid-template-columns:repeat(4,1fr);padding-bottom:0;margin:0 -.14in;padding:0 .14in}
 .fig{padding:0 .1in .06in!important;border:0!important;box-shadow:none!important;margin:0!important;border-right:1px solid #ddd!important}
 .fig:first-child{padding-left:0!important}.fig:last-child{border-right:0!important}
 .fig .k,.ess .k{font-size:8.5pt}
 .fig .n{font-size:20pt;margin:1px 0}
 .fig .n small{font-size:12pt}
 .fig .v{font-size:8.5pt;line-height:1.25}
 .ess{display:grid;grid-template-columns:1fr 1fr;column-gap:.25in}
 .ess li{padding:5px 0;border-bottom:1px solid #e3ddd4;font-size:9.5pt;line-height:1.3;break-inside:avoid}
 .ess li:last-child{border-bottom:1px solid #e3ddd4}
 .print-only{display:block;margin-top:.08in;font-size:9.5pt}
 a{text-decoration:none}
}
`;
