/* The art pool: where every video, photo, song and film on the site opens. One window of liquid pixels that takes its colours from the piece
   you are on. It sits over the page: links.js says what the address names, and the pool shows it if there is anything to look at.
   What is in it comes from the page's own SUITE list, so new media only needs `python3 pooldata.py <site folder>` (shapes, colours, sound). */
(function () {
'use strict';
const CSS = `:host{all:initial;color-scheme:dark;position:fixed;inset:0;z-index:600;display:block;color:#fff;font:20px/1.25 'VT323',monospace;overflow:hidden;overscroll-behavior:contain;background:#000;--c:#0ff;--pix:'Pixelify Sans',monospace;--txt:'VT323',monospace;--stone:78px;--river:150px;--top:76px}
*{box-sizing:border-box;min-width:0}
button{font:inherit;color:inherit;cursor:inherit;background:none;border:0;padding:0;-webkit-tap-highlight-color:transparent}
:focus-visible{outline:3px dashed #fff;outline-offset:4px}
[hidden]{display:none!important}
#pool{position:fixed;inset:0;width:100%;height:100%;image-rendering:pixelated}

/* the shelves, always in reach */
#top{position:fixed;z-index:20;left:0;right:0;top:0;height:var(--top);display:flex;align-items:center;gap:14px;padding:0 max(16px,2vw)}
#back{width:52px;height:44px;flex:none;color:#0ff;background:#000}
#back svg{display:block;width:28px;height:24px;margin:auto}
#shelves{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:8px 4px;margin:0 auto}
#shelves::-webkit-scrollbar{display:none}
#shelves button{flex:none;height:44px;padding:0 16px;font:700 22px/1 var(--pix);background:#000;color:var(--k);clip-path:polygon(0 8px,4px 8px,4px 4px,8px 4px,8px 0,calc(100% - 8px) 0,calc(100% - 8px) 4px,calc(100% - 4px) 4px,calc(100% - 4px) 8px,100% 8px,100% calc(100% - 8px),calc(100% - 4px) calc(100% - 8px),calc(100% - 4px) calc(100% - 4px),calc(100% - 8px) calc(100% - 4px),calc(100% - 8px) 100%,8px 100%,8px calc(100% - 4px),4px calc(100% - 4px),4px calc(100% - 8px),0 calc(100% - 8px));transition:background .15s,color .15s}
#shelves button:hover{background:#222}
#shelves button[aria-pressed=true]{background:var(--k);color:#000}

/* the field: everything at once, never cropped */
#field{position:fixed;inset:0;overflow-y:auto;overflow-x:hidden;padding:calc(var(--top) + 14px) max(20px,4vw) 90px;scrollbar-width:thin;scrollbar-color:#555 transparent;transition:opacity .35s}
#flow{position:relative;margin:0 auto;max-width:1680px}
.on #field{opacity:0;pointer-events:none;visibility:hidden;transition:opacity .35s,visibility 0s .35s}
.tile{position:absolute;left:0;top:0;transition:transform .7s cubic-bezier(.2,.9,.25,1.08),opacity .3s,width .5s,height .5s}
.tile>*{width:100%;height:100%;animation:bob var(--d) ease-in-out var(--w) infinite alternate}
@keyframes bob{from{transform:translate(-3px,-6px) rotate(-.35deg)}to{transform:translate(3px,6px) rotate(.35deg)}}
.tile button{display:block;position:relative;background:#111;box-shadow:0 0 0 4px #000,0 12px 30px rgba(0,0,0,.6);transition:box-shadow .2s}
.tile button:hover,.tile button:focus-visible{box-shadow:0 0 0 4px #000,0 0 0 8px var(--k),0 0 34px var(--k)}
.tile img{display:block;width:100%;height:100%;object-fit:contain}
.tile.pixel img,.river .pixel img,.piece.pixel img{image-rendering:pixelated}
.mark{position:absolute;right:8px;bottom:8px;width:32px;height:32px;padding:7px;background:#000;color:var(--k)}
.mark svg{display:block;width:18px;height:18px}
.sign{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:4px;padding-left:6px;color:var(--k)}
.sign b{white-space:nowrap;font:700 clamp(26px,2.4vw,40px)/.95 var(--pix);background:#000;padding:6px 10px;text-shadow:0 0 16px var(--k)}
.sign span{white-space:nowrap;color:#fff;background:#000;padding:0 10px}

/* one piece */
#stage{position:fixed;inset:var(--top) 0 var(--river);z-index:5;visibility:hidden}
.on #stage{visibility:visible}
.piece{position:absolute;box-shadow:0 0 0 5px #000;background:#000;touch-action:pan-y}
.piece>img,.piece>video,.piece>canvas{display:block;width:100%;height:100%;object-fit:contain}
.piece.leaving{pointer-events:none}
.go{position:absolute;z-index:4;top:50%;width:64px;height:88px;margin-top:-44px;color:#fff;filter:drop-shadow(0 0 2px #000) drop-shadow(0 0 0 #000) drop-shadow(0 0 10px var(--c));transition:transform .15s}
.go svg{display:block;width:32px;height:48px;margin:auto}
#prev{left:max(8px,1.4vw)}#next{right:max(8px,1.4vw)}
#prev:hover{transform:translateX(-5px)}#next:hover{transform:translateX(5px)}
#bar{position:absolute;z-index:3;left:0;right:0;bottom:0;height:62px;display:flex;justify-content:center;align-items:center;gap:0;padding:0 16px}
#bar>div{display:flex;align-items:center;gap:14px;max-width:100%;min-height:48px;padding:4px 16px;background:#000}
#who{font:700 22px/1 var(--pix);color:var(--c);white-space:nowrap}
#cap{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#num{color:#bbb;white-space:nowrap}
.ctl{width:44px;height:44px;flex:none;color:#fff}.ctl:hover{color:var(--c)}
.ctl svg{display:block;width:22px;height:22px;margin:auto}
#line{width:clamp(70px,14vw,220px);height:44px;flex:none;position:relative;touch-action:none}
#line::before,#line i{content:"";position:absolute;left:0;top:20px;height:4px;width:100%;background:#555}
#line i{background:var(--c);transform-origin:0 0;box-shadow:0 0 8px var(--c)}

/* the river: neighbours, on a wave */
.river{position:fixed;z-index:6;left:0;right:0;bottom:0;height:var(--river);display:flex;align-items:center;gap:14px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;padding:0 50vw;visibility:hidden;opacity:0;transition:opacity .4s}
.river::-webkit-scrollbar{display:none}
.on .river{visibility:visible;opacity:1}
.river button{flex:none;height:var(--stone);background:#111;box-shadow:0 0 0 4px #000;will-change:transform}
.river img{display:block;width:100%;height:100%;object-fit:contain}
.river button[aria-current=true]{box-shadow:0 0 0 4px #000,0 0 0 7px var(--k),0 0 22px var(--k)}

/* films: two looks, one handle */
.piece.film video{position:absolute;left:0;top:0;width:2px;height:2px;opacity:.01;z-index:2;pointer-events:none}
.hand{position:absolute;z-index:3;top:0;bottom:0;width:44px;margin-left:-22px}
.hand::before{content:"";position:absolute;left:20px;top:0;bottom:0;width:4px;background:#fff;box-shadow:0 0 14px var(--c)}
.hand::after{content:"";position:absolute;left:4px;top:50%;width:36px;height:36px;margin-top:-18px;background:#000;border:4px solid #fff;box-shadow:0 0 14px var(--c)}
.hand svg{position:absolute;z-index:1;left:10px;top:50%;width:24px;height:24px;margin-top:-12px;color:var(--c)}
.side{position:absolute;z-index:2;top:10px;font:700 20px/1 var(--pix);background:#000;padding:4px 8px;pointer-events:none}

/* songs: the cover, and the songs beside it */
.piece.song{background:none;box-shadow:none;display:grid;grid-template-columns:auto minmax(0,1fr);gap:28px;align-items:center}
.piece.song>img{width:auto;height:100%;aspect-ratio:1;box-shadow:0 0 0 5px #000;min-height:0}
.deck{background:#000;padding:22px 24px;max-height:100%;overflow:auto}
.deck h2{margin:0;font:700 clamp(30px,4vw,52px)/1 var(--pix);color:var(--c);text-shadow:0 0 18px var(--c)}
.deck p{margin:8px 0 14px;max-width:46ch}
.deck .by{color:var(--c);margin:4px 0 14px}
.trk{display:grid;grid-template-columns:48px minmax(0,1fr);gap:4px 12px;align-items:center;margin:0 0 14px}
.trk .ctl{width:48px;height:56px;color:var(--c)}
.trk div{display:flex;justify-content:space-between;gap:12px;line-height:1.05}
.trk div span:last-child{color:#bbb}
.wave{grid-column:2;height:36px;width:100%;display:block;touch-action:none}

/* what goes with it: an app's words and downloads */
#info{position:absolute;z-index:3;right:max(20px,2vw);top:50%;transform:translateY(-50%);width:min(27vw,400px);max-height:100%;overflow:auto;scrollbar-width:thin;scrollbar-color:#555 #000;background:#000;padding:22px 24px;box-sizing:border-box}
#info h2{margin:0;font:700 clamp(28px,2.6vw,42px)/1 var(--pix);color:var(--c);text-shadow:0 0 18px var(--c)}
#info .ver{font:700 20px/1.2 var(--pix);color:#3bff6b;text-shadow:0 0 10px #3bff6b;margin:6px 0 0}
#info p,#info ul{margin:12px 0}#info ul{padding-left:20px}#info li{margin:4px 0}
#info a{color:var(--c);font:700 20px/1.15 var(--pix);text-decoration:none;display:flex;align-items:center;min-height:44px}
#info a:hover{text-decoration:underline;text-underline-offset:5px}
#info a.get{background:var(--c);color:#000;padding:6px 16px;margin:0 0 8px}#info a.get:hover{background:#fff;text-decoration:none}
#info small{display:block;font-size:17px;color:#bbb}
.with #next{right:calc(min(27vw,400px) + max(20px,2vw) + 10px)}.with #bar{right:calc(min(27vw,400px) + max(20px,2vw))}
.one .go,.one .river{display:none}.one #stage{bottom:24px}
.sign a{color:var(--k);background:#000;padding:4px 10px}
@media (max-width:760px){
  #info{left:0;right:0;top:auto;bottom:0;transform:none;width:auto;height:42%;padding:12px 18px}
  #info p{font-size:19px;line-height:1.15;margin:8px 0}
  .with #next{right:8px}.with #bar{right:0;bottom:42%}.with .go{bottom:calc(42% + 4px)}
  :host{--stone:58px;--river:112px;--top:68px}
  #shelves{margin:0}#shelves button{font-size:19px;padding:0 12px}#back{width:44px}
  .go{top:auto;bottom:4px;width:52px;height:52px;margin:0}.go svg{width:24px;height:36px}
  #bar{height:auto;min-height:56px;padding:0 60px}#bar>div{flex-wrap:wrap;justify-content:center;gap:0 10px;padding:4px 10px}
  #cap{white-space:normal;font-size:18px;line-height:1.05;flex-basis:100%;text-align:center}#line{width:90px}
  .piece.song{grid-template-columns:1fr;grid-template-rows:minmax(0,27%) minmax(0,1fr);gap:12px;justify-items:center}
  .deck{padding:14px;width:100%}.deck p{font-size:18px;line-height:1.1}.deck h2{font-size:28px}.deck .by{margin:0 0 8px}.wave{height:26px}.trk{margin-bottom:8px}
}
@media (max-height:560px){:host{--stone:46px;--river:86px;--top:60px}}
@media (prefers-reduced-motion:reduce){.tile>*{animation:none}.tile,.go{transition:none}}
`;
const HTML = `<canvas id="pool" aria-hidden="true"></canvas>
<header id="top">
  <button id="back" type="button" aria-label="Back"><svg viewBox="0 0 14 12" fill="currentColor" shape-rendering="crispEdges"><path d="M5 0h2v2H5v2H3v2h0v0h2v2h2v2H5V8H3V6H1V6h0V4h2V2h2zM12 0h2v2h-2v2h-2v2h2v2h2v2h-2V8h-2V6H8V4h2V2h2z"/></svg></button>
  <nav id="shelves" aria-label="Sections"></nav>
</header>
<main id="field"><div id="flow"></div></main>
<section id="stage" aria-label="The piece">
  <button class="go" id="prev" type="button" aria-label="Previous piece"><svg viewBox="0 0 8 12" fill="currentColor" shape-rendering="crispEdges"><path d="M6 0h2v2H6v2H4v1H2v2h2v1h2v2h2v2H6v-2H4V8H2V7H0V5h2V4h2V2h2z"/></svg></button>
  <button class="go" id="next" type="button" aria-label="Next piece"><svg viewBox="0 0 8 12" fill="currentColor" shape-rendering="crispEdges"><path d="M2 0H0v2h2v2h2v1h2v2H4v1H2v2H0v2h2v-2h2V8h2V7h2V5H6V4H4V2H2z"/></svg></button>
  <div id="bar"><div>
    <button class="ctl" id="play" type="button"></button>
    <span id="line" role="slider" tabindex="0" aria-label="Place in the video" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></span>
    <button class="ctl" id="sound" type="button"></button>
    <span id="who"></span><span id="cap"></span><span id="num"></span>
  </div></div>
  <aside id="info" hidden></aside>
</section>
<nav class="river" id="river" aria-label="Everything here"></nav>
`;

// the home page's sections of art, and which albums each one holds
const ART = [{ label: '3D', view: 'art3d', keys: ['motion'], soon: ['renders', 'models'], color: '#b06bff' }, { label: 'PIXEL', view: 'portfolio', keys: ['pixel'], color: '#ff3b3b' }, { label: 'MUSIC', view: 'music', keys: ['fauxpas'], color: '#ffb000' }, { label: 'PHOTOS', view: 'photos', keys: ['djp', 'vsco'], color: '#3bff6b' }, { label: 'VIDEOS', view: 'videos', keys: ['osrs'], color: '#3bd5ff' }];
const GROUPS = { suite: ['writer', 'hub', 'splitter', 'buddy', 'server', 'dlp', 'hood'], pc2: ['fpe'], projects: ['bidoof', 'fleshpit', 'camp', 'spaces', 'dwa'] };

function worldsOf(SUITE, home, address) {
  const DATA = window.VH_POOL, seen = {};
  const section = (label, view, keys, color, about) => {
    const whole = home && !about && view !== 'portfolio', s = { label, view, keys, color, info: about, whole, items: [] };
    for (const key of keys) { const a = SUITE[key]; a.media.forEach(([src, cap, poster], i) => { const d = DATA[src]; if (!d) return; const song = a.tracks, kind = song ? 'song' : /\/promo-/.test(src) ? 'film' : /\.mp4$/.test(src) ? 'video' : /\.gif$/.test(src) ? 'pixel' : 'photo';
      s.items.push({ id: key + i, key, sec: s, kind, src, thumb: d.thumb || src, r: d.r, pal: d.pal, sound: d.sound, album: a.name, color: a.color, cap: about || song ? '' : cap, alt: cap, words: a.lede, artist: a.artist, tracks: song && song.map((t) => ({ t: t.t, src: t.src, ...DATA[t.src] })), hash: address(view, key) + '/' + (i + 1) }); }); }
    s.field = !about && s.items.length > 1; s.hash = address(view, whole ? null : keys[0]); return s;
  };
  const world = (up, secs) => { secs = secs.filter((s) => s.items.length); return { up, secs, items: secs.flatMap((s) => s.items) }; };
  const each = (view, keys) => world(address(view, null), keys.filter((k) => SUITE[k]).map((k) => { const a = SUITE[k]; return section(a.mark, view, [k], a.color, a.album || a.tracks ? null : a); }));
  if (!home) return [each('home', Object.keys(SUITE))];
  return [world(address('portfolio', null), ART.map((s) => Object.assign(section(s.label, s.view, s.keys, s.color), { soon: (s.soon || []).map((k) => SUITE[k]) }))), ...Object.keys(GROUPS).map((v) => each(v, GROUPS[v]))];
}

function build(SUITE, home, address) {
const worlds = worldsOf(SUITE, home, address), host = document.createElement('div'), wrap = document.createElement('div'); host.id = 'vh-pool'; host.dataset.nopull = '';
host.attachShadow({ mode: 'open' }).innerHTML = '<style>' + CSS + ':host([hidden]){display:none!important}</style>'; wrap.innerHTML = HTML; host.shadowRoot.append(wrap); document.body.append(host);
const $ = (s) => wrap.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const make = (tag, cls, more) => Object.assign(document.createElement(tag), { className: cls || '' }, more);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const svg = (d, w = 10) => `<svg viewBox="0 0 ${w} 10" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><path d="${d}"/></svg>`;
const PLAY = svg('M2 0h2v1h2v1h1v1h1v1h1v2H8v1H7v1H6v1H4v1H2z'), PAUSE = svg('M1 0h3v10H1zM6 0h3v10H6z');
const LOUD = svg('M0 3h2V2h1V1h2v8H3V8H2V7H0zM6 3h1v4H6zM8 1h1v8H8z'), MUTE = svg('M0 3h2V2h1V1h2v8H3V8H2V7H0zM6 3h1v1h1v-1h1v1H9v2h1v1H8V6H7v1H6V6h1V4H6z'), NOTE = svg('M3 0h6v7H8v1H6V6h2V3H5v5H4v1H1V7h2z');
const words = (it) => it.alt || it.album;

/* ---- the pool: big soft pixels in the colours of one piece, in rings that spread from it ---- */
const pool = $('#pool'), g = pool.getContext('2d', { alpha: false }), GX = 12, GY = 8;
// the pool stays darker than the art, whatever its colours: dim pieces are lifted a little, bright ones brought down, and the colour is made richer
const glow = (o) => { let w = 1e-6; const m = [0, 0, 0]; for (let i = 0; i < o.length; i += 3) { const hi = Math.max(o[i], o[i + 1], o[i + 2]), q = hi * (hi - Math.min(o[i], o[i + 1], o[i + 2]) + 6); w += q; for (let j = 0; j < 3; j++) m[j] += o[i + j] * q; } return m.map((x) => x / w); }; // the colour a piece is remembered by
const tame = (o) => { const m = glow(o); for (let i = 0; i < o.length; i += 3) { const f = 1 - clamp(Math.max(o[i], o[i + 1], o[i + 2]) / 60, 0, 1); for (let j = 0; j < 3; j++) o[i + j] = lerp(o[i + j], m[j] * .7, f); } // black corners take on the lit part's colour
  let sum = 0; for (let i = 0; i < o.length; i += 3) sum += o[i] * .3 + o[i + 1] * .59 + o[i + 2] * .11; const k = clamp(90 / (sum / (GX * GY) + 4), .3, 3.2); for (let i = 0; i < o.length; i += 3) { const l = o[i] * .3 + o[i + 1] * .59 + o[i + 2] * .11; for (let j = 0; j < 3; j++) { const v = Math.max(0, (l + (o[i + j] - l) * 1.7) * k); o[i + j] = v > 120 ? 120 + (v - 120) * .35 : v; } } return o; };
const hex = (s) => tame(Float32Array.from({ length: GX * GY * 3 }, (_, i) => parseInt(s.substr(i * 2, 2), 16)));
const MOOD = { photo: .45, pixel: .8, song: .5, video: 1, film: .8 }; let phase = 0, chunk = 1; // photos lie still, video runs, songs beat, pixel art gets bigger pixels
let cw = 0, ch = 0, cell = 8, frame, col = new Float32Array(GX * GY * 3), aim = col.slice();
let src = { x: innerWidth / 2, y: innerHeight / 2, w: 200, h: 120, spread: .5, beat: 0 }, dst = { ...src }, mouse = { x: -999, y: -999, k: 0 };
const fit = () => { cell = innerWidth < 760 ? 7 : Math.max(8, Math.round(innerWidth / 190)); cw = Math.ceil(innerWidth / cell); ch = Math.ceil(innerHeight / cell); pool.width = cw; pool.height = ch; pool.style.width = cw * cell + 'px'; pool.style.height = ch * cell + 'px'; frame = g.createImageData(cw, ch); frame.data.fill(255); };
function paint(t) {
  const d = frame.data, x0 = src.x / cell, y0 = src.y / cell, hw = src.w / 2 / cell, hh = src.h / 2 / cell, reach = Math.max(cw, ch) * src.spread * (1 + src.beat * .22), mx = mouse.x / cell, my = mouse.y / cell;
  const wx = new Float32Array(cw), wy = new Float32Array(ch);
  for (let x = 0; x < cw; x++) wx[x] = Math.sin(x * .085 + t * .7) + Math.sin(x * .037 - t * .43);
  for (let y = 0; y < ch; y++) wy[y] = Math.sin(y * .1 - t * .6) + Math.sin(y * .045 + t * .5);
  for (let py = 0, p = 0; py < ch; py++) for (let px = 0; px < cw; px++, p += 4) {
    const x = px - px % chunk, y = py - py % chunk;
    const swirl = Math.sin(x * .06 + wy[y] * 1.4 + t * .3) + Math.sin(y * .07 + wx[x] * 1.3 - t * .26);
    const ax = Math.abs(x - x0) - hw, ay = Math.abs(y - y0) - hh, out = Math.hypot(ax > 0 ? ax : 0, ay > 0 ? ay : 0), m = mouse.k * Math.exp(-((x - mx) ** 2 + (y - my) ** 2) / 90);
    const far = out / reach + swirl * .1 - m * .28;                      // 0 at the piece, 1 at the shore
    if (far > 1) { const s = (x % 9 === 0 || y % 9 === 0) ? 16 : 0; d[p] = d[p + 1] = d[p + 2] = s; continue; }
    if (far > .955) { d[p] = d[p + 1] = d[p + 2] = 0; continue; }
    // the colour of the piece at the nearest edge, pulled about by the current
    const u = clamp(.5 + (x - x0) / (hw * 2 + reach * .9) + wy[y] * .05, 0, .999) * (GX - 1), v = clamp(.5 + (y - y0) / (hh * 2 + reach * .9) + wx[x] * .05, 0, .999) * (GY - 1);
    const i = u | 0, j = v | 0, fu = u - i, fv = v - j, a = (j * GX + i) * 3, b = a + 3, c = a + GX * 3, e = c + 3;
    const ring = Math.floor(far * 9 - t * .35 + swirl * .5), lift = (.74 + .26 * (((ring % 3) + 3) % 3) / 2) * (1.45 - far * 1.05) + m * .4;
    for (let k = 0; k < 3; k++) d[p + k] = (lerp(lerp(col[a + k], col[b + k], fu), lerp(col[c + k], col[e + k], fu), fv) + 5) * lift;
  }
  g.putImageData(frame, 0, 0);
}
const tiny = make('canvas', '', { width: GX, height: GY }).getContext('2d', { willReadFrequently: true });
const sample = (v, half) => { try { half ? tiny.drawImage(v, 0, 0, v.videoWidth, v.videoHeight / 2, 0, 0, GX, GY) : tiny.drawImage(v, 0, 0, GX, GY); const q = tiny.getImageData(0, 0, GX, GY).data, o = new Float32Array(GX * GY * 3); for (let i = 0, k = 0; i < q.length; i += 4) { o[k++] = q[i]; o[k++] = q[i + 1]; o[k++] = q[i + 2]; } aim = tame(o); } catch {} };

/* ---- the field: rows that fill the width, every piece in its own shape ---- */
const flow = $('#flow'), field = $('#field'), tiles = new Map(), signs = new Map();
let world = null, ITEMS = [], sec = null, list = [], open = null, hot = null, shown = false;
const count = (n, it) => it.kind === 'song' ? it.tracks.length + ' songs' : n === 1 ? '1 piece' : n + ' pieces';
const sign = (name, line, color, i) => { const s = make('div', 'tile'), in_ = make('div', 'sign'); in_.append(make('b', '', { textContent: name }), line); s.style.cssText = `--k:${color};--d:6s;--w:-${i % 5}s;visibility:hidden`; s.append(in_); flow.append(s); return s; };
// a world is everything that sits side by side: all the art, all the apps, all the projects
function use(w) {
  if (world === w) return; world = w; ITEMS = w.items; wrap.classList.toggle('one', ITEMS.length < 2); tiles.clear(); signs.clear(); flow.textContent = ''; $('#shelves').textContent = ''; sec = null; list = []; hot = null; stones = [];
  for (const s of w.secs) { const b = make('button', '', { type: 'button', textContent: s.label }); b.style.setProperty('--k', s.color); b.addEventListener('click', () => nav(s.hash, true)); $('#shelves').append(b); s.button = b;
    (s.soon || []).forEach((k, i) => { const l = k.links[0], line = l ? make('a', '', { href: l.href, target: '_blank', rel: 'noopener', textContent: 'soon, see ArtStation' }) : make('span', '', { textContent: 'coming soon' }); k.el = sign(k.name, line, k.color, i); }); }
  ITEMS.forEach((it, i) => {
    if (!it.rgb) { it.rgb = hex(it.pal); it.glow = glow(it.rgb); } const mates = ITEMS.filter((o) => o.album === it.album);
    if (!it.sec.field) return; // apps, projects and single pieces open straight onto the big view
    if (!signs.has(it.album)) signs.set(it.album, sign(it.album, make('span', '', { textContent: count(mates.length, it) }), it.color, i));
    const t = make('div', 'tile ' + it.kind), b = make('button', '', { type: 'button' }), im = make('img', '', { src: it.thumb, alt: '', loading: 'lazy' });
    t.style.cssText = `--k:${it.color};--d:${4 + (i * 7 % 5) * .6}s;--w:-${(i * 13 % 9) * .7}s;visibility:hidden`; b.setAttribute('aria-label', it.album + ', ' + (it.cap || 'piece ' + (mates.indexOf(it) + 1))); b.append(im);
    if (it.kind !== 'photo' && it.kind !== 'pixel') b.append(make('span', 'mark', { innerHTML: it.kind === 'song' ? NOTE : PLAY }));
    b.addEventListener('click', () => nav(it.hash)); b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hot = it; }); b.addEventListener('pointerleave', () => { hot = null; }); b.addEventListener('focus', () => { hot = it; }); b.addEventListener('blur', () => { hot = null; });
    t.append(b); flow.append(t); tiles.set(it.id, t);
  });
}
function lay() {
  const W = flow.clientWidth, gap = W < 700 ? 16 : 30, want = W < 700 ? Math.min(190, W * .46) : clamp(innerHeight * .34, 210, 340), rows = []; let row = [], seen = new Set();
  const cells = []; for (const it of list) { if (!seen.has(it.album)) { seen.add(it.album); const el = signs.get(it.album); cells.push({ el, r: 0, px: el.firstChild.firstChild.offsetWidth + 14 }); } cells.push({ el: tiles.get(it.id), r: it.r, px: 0 }); }
  for (const k of sec.soon || []) cells.push({ el: k.el, r: 0, px: Math.max(k.el.firstChild.firstChild.offsetWidth, k.el.firstChild.lastChild.offsetWidth) + 14 });
  // a row is as tall as its pieces need to fill the width; names keep their own width and always stay with their first piece
  const tall = (r) => (W - gap * (r.length - 1) - r.reduce((n, c) => n + c.px, 0)) / Math.max(.01, r.reduce((n, c) => n + c.r, 0));
  for (const c of cells) {
    if (c.px && row.length && tall([...row, c]) < (row.every((x) => x.px) ? 0 : want * .72)) { rows.push(row); row = []; }
    if (row.length && !c.px && tall([...row, c]) < want * (row.every((x) => x.px) ? .45 : .72)) { const keep = row.length > 1 && row.at(-1).px ? [row.pop()] : []; rows.push(row); row = keep; }
    row.push(c); if (!c.px && tall(row) <= want) { rows.push(row); row = []; } }
  if (row.length) rows.push(row);
  let y = 0; const used = new Set();
  rows.forEach((r) => { const h = r.every((c) => c.px) ? 84 : Math.min(tall(r), want * 1.2), total = r.reduce((n, c) => n + c.px + c.r * h, 0) + gap * (r.length - 1); let x = (W - total) / 2;
    for (const c of r) { const w = c.px || c.r * h, st = c.el.style; st.width = w + 'px'; st.height = h + 'px'; st.transform = `translate(${x}px,${y}px)`; st.opacity = 1; st.visibility = 'visible'; used.add(c.el); x += w + gap; } y += h + gap + 6; });
  for (const el of flow.children) if (!used.has(el)) { el.style.opacity = 0; el.style.visibility = 'hidden'; }
  flow.style.height = y + 'px'; flow.style.marginTop = Math.max(0, (field.clientHeight - 150 - y) / 2.4) + 'px';
}

/* ---- sections ---- */
const mark = (s) => { for (const o of world.secs) o.button.setAttribute('aria-pressed', o === s); s.button.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); };
function pick(s) { mark(s); if (sec === s && list.length) return void (s.field && lay()); sec = s; list = s.items; hot = null; field.scrollTop = 0; if (s.field) lay(); }

