/* How albums, apps and projects look once they are open inside the rainbow bubble.
   The page (index.html) keeps the bubble, its buttons and its back button; when something is opened it leaves an empty <div class="vh-album">,
   and this fills it: every piece of the album floating uncropped on the rainbow, each kind in its own frame, and one piece at a time up close.
   What is in an album comes from the page's own SUITE list. album-data.js (made by site-build/album.py) knows each piece's shape and sound. */
(function () {
  'use strict';
  const links = window.vhLinks, DATA = window.VH_ALBUM || {}, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let SUITE = {}, L = null; window.vhLinks = (s, home) => { SUITE = s; L = links(s, home); return L; };

  const css = document.createElement('style');
  css.textContent = `
.vp{--pix:'Pixelify Sans',monospace;position:relative;font:20px/1.2 VT323,monospace;color:#fff;transition:height .5s cubic-bezier(.45,0,.2,1);text-align:left}
.vp *{box-sizing:border-box}.vp [hidden]{display:none!important}.vp button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.vp :focus-visible{outline:3px dashed #fff;outline-offset:6px}
.vp .vh-dframe{position:absolute;z-index:0;overflow:visible;pointer-events:none}.vp .vh-detail{position:relative;z-index:1}
.vp-tile{position:absolute;left:0;top:0}.vp-bob{width:100%;height:100%;position:relative;animation:vpbob var(--d) ease-in-out var(--w) infinite alternate}
@keyframes vpbob{from{transform:translate(-3px,-5px)}to{transform:translate(3px,5px)}}
@keyframes vpin{from{opacity:0;scale:.7}to{opacity:1;scale:1}}
.vp-tile{animation:vpin .45s cubic-bezier(.2,.9,.3,1.3) var(--in,0s) both}
.vp-tile button{display:block;width:100%;height:100%;position:relative;transition:rotate .25s,scale .25s,box-shadow .2s}
.vp-tile button:hover,.vp-tile button:focus-visible{rotate:0deg!important;scale:1.05;z-index:2}
.vp-tile:hover{z-index:5}
.vp img,.vp video,.vp canvas{display:block}.vp-tile img,.vp-tile video{width:100%;height:100%;object-fit:contain;position:absolute;inset:0}
/* a frame for each kind: photos are prints, graphics are stickers, videos are little screens, pixel art sits on black glass */
.vp-print{background:#fff;box-shadow:0 0 0 9px #fff,0 0 0 12px #000,9px 11px 0 12px rgba(0,0,0,.6)}
.vp-tile .vp-print:hover,.vp-tile .vp-print:focus-visible{box-shadow:0 0 0 9px #fff,0 0 0 12px #000,0 0 0 17px var(--k),14px 18px 0 14px rgba(0,0,0,.5)}
.vp-sticker{background:#000;box-shadow:0 0 0 5px #000,0 0 0 9px var(--k),0 0 0 13px #000,10px 12px 0 13px rgba(0,0,0,.55)}
.vp-screen{background:#000;box-shadow:0 0 0 10px #000,0 0 0 14px var(--k),0 0 0 17px #000,8px 11px 0 17px rgba(0,0,0,.55)}
.vp-glass{background:#000;box-shadow:0 0 0 14px #000,0 0 0 18px var(--k),0 0 0 21px #000,8px 11px 0 21px rgba(0,0,0,.55)}.vp-glass img{image-rendering:pixelated}
.vp-tile .vp-screen:hover,.vp-tile .vp-sticker:hover,.vp-tile .vp-screen:focus-visible,.vp-tile .vp-sticker:focus-visible{filter:drop-shadow(0 0 14px var(--k))}
.vp-mark{position:absolute;right:10px;bottom:10px;width:40px;height:40px;padding:11px;background:#000;color:var(--k);z-index:2}.vp-mark svg{display:block;width:18px;height:18px}
.vp-name{width:max-content;padding:20px 26px;background:#000;color:#fff}.vp-name b{display:block;font:700 clamp(28px,3vw,46px)/1 var(--pix);color:var(--k);text-shadow:0 0 8px var(--k),0 0 18px var(--k);white-space:nowrap}
.vp .vh-dlgf>div:first-of-type{padding-right:0}.vp .vp-name.vh-dlgf{padding:22px 32px!important}.vp .vp-words.vh-dlgf{padding:32px 34px 36px!important}
.vp-mid{display:flex;align-items:center;height:100%}.vp-mid>.vp-bob{width:max-content;height:auto}

.vp-one{display:grid;grid-template-columns:minmax(0,1fr);gap:0 26px;align-items:start}.vp-one.with{grid-template-columns:minmax(0,1fr) min(39%,460px)}
.vp-room{position:relative;display:flex;align-items:center;justify-content:center;height:var(--h);margin:18px 0 26px}
.vp-piece{position:relative;flex:none}.vp-piece>img,.vp-piece>video,.vp-piece>canvas{width:100%;height:100%;object-fit:contain}
.vp-film{background:#000;box-shadow:0 0 0 6px #000,0 0 0 10px var(--k),0 0 0 13px #000,8px 11px 0 13px rgba(0,0,0,.55);touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:ew-resize}
.vp-film video{position:absolute;left:0;top:0;width:2px!important;height:2px!important;opacity:.01;z-index:2;pointer-events:none}
.vp-hand{position:absolute;z-index:3;top:0;bottom:0;width:44px;margin-left:-22px;display:flex;align-items:center;justify-content:center;color:var(--k)}
.vp-hand::before{content:"";position:absolute;left:20px;top:0;bottom:0;width:4px;background:#fff;box-shadow:0 0 12px var(--k)}
.vp-hand svg{position:relative;width:40px;height:40px;padding:8px;background:#000;border:4px solid #fff;box-shadow:0 0 12px var(--k)}
.vp-tag{position:absolute;z-index:2;top:10px;font:700 20px/1 var(--pix);background:#000;padding:4px 8px;pointer-events:none;transition:opacity .15s}
.vp-go{position:absolute;z-index:6;top:50%;width:60px;height:76px;margin-top:-38px;color:#fff}.vp-go svg{display:block;width:32px;height:48px;margin:auto;filter:drop-shadow(3px 0 0 #000) drop-shadow(-3px 0 0 #000) drop-shadow(0 3px 0 #000) drop-shadow(0 -3px 0 #000)}
.vp-go:first-of-type{left:-4px}.vp-go.r{right:-4px}.vp-go:hover{color:var(--k)}
.vp-bar{display:flex;align-items:center;justify-content:center;gap:4px 14px;flex-wrap:wrap;width:max-content;max-width:100%;margin:0 auto;padding:4px 16px;min-height:52px;background:#000;font-size:22px}
.vp-bar b{font:700 22px/1.1 var(--pix);color:var(--k)}.vp-bar .n{color:#bbb}.vp-bar .all{height:44px;font:700 20px/1 var(--pix);color:var(--k)}.vp-bar .all:hover{color:#fff}
.vp-ctl{width:44px;height:44px;flex:none}.vp-ctl:hover{color:var(--k)!important}.vp-ctl svg{display:block;width:22px;height:22px;margin:auto}
.vp-line{width:clamp(90px,14vw,220px);height:44px;flex:none;position:relative;touch-action:none;cursor:pointer}.vp-line::before,.vp-line i{content:"";position:absolute;left:0;top:20px;height:4px;width:100%;background:#666}.vp-line i{background:var(--k);transform-origin:0 0;transform:scaleX(0)}
.vp-river{grid-column:1/-1;display:flex;align-items:center;gap:16px;height:128px;margin:6px -40px -30px;padding:0 calc(50% - 40px);overflow-x:auto;overflow-y:hidden;scrollbar-width:none}.vp-river::-webkit-scrollbar{display:none}
.vp-river button{flex:none;height:72px;background:#000;box-shadow:0 0 0 4px #000}.vp-river img{width:100%;height:100%;object-fit:contain}.vp-river .px img{image-rendering:pixelated}
.vp-river button[aria-current=true]{box-shadow:0 0 0 4px #000,0 0 0 8px var(--k),0 0 0 11px #000}

.vp-words{padding:30px 34px;background:#000;font-size:23px;line-height:1.08}.vp-words h3{margin:0;font:700 clamp(30px,3vw,46px)/1 var(--pix);color:var(--k);text-shadow:0 0 8px var(--k),0 0 18px var(--k)}
.vp-words p,.vp-words ul{margin:12px 0 0}.vp-words ul{padding:0;list-style:none}.vp-words li{padding-left:20px;position:relative;margin:5px 0;font-size:21px}.vp-words li::before{content:">";position:absolute;left:0;color:var(--k)}
.vp-words .ver{font:700 16px/1.3 Silkscreen,monospace;color:#3bff6b;text-shadow:0 0 8px #3bff6b;margin-top:6px}.vp-words small{display:block;margin-top:10px;font-size:19px;color:#bbb}
.vp-words a{display:flex;align-items:center;min-height:44px;font:700 21px/1.1 var(--pix);color:var(--k);text-decoration:none;text-shadow:0 0 8px var(--k)}.vp-words a:hover{color:#fff}
.vp-words a.get{margin:12px 0 4px;padding:8px 16px;background:var(--k);color:#000;text-shadow:none}.vp-words a.get:hover{background:#fff}
.vp-ep{display:grid;grid-template-columns:minmax(0,40%) minmax(0,1fr);gap:46px;align-items:center;padding:26px 16px 10px}
.vp-ep{gap:76px;padding:40px 30px 40px 46px}.vp-cover{position:relative;display:block;width:100%;aspect-ratio:1;padding:0;border:0;background:none;border-radius:50%;cursor:pointer}.vp-cover canvas{position:absolute;left:-4%;top:-4%;width:108%;height:108%;pointer-events:none}.vp-cover:focus-visible{outline:4px dashed #fff;outline-offset:12px}
.vp-by{color:var(--k)}
.vp-song{display:grid;grid-template-columns:52px minmax(0,1fr);gap:2px 10px;align-items:center;margin-top:16px}.vp-song .vp-ctl{width:52px;height:60px;color:var(--k);grid-row:1/3}.vp-song div{display:flex;justify-content:space-between;gap:12px}.vp-song div span:last-child{color:#bbb}.vp-song canvas{width:100%;height:40px;cursor:pointer;touch-action:none}
@media (max-width:700px){
.vp-print{box-shadow:0 0 0 6px #fff,0 0 0 9px #000,5px 7px 0 9px rgba(0,0,0,.6)}.vp-screen{box-shadow:0 0 0 6px #000,0 0 0 9px var(--k),0 0 0 12px #000}.vp-sticker{box-shadow:0 0 0 4px #000,0 0 0 7px var(--k),0 0 0 10px #000}
.vp-one.with{grid-template-columns:minmax(0,1fr)}.vp-one.with .vp-river{grid-row:2}.vp-room{margin:12px 0 18px}.vp-ep{grid-template-columns:minmax(0,1fr);gap:50px;padding:38px 4px 8px}.vp-cover{width:78%;margin:auto}
.vp-words{padding:24px 22px;font-size:21px}.vp-river{height:96px;margin:4px -14px 0;padding:0 calc(50% - 30px);gap:12px}.vp-river button{height:54px}
.vp-bar{max-width:calc(100% - 104px);padding:2px 10px;font-size:20px;text-align:center}.vp-bar b{display:none}.vp-bar .c{flex-basis:100%;line-height:1.05}.vp-go{width:48px;height:60px;top:auto;bottom:-84px;margin:0;z-index:7}.vp-go svg{width:24px;height:36px}.vp .vp-name.vh-dlgf{padding:18px 22px!important}.vp .vp-words.vh-dlgf{padding:34px 28px 36px!important}}
@media (prefers-reduced-motion:reduce){.vp,.vp-tile,.vp-bob{animation:none;transition:none}}`;
  document.head.append(css);

  const make = (tag, cls, more) => Object.assign(document.createElement(tag), { className: cls || '' }, more), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const svg = (d, w = 10, h = 10) => `<svg viewBox="0 0 ${w} ${h}" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><path d="${d}"/></svg>`;
  const PLAY = svg('M2 0h2v1h2v1h1v1h1v1h1v2H8v1H7v1H6v1H4v1H2z'), PAUSE = svg('M1 0h3v10H1zM6 0h3v10H6z'), LOUD = svg('M0 3h2V2h1V1h2v8H3V8H2V7H0zM6 3h1v4H6zM8 1h1v8H8z'), MUTE = svg('M0 3h2V2h1V1h2v8H3V8H2V7H0zM6 3h1v1h1v-1h1v1H9v2h1v1H8V6H7v1H6V6h1V4H6z');
  const PREV = svg('M6 0h2v2H6v2H4v1H2v2h2v1h2v2h2v2H6v-2H4V8H2V7H0V5h2V4h2V2h2z', 8, 12), NEXT = svg('M2 0H0v2h2v2h2v1h2v2H4v1H2v2H0v2h2v-2h2V8h2V7h2V5H6V4H4V2H2z', 8, 12), GRIP = svg('M3 2h1v6H3V7H2V6H1V4h1V3h1zM6 2h1v1h1v1h1v2H8v1H7v1H6z');
  const time = (s) => (s / 60 | 0) + ':' + String(s % 60 | 0).padStart(2, '0'), phone = () => innerWidth <= 700;
  const FRAME = { photo: 'vp-print', art: 'vp-sticker', video: 'vp-screen', pixel: 'vp-glass', film: 'vp-film' };

  let box = null, album = null, now = null, tiles = [], stones = [], at = -1; // box: the page's empty place; at: the piece that is up close, -1 for the whole album
  const read = (key) => { const a = SUITE[key]; return { key, a, app: !a.album && !a.tracks, items: a.media.map(([src, cap, poster], i) => { const d = DATA[src] || { r: 16 / 9 };
    return { i, src, cap, thumb: d.thumb || poster || src, r: d.r, sound: d.sound, kind: /\/promo-/.test(src) ? 'film' : /\.mp4$/.test(src) ? 'video' : /\.gif$/.test(src) ? 'pixel' : a.album && key !== 'djp' ? 'photo' : 'art' }; }) }; };
  const words = (it) => it.cap || album.a.name + ', piece ' + (it.i + 1);

  /* ---- the address: #photos/vsco-days is the album, #photos/vsco-days/5 one piece ---- */
  const base = () => { const t = L.now(); return L.address(t.view, t.open); };
  const wanted = () => { if (album.app || album.items.length < 2) return 0; const tail = location.hash.slice(base().length + 1), n = parseInt(tail, 10); return n >= 1 && n <= album.items.length ? n - 1 : -1; };
  const start = () => { const n = parseInt(location.hash.slice(base().length + 1), 10); return n >= 1 && n <= album.items.length ? n - 1 : 0; };
  const nav = (i, swap) => { const to = base() + (i < 0 ? '' : '/' + (i + 1)); if (swap) history.replaceState(history.state, '', to); else history.pushState({ up: location.hash }, '', to); show(); };
  const close = () => { if (history.state && history.state.up === base()) history.back(); else nav(-1, true); };
  const step = (n) => nav((at + n + album.items.length) % album.items.length, true);
  const many = () => album && !album.app && album.items.length > 1;

  function sync() { // the page opened, changed or closed something
    const el = document.querySelector('#apps .vh-album'); if (el !== box) { stop(); box = el; album = null; at = -1; }
    if (!box) return; const key = L.now().open; if (!key) return;
    if (!album || album.key !== key) { stop(); album = read(key); at = -2; box.className = 'vh-album vp'; box.style.setProperty('--k', album.a.color); box.textContent = ''; } show();
  }
  function show() {
    const i = many() || !album.items.length ? wanted() : start(); if (i === at) return; const was = at, h = box.offsetHeight, from = was >= 0 ? stones[i] : tiles[i], r = from && from.getBoundingClientRect(); at = i;
    if (i < 0) { stop(); lay(true); if (was >= 0) tiles[was].querySelector('button').focus({ preventScroll: true, focusVisible: false }); }
    else if (was >= 0) change(i, r, Math.sign(i - was)); else { stop(); if (album.a.tracks) record(); else single(i, r); }
    if (was > -2 && !calm && (was < 0) !== (i < 0)) { const to = box.scrollHeight; box.style.height = h + 'px'; void box.offsetWidth; box.style.height = to + 'px'; setTimeout(() => { if (box) box.style.height = at < 0 ? to + 'px' : ''; }, 520); if (i >= 0) keep(); }
    if (!looping && at >= 0) { looping = true; requestAnimationFrame(tick); }
  }
  const keep = () => { const s = document.getElementById('apps').getBoundingClientRect(); if (s.top < -60 || s.top > innerHeight * .5) scrollTo({ top: scrollY + s.top - 16, behavior: calm ? 'auto' : 'smooth' }); };
  function stop() { if (now) now.end(); now = null; }

  /* ---- the whole album ---- */
  const name = () => { const t = make('div', 'vp-tile'), m = make('div', 'vp-mid'), b = make('div', 'vp-bob'), n = make('div', 'vh-detail vp-name'), c = album.items.length; b.style.cssText = '--d:6s;--w:-2s'; n.append(make('b', '', { textContent: album.a.name }), make('span', '', { textContent: c + (c === 1 ? ' piece' : ' pieces') })); b.append(n); m.append(b); t.append(m); return t; };
  function lay(fresh) {
    if (fresh) {
      box.textContent = ''; stones = []; const sign = name(); box.append(sign);
      tiles = album.items.map((it, i) => {
        const t = make('div', 'vp-tile'), bob = make('div', 'vp-bob'), b = make('button', FRAME[it.kind], { type: 'button' }), im = make('img', 'vp-art', { src: it.thumb, alt: '' });
        t.style.setProperty('--in', Math.min(i, 14) * .035 + .05 + 's'); bob.style.cssText = `--d:${4 + (i * 7 % 5) * .6}s;--w:-${(i * 13 % 9) * .7}s`; b.dataset.nopull = ''; if (it.kind === 'photo') b.style.rotate = ((i * 37 % 7) - 3) * .55 + 'deg'; b.setAttribute('aria-label', words(it)); b.append(im);
        if (it.kind === 'video') { b.append(make('span', 'vp-mark', { innerHTML: PLAY })); let v = null, wait; b.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse' || calm) return; wait = setTimeout(() => { v = make('video', '', { src: it.src, muted: true, loop: true, playsInline: true }); v.addEventListener('playing', () => { if (v) v.style.opacity = 1; }); v.style.opacity = 0; im.after(v); v.play().catch(() => {}); }, 140); }); b.addEventListener('pointerleave', () => { clearTimeout(wait); if (v) { v.pause(); v.remove(); v = null; } }); }
        b.addEventListener('click', () => nav(i)); bob.append(b); t.append(bob); box.append(t); return t;
      }); tiles.sign = sign;
    }
    // rows that fill the width, every piece in its own shape; the name keeps its width and sits before the first piece
    const small = phone(), pad = small ? 16 : 26, W = box.clientWidth - pad * 2, gap = small ? 32 : 46, want = small ? Math.min(180, W * .5) : clamp(innerHeight * .3, 200, 300), nw = tiles.sign.querySelector('.vp-name').offsetWidth;
    const cells = [{ el: tiles.sign, r: 0, px: nw }, ...album.items.map((it, i) => ({ el: tiles[i], r: it.r, px: 0 }))], rows = []; let row = [];
    const tall = (r) => (W - gap * (r.length - 1) - r.reduce((n, c) => n + c.px, 0)) / Math.max(.01, r.reduce((n, c) => n + c.r, 0));
    for (const c of cells) { if (row.length && tall([...row, c]) < want * (row[0].px && row.length === 1 ? .5 : .72)) { rows.push(row); row = []; } row.push(c); if (c.r && tall(row) <= want) { rows.push(row); row = []; } } if (row.length) rows.push(row);
    let y = pad; for (const r of rows) { const h = r.every((c) => c.px) ? 100 : Math.min(tall(r), want * 1.25), total = r.reduce((n, c) => n + c.px + c.r * h, 0) + gap * (r.length - 1); let x = pad + (W - total) / 2; for (const c of r) { const w = c.px || c.r * h, s = c.el.style; s.left = x + 'px'; s.top = y + 'px'; s.width = w + 'px'; s.height = h + 'px'; x += w + gap; } y += h + gap; }
    box.style.height = y - gap + pad + 'px';
  }

  /* ---- one piece up close ---- */
  let room, bar, river, pieceEl, parts;
  function single(i, r) {
    box.textContent = ''; box.style.height = ''; const n = album.items.length, wrap = make('div', 'vp-one' + (album.app ? ' with' : '')); tiles = [];
    if (n) {
      const left = make('div'); room = make('div', 'vp-room'); bar = make('div', 'vp-bar'); left.append(room, bar); wrap.append(left);
      if (n > 1) { const go = (d, s, cls, label) => { const b = make('button', cls, { type: 'button', innerHTML: s }); b.dataset.nopull = ''; b.setAttribute('aria-label', label); b.addEventListener('click', () => step(d)); room.append(b); }; go(-1, PREV, 'vp-go', 'Previous piece'); go(1, NEXT, 'vp-go r', 'Next piece'); }
    } else wrap.style.cssText = 'grid-template-columns:min(100%,560px);justify-content:center;padding:14px 0 20px';
    if (album.app) { const side = make('div'); side.style.position = 'relative'; const w = make('div', 'vh-detail vp-words'); side.append(w); wrap.append(side); tell(w); }
    stones = []; river = null; if (n > 1) { river = make('div', 'vp-river'); stones = album.items.map((it) => { const b = make('button', it.kind === 'pixel' ? 'px' : '', { type: 'button' }); b.dataset.nopull = ''; b.style.aspectRatio = Math.max(it.r, .6); if (it.r > 2) b.style.height = (phone() ? 108 : 144) / it.r + 'px'; b.setAttribute('aria-label', words(it)); b.append(make('img', 'vp-art', { src: it.thumb, alt: '' })); b.addEventListener('click', () => nav(it.i, true)); river.append(b); return b; }); wrap.append(river);
      river.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { river.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false }); }
    box.append(wrap); if (!n) return; swipe(room); size(); change(i, r, 0);
  }
  const size = () => { const side = phone() ? 14 : album.items.length > 1 ? 74 : 30, W = room.clientWidth - side * 2, H = phone() ? Math.min(innerHeight * .62, 560) : clamp(innerHeight - 330, 300, 760); room.W = W; room.H = Math.min(H, Math.max(...album.items.map((it) => it.kind === 'pixel' ? Math.min(420, W) : W / it.r))); room.style.setProperty('--h', room.H + 'px'); };
  const seat = (el, it) => { const w = Math.min(room.W, room.H * it.r); el.style.width = w + 'px'; el.style.height = w / it.r + 'px'; };
  function change(i, r, dir) {
    const it = album.items[i], old = pieceEl; if (old && old.isConnected) old.remove(); stop(); const el = pieceEl = make('div', 'vp-piece vp-art ' + FRAME[it.kind]); el.dataset.nopull = ''; room.append(el); seat(el, it); now = piece(it, el); control(it);
    if (!calm) { const b = el.getBoundingClientRect(); el.animate([r && r.width ? { transform: `translate(${r.left + r.width / 2 - b.left - b.width / 2}px,${r.top + r.height / 2 - b.top - b.height / 2}px) scale(${r.width / b.width}) rotate(${dir * 6}deg)` } : { transform: 'scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.16,.95,.25,1.08)' }); }
    stones.forEach((b, j) => b.setAttribute('aria-current', j === i)); if (river) requestAnimationFrame(() => { const b = stones[i]; if (b && river) river.scrollTo({ left: b.offsetLeft - river.offsetLeft + b.offsetWidth / 2 - river.clientWidth / 2, behavior: calm || !dir ? 'auto' : 'smooth' }); });
  }
  function piece(it, el) {
    if (it.kind !== 'video' && it.kind !== 'film') { const im = make('img', '', { src: it.thumb, alt: words(it) }); if (it.src !== it.thumb) { const big = new Image(); big.onload = () => { im.src = big.src; }; big.src = it.src; } el.append(im); return { end() {} }; }
    const v = make('video', '', { src: it.src.replace('/promo-', '/./promo-'), poster: it.thumb, muted: true, loop: true, playsInline: true }); // "/./": promo.js, the slider for the standalone pages, leaves this one alone
    v.setAttribute('playsinline', ''); v.setAttribute('aria-label', words(it)); el.append(v); v.play().catch(() => {}); let draw = null;
    if (it.kind === 'film') {
      const c = make('canvas', '', { width: 1600, height: 900 }), x = c.getContext('2d', { alpha: false }), hand = make('span', 'vp-hand', { tabIndex: 0, innerHTML: GRIP }), A = make('span', 'vp-tag', { textContent: 'BURROW' }), B = make('span', 'vp-tag', { textContent: 'GLASS' }), pic = new Image(); let k = .5; pic.onload = () => draw(); pic.src = it.thumb; A.style.left = B.style.right = '10px'; el.append(c, A, B, hand);
      for (const [n, s] of [['role', 'slider'], ['aria-label', 'Compare the two looks: Burrow on the left, Glass on the right'], ['aria-valuemin', 0], ['aria-valuemax', 100]]) hand.setAttribute(n, s);
      draw = () => { const X = Math.round(1600 * k); if (v.readyState > 1 && v.currentTime > .05) { if (X) x.drawImage(v, 0, 0, X, 898, 0, 0, X, 900); if (X < 1600) x.drawImage(v, X, 902, 1600 - X, 898, X, 0, 1600 - X, 900); } else if (pic.complete && pic.naturalWidth) x.drawImage(pic, 0, 0, 1600, 900); };
      const move = (n) => { k = clamp(n, 0, 1); hand.style.left = k * 100 + '%'; hand.setAttribute('aria-valuenow', Math.round(k * 100)); A.style.opacity = k < .16 ? 0 : 1; B.style.opacity = k > .86 ? 0 : 1; draw(); }, to = (e) => { const r = el.getBoundingClientRect(); move((e.clientX - r.left) / r.width); };
      el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); to(e); }); el.addEventListener('pointermove', (e) => { if (el.hasPointerCapture(e.pointerId)) to(e); }); hand.addEventListener('keydown', (e) => { const s = { ArrowLeft: -.05, ArrowRight: .05 }[e.key]; if (s) { move(k + s); e.preventDefault(); e.stopPropagation(); } }); move(.5);
    } else v.addEventListener('click', () => toggle());
    ['play', 'pause', 'volumechange'].forEach((n) => v.addEventListener(n, icons)); return { v, draw, end() { v.pause(); v.removeAttribute('src'); v.load(); } };
  }
  const toggle = () => { const v = now && now.v; if (v) v.paused ? v.play().catch(() => {}) : v.pause(); else if (now && now.toggle) now.toggle(); };
  function control(it) {
    bar.textContent = ''; parts = {}; const v = now.v, ctl = (f) => { const b = make('button', 'vp-ctl', { type: 'button' }); b.dataset.nopull = ''; b.addEventListener('click', f); bar.append(b); return b; };
    if (v) { parts.play = ctl(toggle); const l = parts.line = make('span', 'vp-line', { tabIndex: 0, innerHTML: '<i></i>' }); for (const [n, s] of [['role', 'slider'], ['aria-label', 'Place in the video'], ['aria-valuemin', 0], ['aria-valuemax', 100]]) l.setAttribute(n, s); bar.append(l);
      const seek = (k) => { if (v.duration) v.currentTime = clamp(k, 0, .995) * v.duration; }, to = (e) => { const r = l.getBoundingClientRect(); seek((e.clientX - r.left) / r.width); }; l.addEventListener('pointerdown', (e) => { l.setPointerCapture(e.pointerId); to(e); }); l.addEventListener('pointermove', (e) => { if (l.hasPointerCapture(e.pointerId)) to(e); }); l.addEventListener('keydown', (e) => { const s = { ArrowLeft: -.05, ArrowRight: .05 }[e.key]; if (s) { seek(v.currentTime / v.duration + s); e.preventDefault(); e.stopPropagation(); } });
      if (it.sound) parts.sound = ctl(() => { v.muted = !v.muted; }); }
    if (!album.app) { bar.append(make('b', '', { textContent: album.a.name })); const c = it.cap || album.a.lede; if (c) bar.append(make('span', 'c', { textContent: c })); }
    const n = album.items.length; if (n > 1) bar.append(make('span', 'n', { textContent: it.i + 1 + ' of ' + n })); if (many()) { const b = make('button', 'all', { type: 'button', textContent: 'SEE ALL' }); b.addEventListener('click', close); bar.append(b); } bar.hidden = !bar.childNodes.length; icons();
  }
  function icons() { const v = now && now.v; if (!v || !parts || !parts.play) return; parts.play.innerHTML = v.paused ? PLAY : PAUSE; parts.play.setAttribute('aria-label', v.paused ? 'Play' : 'Pause'); if (parts.sound) { parts.sound.innerHTML = v.muted ? MUTE : LOUD; parts.sound.setAttribute('aria-label', v.muted ? 'Turn the sound on' : 'Turn the sound off'); } }
  const swipe = (el) => { let x = null, y; el.addEventListener('touchstart', (e) => { x = e.target.closest('.vp-film') ? null : e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true }); el.addEventListener('touchend', (e) => { if (x == null || album.items.length < 2) return; const t = e.changedTouches[0], d = t.clientX - x; if (Math.abs(d) > 45 && Math.abs(d) > Math.abs(t.clientY - y) * 1.4) step(d < 0 ? 1 : -1); x = null; }); };

  /* ---- a record: the cover art, edge to edge on vinyl. The song moves the bubble it lies on: press() turns the song's eight bands of sound
     (measured beforehand by album.py, so it needs no access to the audio) into window.vhSound, and the page's own rainbow draws from that ---- */
  const S = window.vhSound = { live: false, bass: 0, high: 0, level: 0, spin: 0, side: new Float32Array(33), hit: new Float32Array(8), base: new Float32Array(8), push: 300, speed: 42, x: .5, y: .5, r: 100 };
  const feel = (v, dt) => { v.forEach((q, i) => { S.base[i] += (q - S.base[i]) * (1 - Math.exp(-dt * 5)); S.hit[i] = q * .3 + Math.max(0, q - S.base[i]) * 1.9; }); const p = S.hit; S.kick = (p[0] + p[1] + p[2] * .5) / 2.5; S.snap = (p[5] + p[6] + p[7]) / 3; S.bass = (v[0] + v[1]) / 2; S.high = (v[5] + v[6] + v[7]) / 3; S.level = v.reduce((t, q) => t + q, 0) / 8; S.live = S.level > .015;
    for (let i = 0; i < 33; i++) { const m = i / 32 * 7, lo = Math.min(6, m | 0); S.side[i] = p[lo] + (p[lo + 1] - p[lo]) * (m - lo); } }; // low notes push below the record, high ones above it
  // The rainbow as a shallow liquid. The rim of the record is a pump: it shoves the liquid out and draws it back with the song, and its turning
  // drags the liquid round. h is the height of the liquid, u and v its speed (between cells), dx and dy how far each bit of colour was carried.
  // Waves travel, bounce off the bubble's edge and die down; the colours then drift home. The page paints its usual pattern, only carried along
  let F = null, slow = 0;
  S.flow = (w, H, dt) => {
    const n = w * H; if (!F || F.w !== w || F.H !== H) F = { w, H, h: new Float32Array(n), u: new Float32Array(n), v: new Float32Array(n), dx: new Float32Array(n), dy: new Float32Array(n), ax: new Float32Array(n), ay: new Float32Array(n), rim: null, key: '' };
    const { h, u, v, dx, dy, ax, ay } = F, cx = S.x * w, cy = S.y * H, R = S.r / 10, key = [cx | 0, cy | 0, R | 0].join();
    if (F.key !== key) { F.key = key; F.rim = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < w - 1; x++) { const X = x + .5 - cx, Y = y + .5 - cy, r = Math.hypot(X, Y); if (r > R - 2.5 && r < R + 1.5) F.rim.push([y * w + x, Math.round(Math.acos(clamp(Y / r, -1, 1)) / Math.PI * 32), Math.atan2(Y, X), X / r, Y / r]); } }
    // steps longer than .4 of a cell blow up when frames are slow
    slow += (S.kick - slow) * (1 - Math.exp(-dt * 2)); const C = S.speed, N = Math.max(1, Math.ceil(dt * C / .4)), q = dt / N, keep = Math.exp(-q * 1.1), calmDown = Math.exp(-q * 1.1), t = performance.now() / 1000;
    for (let s = 0; s < N; s++) {
      for (const [k, side, ang, nx, ny] of F.rim) { const out = S.push * Math.min(1, R / 20) * (S.kick * .8 + S.side[side] * .6 - slow * .7 + S.snap * .6 * Math.sin(ang * 9 + t * 7)), round = S.spin * 5; u[k] = nx * out - ny * round; v[k] = ny * out + nx * round; }
      for (let y = 0; y < H; y++) for (let x = 0, k = y * w; x < w; x++, k++) { u[k] = x < w - 1 ? (u[k] - C * q * (h[k + 1] - h[k])) * keep : 0; v[k] = y < H - 1 ? (v[k] - C * q * (h[k + w] - h[k])) * keep : 0; }
      for (let y = 0; y < H; y++) for (let x = 0, k = y * w; x < w; x++, k++) h[k] = (h[k] - C * q * (u[k] - (x ? u[k - 1] : 0) + v[k] - (y ? v[k - w] : 0))) * calmDown; }
    const home = Math.exp(-dt * 2.6); let most = 0; // carry the colours along
    for (let y = 0; y < H; y++) for (let x = 0, k = y * w; x < w; x++, k++) { const U = (u[k] + (x ? u[k - 1] : 0)) / 2 * dt, V = (v[k] + (y ? v[k - w] : 0)) / 2 * dt, X = clamp(x - U, 0, w - 1.001), Y = clamp(y - V, 0, H - 1.001), i = X | 0, j = Y | 0, a = X - i, b = Y - j, p = j * w + i, r = i < w - 1 ? 1 : 0, d = j < H - 1 ? w : 0;
      ax[k] = ((dx[p] * (1 - a) + dx[p + r] * a) * (1 - b) + (dx[p + d] * (1 - a) + dx[p + d + r] * a) * b - U) * home; ay[k] = ((dy[p] * (1 - a) + dy[p + r] * a) * (1 - b) + (dy[p + d] * (1 - a) + dy[p + d + r] * a) * b - V) * home; most = Math.max(most, Math.abs(ax[k]), Math.abs(ay[k])); }
    F.dx = ax; F.dy = ay; F.ax = dx; F.ay = dy; S.moving = S.live || most > .12; if (!S.moving || !(most < 60)) F = null; return F;
  };
  S.edge = (x, y) => F ? clamp(F.h[clamp(y * F.H | 0, 0, F.H - 1) * F.w + clamp(x * F.w | 0, 0, F.w - 1)] * BULGE, -.8, 1.2) : 0; // how hard the liquid leans on the bubble's edge there
  const BULGE = .008;
  function press(host, src) {
    const c = make('canvas'), x = c.getContext('2d'), disc = make('canvas'), shine = make('canvas'), art = new Image(), v = new Float32Array(8), TAU = Math.PI * 2;
    let D = 0, turn = 0, speed = 0, last = 0, seen = 0; host.append(c); art.onload = () => { D = 0; }; art.src = src;
    const cut = () => { // the parts that never change, drawn once for this size
      c.width = c.height = Math.round(D * 1.08); disc.width = disc.height = shine.width = shine.height = D; const R = D / 2, g = disc.getContext('2d'), s = shine.getContext('2d'); g.fillStyle = '#0b0b0b'; g.beginPath(); g.arc(R, R, R - 1, 0, TAU); g.fill(); g.clip();
      if (art.naturalWidth) g.drawImage(art, 0, 0, D, D); for (let r = R * .13; r < R * .97; r += D / 110) { g.beginPath(); g.arc(R, R, r, 0, TAU); g.lineWidth = D / 460; g.strokeStyle = 'rgba(0,0,0,.2)'; g.stroke(); } g.beginPath(); g.arc(R, R, R - D / 160, 0, TAU); g.lineWidth = D / 80; g.strokeStyle = '#000'; g.stroke();
      const k = s.createConicGradient(-1.1, R, R); [0, .5].forEach((o) => { [[0, '255,60,120,0'], [.03, '255,60,120,.5'], [.06, '255,220,60,.6'], [.085, '255,255,255,.8'], [.11, '60,255,200,.6'], [.14, '110,90,255,.5'], [.18, '110,90,255,0']].forEach(([q, w]) => k.addColorStop(o + q, `rgba(${w})`)); }); k.addColorStop(1, 'rgba(255,60,120,0)'); s.fillStyle = k; s.beginPath(); s.arc(R, R, R - D / 80, 0, TAU); s.fill(); };
    const frame = (on, bars, time) => {
      const w = Math.round(host.offsetWidth * Math.min(2, devicePixelRatio || 1)); if (!w) return; if (w !== D) { D = w; cut(); }
      const t = performance.now(), dt = Math.min(.1, (t - last) / 1000); last = t; const f = time * 16, n = f | 0;
      for (let i = 0; i < 8; i++) { const b = on && bars[i], p = b ? (parseInt(b[n], 36) || 0) / 35 : 0, q = b ? (parseInt(b[n + 1], 36) || 0) / 35 : 0, to = p + (q - p) * (f - n); v[i] += (to - v[i]) * (1 - Math.exp(-dt * (to > v[i] ? 30 : 8))); }
      feel(v, dt); const flow = document.querySelector('#apps .vh-flow'); if (flow && t - seen > 150) { seen = t; const a = flow.getBoundingClientRect(), b = host.getBoundingClientRect(); S.x = (b.left + b.width / 2 - a.left) / a.width; S.y = (b.top + b.height / 2 - a.top) / a.height; S.r = host.offsetWidth / 2; }
      speed += ((on ? 1.7 : calm ? 0 : .22) - speed) * (1 - Math.exp(-dt * 3)); turn = (turn + speed * dt) % TAU; S.spin = on ? speed : 0; // up to speed, and slowly to a stop, like the real thing
      const M = c.width / 2, R = D / 2 * (1 + S.bass * .04); x.clearRect(0, 0, c.width, c.width); x.save(); x.translate(M, M); x.rotate(turn); x.drawImage(disc, -R, -R, R * 2, R * 2); x.restore();
      x.globalAlpha = .32 + S.high * .5; x.drawImage(shine, M - R, M - R, R * 2, R * 2); x.globalAlpha = 1; const h = R * (on ? .035 : .16); x.fillStyle = '#000'; x.beginPath(); x.arc(M, M, h, 0, TAU); x.fill(); if (!on) { const u = R * .075; x.fillStyle = '#fff'; x.beginPath(); x.moveTo(M - u * .7, M - u); x.lineTo(M + u * 1.1, M); x.lineTo(M - u * .7, M + u); x.fill(); }
    };
    return { frame, end() { const out = () => { if (window.vhSound !== S || now && now.vinyl) return; v.forEach((q, i) => { v[i] = q * .88; }); S.spin = 0; feel(v, .016); if (S.live) requestAnimationFrame(out); }; requestAnimationFrame(out); } }; // the bubble calms down after the album is closed
  }

  /* ---- an EP: the record, and its songs beside it ---- */
  function record() {
    box.textContent = ''; box.style.height = ''; stones = []; tiles = []; const a = album.a, wrap = make('div', 'vp-ep'), cover = make('button', 'vp-cover vp-art', { type: 'button' }), side = make('div'), deck = make('div', 'vh-detail vp-words'), au = new Audio(); au.preload = 'none'; side.style.position = 'relative'; cover.dataset.nopull = cover.dataset.round = ''; const vinyl = press(cover, album.items[0].src); side.append(deck); wrap.append(cover, side); box.append(wrap);
    deck.append(make('h3', '', { textContent: a.name }), make('p', 'vp-by', { textContent: 'Artist: ' + a.artist })); let cur = -1;
    const songs = a.tracks.map((t, i) => { const d = DATA[t.src] || { len: 1, wave: [], bars: [] }, row = make('div', 'vp-song'), b = make('button', 'vp-ctl', { type: 'button', innerHTML: PLAY }), h = make('div'), w = make('canvas', '', { width: 288, height: 22 }); b.dataset.nopull = ''; b.setAttribute('aria-label', 'Play ' + t.t); h.append(make('span', '', { textContent: t.t }), make('span', '', { textContent: t.len })); row.append(b, h, w); deck.append(row);
      const start = (k) => { if (cur !== i) { cur = i; au.src = t.src; } if (k != null) { const set = () => { au.currentTime = k * au.duration; }; au.readyState ? set() : au.addEventListener('loadedmetadata', set, { once: true }); } au.play().catch(() => {}); };
      b.addEventListener('click', () => cur === i && !au.paused ? au.pause() : start()); w.addEventListener('pointerdown', (e) => { const r = w.getBoundingClientRect(); start(clamp((e.clientX - r.left) / r.width, 0, .99)); }); return { b, h, w, d, t, start }; });
    deck.append(make('p', '', { textContent: a.lede })); au.addEventListener('ended', () => { if (songs[cur + 1]) songs[cur + 1].start(0); });
    now = { vinyl, toggle: () => cur < 0 ? songs[0].start() : au.paused ? au.play() : au.pause(), end() { au.pause(); au.removeAttribute('src'); vinyl.end(); }, draw() {
      songs.forEach(({ b, h, w, d, t }, i) => { const on = cur === i, going = on && !au.paused, k = on && au.duration ? au.currentTime / au.duration : 0, x = w.getContext('2d'); if (b.dataset.on !== String(going)) { b.dataset.on = going; b.innerHTML = going ? PAUSE : PLAY; b.setAttribute('aria-label', (going ? 'Pause ' : 'Play ') + t.t); } h.lastChild.textContent = on ? time(au.currentTime) + ' / ' + t.len : t.len;
        x.clearRect(0, 0, 288, 22); d.wave.forEach((p, j) => { const n = Math.max(1, Math.round(p * 10)) * 2; x.fillStyle = j / d.wave.length < k ? a.color : '#777'; x.fillRect(j * 4, 11 - n / 2, 3, n); }); });
      const on = cur >= 0 && !au.paused, say = (on ? 'Pause ' : 'Play ') + a.name; if (cover.getAttribute('aria-label') !== say) cover.setAttribute('aria-label', say); vinyl.frame(on, cur < 0 ? [] : songs[cur].d.bars, au.currentTime); } };
    cover.addEventListener('click', now.toggle);
  }

  /* ---- an app's or a project's words and links ---- */
  const rel = {};
  function tell(el) {
    const a = album.a, page = 'https://github.com/vanir-hiem/' + a.repo, link = (label, href, cls) => make('a', cls, { href, target: '_blank', rel: 'noopener', textContent: label });
    const draw = () => { const r = rel[a.key] || {}, ver = r.tag || a.ver, files = r.files || []; el.textContent = ''; el.append(make('h3', '', { textContent: a.name })); if (ver) el.append(make('p', 'ver', { textContent: ver })); if (a.lede) el.append(make('p', '', { textContent: a.lede }));
      if (a.feats.length) { const u = make('ul'); a.feats.forEach((f) => u.append(make('li', '', { textContent: f }))); el.append(u); } if (a.needs && a.needsLabel !== 'status') el.append(make('p', '', { textContent: a.needsLabel + ': ' + a.needs }));
      if (a.repo) (files.length ? files : [null]).forEach((f) => el.append(link('DOWNLOAD ' + ver + (f ? ' \u00b7 ' + f.os : ''), f ? f.href : page + '/releases/latest', 'get'))); a.links.forEach((l, i) => el.append(link(l.label, l.href, i || a.repo ? '' : 'get')));
      if (a.repo) el.append(link('read more on GitHub', page, ''), make('small', '', { textContent: (files.length ? files.map((f) => f.os[0] + f.os.slice(1).toLowerCase() + ' ' + f.mb + ' MB').join(', ') + '. ' : '') + 'Always the newest version, straight from GitHub.' + (files.some((f) => f.os === 'WINDOWS') ? ' The installer isn\u2019t signed yet, so Windows may ask: More info, then Run anyway.' : '') })); else if (a.note && a.note[0] !== '[') el.append(make('small', '', { textContent: a.note })); };
    draw(); if (!a.repo || rel[a.key]) return; rel[a.key] = {}; fetch('https://api.github.com/repos/vanir-hiem/' + a.repo + '/releases/latest').then((r) => (r.ok ? r.json() : null)).then((j) => { if (!j || !j.tag_name) return; rel[a.key] = { tag: j.tag_name, files: (j.assets || []).map((f) => ({ href: f.browser_download_url, os: /\.exe$/i.test(f.name) ? 'WINDOWS' : /\.dmg$/i.test(f.name) ? 'MAC' : /\.zip$/i.test(f.name) ? 'ZIP' : '', mb: Math.max(1, Math.round(f.size / 1048576)) })).filter((f) => f.os) }; if (el.isConnected) draw(); }).catch(() => {});
  }

  let looping = false;
  function tick(t) { // one loop while something is up close: the film's join, the seek line, the songs and the river's wave
    if (!box || !box.isConnected || at < 0) { looping = false; stop(); return; } requestAnimationFrame(tick);
    if (now) { if (now.draw) now.draw(); const v = now.v; if (v && parts && parts.line) { const k = v.currentTime / (v.duration || 1); parts.line.firstChild.style.transform = `scaleX(${k})`; parts.line.setAttribute('aria-valuenow', Math.round(k * 100)); } }
    if (river && !calm) { const m = river.scrollLeft + river.clientWidth / 2 + river.offsetLeft; for (const b of stones) { const d = (b.offsetLeft + b.offsetWidth / 2 - m) / 240; b.style.transform = `translateY(${(Math.sin(d * 1.5 + t / 1100) * 9).toFixed(1)}px) scale(${(.84 + Math.exp(-d * d * 1.6) * .24).toFixed(3)})`; } }
  }

  // the page's own back button and Esc go up one step at a time: piece, album, folder
  addEventListener('click', (e) => { if (box && many() && at >= 0 && e.target.closest && e.target.closest('.vh-back')) { e.preventDefault(); e.stopPropagation(); close(); } }, true);
  addEventListener('keydown', (e) => { if (!box || at < 0 || !box.isConnected || e.target.matches && e.target.matches('[role=slider],input')) return; const n = album.items.length > 1; if (e.key === 'Escape' && many()) close(); else if (n && e.key === 'ArrowLeft') step(-1); else if (n && e.key === 'ArrowRight') step(1); else if (e.key === ' ' && now && (now.v || now.toggle) && !/^(BUTTON|A)$/.test(e.target.tagName)) toggle(); else return; e.preventDefault(); e.stopImmediatePropagation(); }, true);
  addEventListener('popstate', () => { if (box && box.isConnected && album && L.now().open === album.key) show(); });
  let wide = innerWidth; addEventListener('resize', () => { if (!box || !box.isConnected || !album) return; if (innerWidth === wide && phone()) return; wide = innerWidth; if (at < 0) lay(); else if (room && room.isConnected) { size(); seat(pieceEl, album.items[at]); } });
  document.fonts && document.fonts.ready.then(() => { if (box && box.isConnected && album && at < 0) lay(); });
  new MutationObserver(() => { const el = document.querySelector('#apps .vh-album'); if (el !== box || (box && !album)) sync(); }).observe(document.body, { childList: true, subtree: true });
})();