/* ---- the river ---- */
const river = $('#river'); let stones = [], quiet = 0;
function fill() { river.textContent = ''; stones = ITEMS.map((it) => { const b = make('button', it.kind, { type: 'button' }); b.style.cssText = `--k:${it.color}`; b.style.aspectRatio = Math.max(it.r, .6); if (it.r > 2) b.style.height = `calc(var(--stone) * ${(2 / it.r).toFixed(2)})`; b.setAttribute('aria-label', words(it)); b.append(make('img', '', { src: it.thumb, alt: '', loading: 'lazy' })); b.addEventListener('click', () => nav(it.hash, true)); river.append(b); return b; }); }
const centre = (b, how) => { quiet = performance.now() + 700; river.scrollTo({ left: b.offsetLeft + b.offsetWidth / 2 - innerWidth / 2, behavior: calm ? 'auto' : how }); };

/* ---- one piece ---- */
const stage = $('#stage'), bar = $('#bar'), info = $('#info'); let now = null; // { it, el, video, audio, tick, end }
const room = (it) => { const phone = innerWidth <= 760, W = stage.clientWidth - (it.sec.info && !phone ? info.offsetWidth + Math.max(20, innerWidth * .02) : 0), H = stage.clientHeight * (it.sec.info && phone ? .58 : 1) - bar.offsetHeight - 18, side = phone ? 18 : 96, w = W - side * 2; if (it.kind === 'song') { const ww = Math.min(w, 1160), hh = Math.min(H, phone ? H : 540); return { w: ww, h: hh, x: (W - ww) / 2, y: (H - hh) / 2 + 6 }; }
  let k = Math.min(w, H * it.r); if (it.kind === 'pixel') k = Math.min(k, 500); const h = k / it.r; return { w: k, h, x: (W - k) / 2, y: (H - h) / 2 + 6 }; };
const seat = (el, r) => { el.style.width = r.w + 'px'; el.style.height = r.h + 'px'; el.style.left = r.x + 'px'; el.style.top = r.y + 'px'; };
const from = (el, box) => { const r = el.getBoundingClientRect(); return `translate(${box.left + box.width / 2 - r.left - r.width / 2}px,${box.top + box.height / 2 - r.top - r.height / 2}px) scale(${Math.max(.02, box.width / r.width)})`; };
const time = (s) => (s / 60 | 0) + ':' + String(s % 60 | 0).padStart(2, '0');

function piece(it) {
  const el = make('div', 'piece ' + it.kind), me = { it, el, end() {} }; el.style.setProperty('--c', it.color);
  if (it.kind === 'photo' || it.kind === 'pixel') { const im = make('img', '', { src: it.thumb, alt: words(it) }); if (it.src !== it.thumb) { const big = new Image(); big.onload = () => { im.src = big.src; }; big.src = it.src; } el.append(im); }
  if (it.kind === 'video' || it.kind === 'film') {
    const v = me.video = make('video', '', { src: it.src, poster: it.thumb, muted: true, loop: true, playsInline: true, autoplay: true }); v.setAttribute('playsinline', ''); v.setAttribute('aria-label', words(it)); el.append(v); v.play().catch(() => {});
    let n = 0; me.tick = () => { if (it.kind === 'film') draw(); if (v.readyState > 1 && n++ % 8 === 0) { sample(v, it.kind === 'film'); $('#line i').style.transform = `scaleX(${v.currentTime / (v.duration || 1)})`; $('#line').setAttribute('aria-valuenow', Math.round(v.currentTime / (v.duration || 1) * 100)); } };
    let draw = () => {};
    if (it.kind === 'film') {
      const c = make('canvas', '', { width: 1280, height: 720 }), x = c.getContext('2d', { alpha: false }), hand = make('span', 'hand', { tabIndex: 0, innerHTML: svg('M3 2h1v6H3V7H2V6H1V4h1V3h1zM6 2h1v1h1v1h1v2H8v1H7v1H6z') }), pic = new Image(); let at = .5; pic.src = it.thumb; hand.setAttribute('role', 'slider'); hand.setAttribute('aria-label', 'Burrow look to the left, Glass look to the right'); hand.setAttribute('aria-valuemin', 0); hand.setAttribute('aria-valuemax', 100);
      const L = make('span', 'side', { textContent: 'BURROW' }), R = make('span', 'side', { textContent: 'GLASS' }); L.style.left = R.style.right = '10px'; el.append(c, L, R, hand);
      const move = (k) => { at = clamp(k, 0, 1); hand.style.left = at * 100 + '%'; hand.setAttribute('aria-valuenow', Math.round(at * 100)); L.style.opacity = at < .14 ? 0 : 1; R.style.opacity = at > .88 ? 0 : 1; draw(); };
      draw = () => { const X = Math.round(1280 * at), k = 1.25; if (v.readyState > 1 && v.currentTime > .05) { if (X) x.drawImage(v, 0, 0, X * k, 898, 0, 0, X, 720); if (X < 1280) x.drawImage(v, X * k, 902, 1600 - X * k, 898, X, 0, 1280 - X, 720); } else if (pic.complete) x.drawImage(pic, 0, 0, 1280, 720); };
      const to = (e) => { const r = el.getBoundingClientRect(); move((e.clientX - r.left) / r.width); }; el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); to(e); }); el.addEventListener('pointermove', (e) => { if (el.hasPointerCapture(e.pointerId)) to(e); });
      hand.addEventListener('keydown', (e) => { const s = { ArrowLeft: -.05, ArrowRight: .05 }[e.key]; if (s) { move(at + s); e.stopPropagation(); e.preventDefault(); } }); move(.5);
    } else v.addEventListener('click', () => toggle());
    ['play', 'pause', 'volumechange'].forEach((t) => v.addEventListener(t, () => { if (now === me) icons(); }));
    me.end = () => { v.pause(); v.removeAttribute('src'); v.load(); };
  }
  if (it.kind === 'song') {
    const deck = make('div', 'deck'), a = me.audio = new Audio(); a.preload = 'none'; el.append(make('img', '', { src: it.src, alt: it.album + ' cover art' }), deck); deck.append(make('h2', '', { textContent: it.album }), make('div', 'by', { textContent: 'Artist: ' + it.artist }));
    let cur = -1; const parts = it.tracks.map((t, i) => { const d = make('div', 'trk'), b = make('button', 'ctl', { type: 'button', innerHTML: PLAY }), h = make('div'), w = make('canvas', 'wave', { width: 288, height: 22 }); h.append(make('span', '', { textContent: t.t }), make('span', '', { textContent: time(t.len) })); d.append(b, h, w); deck.append(d); b.setAttribute('aria-label', 'Play ' + t.t);
      const start = (at) => { if (cur !== i) { cur = i; a.src = t.src; } if (at != null) { const set = () => { a.currentTime = at * t.len; }; a.readyState ? set() : a.addEventListener('loadedmetadata', set, { once: true }); } a.play().catch(() => {}); };
      b.addEventListener('click', () => cur === i && !a.paused ? a.pause() : start()); w.addEventListener('pointerdown', (e) => { const r = w.getBoundingClientRect(); start(clamp((e.clientX - r.left) / r.width, 0, .99)); }); return { b, w, t, start }; });
    deck.append(make('p', '', { textContent: it.words })); a.addEventListener('ended', () => { if (cur + 1 < parts.length) parts[cur + 1].start(0); });
    me.play = () => cur < 0 ? parts[0].start() : a.paused ? a.play() : a.pause();
    me.tick = () => { parts.forEach(({ b, w, t }, i) => { const x = w.getContext('2d'), on = cur === i, k = on ? a.currentTime / t.len : 0, going = on && !a.paused; if (b.dataset.on !== String(going)) { b.dataset.on = going; b.innerHTML = going ? PAUSE : PLAY; b.setAttribute('aria-label', (going ? 'Pause ' : 'Play ') + t.t); }
        x.clearRect(0, 0, 288, 22); t.wave.forEach((p, j) => { const h = Math.max(1, Math.round(p * 10)) * 2; x.fillStyle = j / t.wave.length < k ? it.color : '#666'; x.fillRect(j * 4, 11 - h / 2, 3, h); }); });
      dst.beat = cur >= 0 && !a.paused ? (+it.tracks[cur].beat[a.currentTime * 8 | 0] || 0) / 9 : 0; };
    me.end = () => { a.pause(); dst.beat = 0; };
  }
  return me;
}
const toggle = () => { const v = now?.video; if (v) v.paused ? v.play() : v.pause(); else now?.play?.(); };
function icons() { const v = now.video; $('#play').hidden = $('#line').hidden = !v; $('#sound').hidden = !now.it.sound; if (v) { $('#play').innerHTML = v.paused ? PLAY : PAUSE; $('#play').setAttribute('aria-label', v.paused ? 'Play' : 'Pause'); $('#sound').innerHTML = v.muted ? MUTE : LOUD; $('#sound').setAttribute('aria-label', v.muted ? 'Turn the sound on' : 'Turn the sound off'); } }

/* ---- an app's or a project's words and links, beside its pictures ---- */
const rel = {};
function tell(it) {
  const a = it.sec.info; wrap.classList.toggle('with', !!a); info.hidden = !a; if (!a || info.dataset.key === a.key) return; info.dataset.key = a.key; info.scrollTop = 0; draw(); 
  if (a.repo && !rel[a.key]) { rel[a.key] = {}; fetch('https://api.github.com/repos/vanir-hiem/' + a.repo + '/releases/latest').then((r) => (r.ok ? r.json() : null)).then((j) => { if (!j || !j.tag_name) return;
    rel[a.key] = { tag: j.tag_name, files: (j.assets || []).map((f) => ({ href: f.browser_download_url, os: /\.exe$/i.test(f.name) ? 'WINDOWS' : /\.dmg$/i.test(f.name) ? 'MAC' : /\.zip$/i.test(f.name) ? 'ZIP' : '', mb: Math.max(1, Math.round(f.size / 1048576)) })).filter((f) => f.os) }; if (info.dataset.key === a.key) draw(); }).catch(() => {}); }
  function draw() {
    const r = rel[a.key] || {}, page = 'https://github.com/vanir-hiem/' + a.repo, link = (label, href, cls) => make('a', cls, { href, target: '_blank', rel: 'noopener', textContent: label }), ver = r.tag || a.ver;
    info.textContent = ''; info.append(make('h2', '', { textContent: a.name })); if (ver) info.append(make('div', 'ver', { textContent: ver })); info.append(make('p', '', { textContent: a.lede }));
    if (a.feats.length) { const u = make('ul'); a.feats.forEach((f) => u.append(make('li', '', { textContent: f }))); info.append(u); }
    if (a.needs && a.needsLabel !== 'status') info.append(make('p', '', { textContent: a.needsLabel + ': ' + a.needs }));
    if (a.repo) { (r.files && r.files.length ? r.files : [null]).forEach((f) => info.append(link('DOWNLOAD ' + ver + (f ? ' \u00b7 ' + f.os : ''), f ? f.href : page + '/releases/latest', 'get'))); }
    a.links.forEach((l, i) => info.append(link(l.label, l.href, i || a.repo ? '' : 'get'))); if (a.repo) info.append(link('read more on GitHub', page, ''), make('small', '', { textContent: (r.files && r.files.length ? r.files.map((f) => f.os[0] + f.os.slice(1).toLowerCase() + ' ' + f.mb + ' MB').join(', ') + '. ' : '') + (r.files && r.files.some((f) => f.os === 'WINDOWS') ? 'Always the newest version. The installer isn\u2019t signed yet, so Windows may ask: More info, then Run anyway.' : 'Always the newest version, straight from GitHub.') })); else if (a.note && a.note[0] !== '[') info.append(make('small', '', { textContent: a.note }));
  }
}

/* ---- the address decides what is open, so Back works and any piece can be linked to ---- */
const nav = (hash, swap) => { const at = history.state || {}; try { swap ? history.replaceState(at, '', hash || location.pathname + location.search) : history.pushState({ up: location.hash }, '', hash || location.pathname + location.search); } catch (e) { location.hash = hash; } dispatchEvent(new PopStateEvent('popstate', { state: history.state })); };
const up = () => { const to = open && open.sec.field ? open.sec.hash : world.up; if (history.state && history.state.up === to) history.back(); else nav(to, true); };
const find = (to) => { // what the address names: { sec } for a whole section, { it } for one piece
  for (const w of worlds) for (const s of w.secs) {
    const key = to.open && s.keys.includes(to.open) && to.view === s.view, whole = !to.open && s.whole && to.view === s.view; if (!key && !whole) continue;
    const n = +decodeURIComponent(location.hash).split('/')[home ? 2 : 1], mine = key ? s.items.filter((i) => i.key === to.open) : s.items; return { w, s, it: n && key ? mine[n - 1] || mine[0] : s.field ? null : mine[0], at: key ? mine[0] : null };
  } return null; };
let where = { x: innerWidth / 2, y: innerHeight / 2 }; addEventListener('pointerdown', (e) => { where = { x: e.clientX, y: e.clientY }; }, { capture: true, passive: true });
function route(to) {
  const f = find(to); if (!f) return hide(); const fresh = !shown; if (fresh) show(); if (world !== f.w) { if (now) close(); use(f.w); } pick(f.s);
  if (f.it) return stageOne(f.it, fresh); if (open) close(); if (f.at && f.s.items[0] !== f.at) { const y = new DOMMatrix(signs.get(f.at.album).style.transform).m42; field.scrollTo({ top: y - 10, behavior: fresh || calm ? 'auto' : 'smooth' }); } flood(); if (fresh) Object.assign(src, dst);
}
function show() { shown = true; host.hidden = false; fit(); document.documentElement.style.overflow = 'hidden'; const r = document.getElementById('vh-root'); if (r) r.inert = true; setTimeout(() => { if (shown && r) r.style.visibility = 'hidden'; }, 700); // nothing behind the pool needs drawing
  Object.assign(src, { x: where.x, y: where.y, w: 80, h: 60, spread: .2, beat: 0 }); col.fill(0); requestAnimationFrame(loop); $('#back').focus({ preventScroll: true, focusVisible: false });
  if (!calm) host.animate([{ clipPath: `circle(0 at ${where.x}px ${where.y}px)` }, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${where.x}px ${where.y}px)` }], { duration: 650, easing: 'cubic-bezier(.4,0,.3,1)' }); }
function hide() { if (!shown) return; shown = false; if (now) { now.end(); now.el.remove(); } now = open = null; wrap.classList.remove('on'); document.documentElement.style.overflow = ''; const r = document.getElementById('vh-root'); if (r) { r.inert = false; r.style.visibility = ''; } const end = () => { if (!shown) host.hidden = true; }; if (calm) return end();
  host.animate([{ clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${where.x}px ${where.y}px)` }, { clipPath: `circle(0 at ${where.x}px ${where.y}px)` }], { duration: 420, easing: 'cubic-bezier(.5,0,.8,.5)' }).onfinish = end; }
function close() { const was = now, t = tiles.get(open.id); wrap.classList.remove('on'); now = open = null; hot = null; leave(was, t && t.style.visibility === 'visible' ? t.getBoundingClientRect() : null); if (t) t.firstChild.focus({ preventScroll: true, focusVisible: false }); }
function stageOne(it) {
  if (it === open) return; const was = now, before = open; open = it; if (stones.length !== ITEMS.length) fill();
  const at = ITEMS.indexOf(it), t = tiles.get(it.id), dir = before ? Math.sign(at - ITEMS.indexOf(before)) : 0, start = before ? stones[at].getBoundingClientRect() : t && t.style.visibility === 'visible' ? t.getBoundingClientRect() : { left: where.x - 40, top: where.y - 30, width: 80, height: 60 };
  wrap.classList.add('on'); wrap.style.setProperty('--c', it.color); mark(it.sec); tell(it);
  bar.firstElementChild.hidden = it.kind === 'song'; $('#who').textContent = it.sec.info ? '' : it.album; $('#cap').textContent = it.sec.info || it.kind === 'song' ? '' : it.cap || it.words; const mates = it.sec.info ? it.sec.items : ITEMS.filter((i) => i.album === it.album); $('#num').textContent = mates.length > 1 ? `${mates.indexOf(it) + 1} of ${mates.length}` : '';
  now = piece(it); icons(); if (it.sec.info && mates.length < 2 && !now.video) bar.firstElementChild.hidden = true; stage.prepend(now.el); seat(now.el, room(it)); aim = it.rgb;
  if (!calm) now.el.animate([{ transform: from(now.el, start) + ` rotate(${dir * 7}deg)`, opacity: before ? .2 : 1 }, { transform: 'none', opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.16,.95,.25,1.06)' });
  if (was) leave(was, stones[ITEMS.indexOf(before)].getBoundingClientRect(), -dir);
  stones.forEach((b, i) => b.setAttribute('aria-current', i === at)); centre(stones[at], before ? 'smooth' : 'auto'); flood();
}
function leave(p, box, dir = 0) { if (!p) return; p.end(); p.el.classList.add('leaving'); if (calm || !box) return p.el.remove(); p.el.animate([{ transform: 'none', opacity: 1 }, { transform: from(p.el, box) + ` rotate(${dir * 7}deg)`, opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.5,0,.7,.4)', fill: 'forwards' }).onfinish = () => p.el.remove(); }
const step = (n) => nav(ITEMS[(ITEMS.indexOf(open) + n + ITEMS.length) % ITEMS.length].hash, true);

/* ---- where the pool springs from: the open piece, the one under the pointer, or every piece at once, each colouring the water around it ---- */
const all = new Float32Array(GX * GY * 3); let mixed = 0;
function mix() {
  const W = innerWidth, H = innerHeight; aim = all; Object.assign(dst, { x: W / 2, y: H / 2, w: W * .72, h: H * .8, spread: .36 }); if (performance.now() - mixed < 120) return; mixed = performance.now();
  const near = (list.some((i) => tiles.has(i.id)) ? list : []).map((it) => { const q = tiles.get(it.id).getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2, it.glow]; }).filter((q) => q[1] > -H * .4 && q[1] < H * 1.4);
  for (let j = 0, p = 0; j < GY; j++) for (let i = 0; i < GX; i++, p += 3) { let n = 1e-12, c = [0, 0, 0]; for (const [x, y, k] of near) { const w = 1 / (((x - (i + .5) / GX * W) ** 2 + (y - (j + .5) / GY * H) ** 2) / 1e4 + .3) ** 2; n += w; for (let q = 0; q < 3; q++) c[q] += k[q] * w; } for (let q = 0; q < 3; q++) all[p + q] = c[q] / n; }
}
function flood() {
  let el, big; if (open && now) { el = now.el; big = .33; } else {
    if (!hot || !list.includes(hot)) return mix();
    el = tiles.get(hot.id); aim = hot.rgb; big = .4; }
  const r = el.getBoundingClientRect(); Object.assign(dst, { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, spread: big }); if (open && now) { const q = room(open); Object.assign(dst, { x: q.x + q.w / 2, y: q.y + q.h / 2 + stage.offsetTop, w: q.w, h: q.h }); }
}
let last = 0;
function loop(t) {
  if (!shown) return; requestAnimationFrame(loop); now?.tick?.(); if (t - last < 30) return; const k = Math.min(1, (t - last) / 1000 * 4.5); last = t;
  if (!open) flood();
  for (const n of ['x', 'y', 'w', 'h', 'spread']) src[n] = lerp(src[n], dst[n], k); src.beat = lerp(src.beat, dst.beat, .5); for (let i = 0; i < col.length; i++) col[i] = lerp(col[i], aim[i], k * .8); mouse.k *= .96;
  const it = open || hot; chunk = it?.kind === 'pixel' ? 2 : 1; phase += calm ? 0 : k / 4.5 * (MOOD[it?.kind] || 1) * 1.4; paint(phase);
  if (open) { const m = river.scrollLeft + innerWidth / 2; for (const b of stones) { const d = (b.offsetLeft + b.offsetWidth / 2 - m) / 260, near = Math.exp(-d * d * 1.6); b.style.transform = `translateY(${(calm ? 0 : Math.sin(d * 1.5 + t / 900) * 13).toFixed(1)}px) scale(${(.86 + near * .3).toFixed(3)})`; } }
}

$('#prev').addEventListener('click', () => step(-1)); $('#next').addEventListener('click', () => step(1)); $('#play').addEventListener('click', toggle); $('#sound').addEventListener('click', () => { now.video.muted = !now.video.muted; }); $('#back').addEventListener('click', up);
{ const line = $('#line'), seek = (k) => { const v = now.video; v.currentTime = clamp(k, 0, .995) * v.duration; }, to = (e) => { const r = line.getBoundingClientRect(); seek((e.clientX - r.left) / r.width); }; line.addEventListener('pointerdown', (e) => { line.setPointerCapture(e.pointerId); to(e); }); line.addEventListener('pointermove', (e) => { if (line.hasPointerCapture(e.pointerId)) to(e); }); line.addEventListener('keydown', (e) => { const s = { ArrowLeft: -.05, ArrowRight: .05 }[e.key]; if (s) { seek(now.video.currentTime / now.video.duration + s); e.stopPropagation(); e.preventDefault(); } }); }
addEventListener('keydown', (e) => { if (!shown || e.defaultPrevented) return; if (e.key === 'Escape') up(); else if (!open) return; else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1); else if (e.key === ' ' && !/^(BUTTON|A)$/.test(e.composedPath()[0].tagName)) toggle(); else return; e.preventDefault(); e.stopPropagation(); });
{ let sx = null, sy; stage.addEventListener('touchstart', (e) => { if (open?.kind === 'film' && e.target.closest('.piece') || e.target.closest('.deck,#line,#info')) return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true }); stage.addEventListener('touchend', (e) => { if (sx == null) return; const t = e.changedTouches[0], dx = t.clientX - sx; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(t.clientY - sy) * 1.4) step(dx < 0 ? 1 : -1); sx = null; }); }
river.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { river.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
addEventListener('pointermove', (e) => { if (shown) mouse = { x: e.clientX, y: e.clientY, k: Math.min(1, mouse.k + .12) }; }, { passive: true });
field.addEventListener('scroll', () => { if (!matchMedia('(hover:hover)').matches) hot = null; }, { passive: true });
addEventListener('resize', () => { if (!shown) return; fit(); if (sec.field) lay(); if (now) { seat(now.el, room(now.it)); flood(); centre(stones[ITEMS.indexOf(open)], 'auto'); } });
document.fonts?.ready.then(() => { if (shown && sec.field) lay(); });
host.hidden = true;
return { route, has: (to) => !!find(to) };
}

const links = window.vhLinks;
window.vhLinks = (SUITE, home) => {
  const L = links(SUITE, home); if (!window.VH_POOL || !Element.prototype.attachShadow) return L; const P = build(SUITE, home, L.address);
  const rest = (to) => (P.has(to) && to.open ? { view: to.view, open: null } : to); // the page itself stays on the buttons behind the pool
  return Object.assign({}, L, { now: () => rest(L.now()), follow: (f) => { L.follow((to) => { f(rest(to)); P.route(to); }); P.route(L.now()); } });
};
})();
