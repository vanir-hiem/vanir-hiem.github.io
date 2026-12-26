/* The app films. One video file holds two films in step: the Burrow look on top, the Glass look below it.
   This draws them on one picture with a slider between them: Burrow to the left of the handle, Glass to the right.
   Any <video> on the page whose file is media/promo-*.mp4 gets it, in the gallery and in the enlarged viewer. */
(function () {
  'use strict';
  const FILM = /media\/promo-[\w-]+\.mp4/, W = 1600, H = 900, kept = {}, players = new Map(); // kept: where each film and its handle were left
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = document.createElement('style');
  css.textContent = `
video[src*="media/promo-"]{position:absolute!important;left:0;top:0;width:2px!important;height:2px!important;opacity:.01!important;pointer-events:none!important;z-index:3}
.vh-media:has(video[src*="media/promo-"]){aspect-ratio:16/9!important;cursor:default!important}
.vh-media:has(video[src*="media/promo-"]) .vh-garr{top:calc(100% - 28px)!important}
.vh-promo{position:absolute;inset:0;overflow:hidden;touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:ew-resize;--c:#fff;font-family:'Pixelify Sans',monospace;font-weight:700}
.vh-zoom>.vh-promo{position:relative;inset:auto;flex:none;width:min(86vw,calc(88vh*16/9));aspect-ratio:16/9;background:#000}
.vh-promo canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:zoom-in}
.vh-zoom>.vh-promo canvas{cursor:ew-resize}.vh-zoom>.vh-promo .vh-pplay{left:8px}
.vh-pline{position:absolute;top:0;bottom:0;left:0;width:44px;margin-left:-22px;cursor:ew-resize;outline:none;will-change:transform}
.vh-pline::before{content:"";position:absolute;top:0;bottom:0;left:50%;width:4px;margin-left:-2px;background:#fff;box-shadow:0 0 6px var(--c),0 0 16px var(--c)}
.vh-pknob{position:absolute;left:50%;top:50%;width:44px;height:36px;margin:-18px 0 0 -22px;display:flex;align-items:center;justify-content:center;gap:7px;background:#000;border:4px solid #fff;box-shadow:0 0 8px var(--c),0 0 20px var(--c);box-sizing:border-box}
.vh-pknob i{width:0;height:0;border:6px solid transparent}.vh-pknob i:first-child{border-right-color:var(--c);border-left:0}.vh-pknob i:last-child{border-left-color:var(--c);border-right:0}
.vh-pline:focus-visible .vh-pknob{outline:3px solid var(--c);outline-offset:4px}
.vh-ptag{position:absolute;top:10px;font-size:20px;line-height:1;color:#fff;text-shadow:0 0 3px #000,0 0 8px #000,0 0 14px var(--c);pointer-events:none;transition:opacity .15s}
.vh-pplay{position:absolute;left:50px;bottom:8px;width:36px;height:36px;padding:0;border:0;background:none;cursor:pointer;color:#fff;filter:drop-shadow(0 0 3px #000) drop-shadow(0 0 7px var(--c));opacity:.8}
.vh-pplay:hover,.vh-pplay:focus-visible{opacity:1}.vh-pplay svg{display:block;width:20px;height:20px;margin:8px}
.vh-promo .vh-pplay.big{left:50%!important;bottom:12%;width:72px;height:72px;margin-left:-36px;background:#000;border:4px solid #fff;box-shadow:0 0 8px var(--c),0 0 20px var(--c);box-sizing:border-box;opacity:1}.vh-pplay.big svg{width:36px;height:36px;margin:14px}
@media (max-width:700px){.vh-zoom:has(video[src*="media/promo-"]) .vh-garr{top:auto!important;bottom:12vh}.vh-ptag{font-size:16px;top:7px}}`;
  document.head.append(css);

  const el = (tag, cls, more) => Object.assign(document.createElement(tag), { className: cls }, more);
  function player(video) {
    const src = video.getAttribute('src'), zoomed = !!video.closest('.vh-zoom'), mine = kept[src] || (kept[src] = { x: .5, t: 0, seen: false, paused: false });
    const box = el('div', 'vh-promo'), canvas = el('canvas', ''), line = el('div', 'vh-pline'), left = el('span', 'vh-ptag', { textContent: 'BURROW' }), right = el('span', 'vh-ptag', { textContent: 'GLASS' }), play = el('button', 'vh-pplay', { type: 'button' }), g = canvas.getContext('2d', { alpha: false });
    let x = mine.x, dead = false, still = null, sweep = 0, ready = false;
    box.dataset.nopull = ''; left.style.left = '10px'; right.style.right = '10px'; line.innerHTML = '<span class="vh-pknob"><i></i><i></i></span>'; const knob = line.firstChild;
    line.tabIndex = 0; for (const [k, v] of [['role', 'slider'], ['aria-label', 'Compare the two looks: Burrow on the left, Glass on the right'], ['aria-valuemin', 0], ['aria-valuemax', 100]]) line.setAttribute(k, v);
    const host = video.parentElement, arrow = host.querySelector('.vh-garr'), colour = zoomed ? arrow && arrow.style.color : host.style.borderColor; box.style.setProperty('--c', colour || '#0ff');
    canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', video.getAttribute('aria-label') || ''); box.append(canvas, left, right, line, play); video.after(box);

    const draw = () => {
      if (dead) return; const w = canvas.width, h = canvas.height, cut = Math.round(w * x);
      if (ready && video.readyState > 1) {
        const k = W / w, n = 2; // n: the rows beside the join, where the two films bleed into each other
        if (cut > 0) g.drawImage(video, 0, 0, cut * k, H - n, 0, 0, cut, h);
        if (cut < w) g.drawImage(video, cut * k, H + n, W - cut * k, H - n, cut, 0, w - cut, h);
      } else if (still) g.drawImage(still, 0, 0, w, h);
    };
    const place = () => {
      line.style.transform = `translateX(${x * box.clientWidth}px)`; knob.style.transform = `translateX(${Math.max(0, 24 - x * box.clientWidth) - Math.max(0, 24 - (1 - x) * box.clientWidth)}px)`; left.style.opacity = x < .16 ? 0 : 1; right.style.opacity = x > .86 ? 0 : 1;
      const p = Math.round(x * 100); line.setAttribute('aria-valuenow', p); line.setAttribute('aria-valuetext', p === 100 ? 'All Burrow' : p === 0 ? 'All Glass' : p + '% Burrow, ' + (100 - p) + '% Glass'); draw();
    };
    const move = (to) => { x = mine.x = Math.min(1, Math.max(0, to)); place(); };
    const fit = () => { const w = Math.min(W, Math.round(box.clientWidth * Math.min(2, devicePixelRatio || 1))); if (w && canvas.width !== w) { canvas.width = w; canvas.height = Math.round(w * H / W); } place(); };
    // Drawn on every screen refresh, not on the video's own word (requestVideoFrameCallback): browsers with a graphics chip hold that back for a video nobody can see
    const next = () => { if (dead) return; if (video.currentTime > .05) ready = true; if (!video.paused) draw(); requestAnimationFrame(next); };
    const go = () => { video.muted = true; const p = video.play(); if (p) p.catch(() => icon()); };
    let was = null; const icon = () => { if (was === video.paused) return; was = video.paused; play.classList.toggle('big', was); play.setAttribute('aria-label', video.paused ? 'Play' : 'Pause'); play.innerHTML = video.paused ? '<svg viewBox="0 0 10 10" shape-rendering="crispEdges" fill="currentColor"><path d="M2 0h2v1h2v1h1v1h1v1h1v2H8v1H7v1H6v1H4v1H2z"/></svg>' : '<svg viewBox="0 0 10 10" fill="currentColor"><path d="M1 0h3v10H1zM6 0h3v10H6z"/></svg>'; };
    const toggle = () => { mine.paused = !video.paused; if (video.paused) go(); else video.pause(); };

    // drag from anywhere on the film; a tap that doesn't move still opens the large view
    let from = null, moved = false;
    box.addEventListener('pointerdown', (e) => { if (e.button || play.contains(e.target)) return; sweep = 0; from = { at: e.clientX, id: e.pointerId, line: line.contains(e.target), off: x * box.clientWidth - (e.clientX - box.getBoundingClientRect().left) }; moved = from.line; if (from.line) box.setPointerCapture(e.pointerId); });
    box.addEventListener('pointermove', (e) => {
      if (!from || e.pointerId !== from.id) return; if (!moved && Math.abs(e.clientX - from.at) < 6) return;
      if (!moved) { moved = true; box.setPointerCapture(e.pointerId); from.off = 0; }
      move((e.clientX - box.getBoundingClientRect().left + from.off) / box.clientWidth);
    });
    const end = () => { from = null; }; box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end); box.addEventListener('dragstart', (e) => e.preventDefault());
    box.addEventListener('click', (e) => { if (play.contains(e.target)) { e.stopPropagation(); toggle(); } else if (moved || line.contains(e.target)) e.stopPropagation(); else if (zoomed) { e.stopPropagation(); move((e.clientX - box.getBoundingClientRect().left) / box.clientWidth); } moved = false; });
    line.addEventListener('keydown', (e) => {
      const s = { ArrowLeft: -.04, ArrowDown: -.04, ArrowRight: .04, ArrowUp: .04, PageDown: -.2, PageUp: .2 }[e.key];
      if (s) move(x + s); else if (e.key === 'Home') move(0); else if (e.key === 'End') move(1); else if (e.key === ' ' || e.key === 'Enter') toggle(); else return;
      sweep = 0; e.preventDefault(); e.stopPropagation(); // the gallery uses the arrow keys too
    });

    const size = new ResizeObserver(fit); size.observe(box);
    let shown = true; const sight = new IntersectionObserver(([e]) => { shown = e.isIntersecting; wake(); }); sight.observe(box);
    // only the film someone can see plays
    const wake = () => { const behind = !zoomed && document.querySelector('.vh-zoom'); if (!shown || behind) video.pause(); else if (!mine.paused) { if (me.behind) { video.currentTime = mine.t; move(mine.x); } go(); } me.behind = !!behind; };
    const keep = () => { if (!me.behind && ready) mine.t = video.currentTime; };
    ['play', 'pause'].forEach((t) => video.addEventListener(t, icon)); video.addEventListener('timeupdate', keep); video.addEventListener('seeked', draw);
    if (mine.t) { const jump = () => { video.currentTime = mine.t; }; if (video.readyState) jump(); else video.addEventListener('loadedmetadata', jump, { once: true }); }
    video.removeAttribute('controls'); if (mine.paused) { video.removeAttribute('autoplay'); video.pause(); }
    const pic = new Image(); pic.onload = () => { still = pic; draw(); }; if (video.poster) pic.src = video.poster;
    const me = { src, wake, behind: false, end: () => { dead = true; size.disconnect(); sight.disconnect(); video.removeEventListener('timeupdate', keep); ['play', 'pause'].forEach((t) => video.removeEventListener(t, icon)); box.remove(); } };
    fit(); icon(); next();
    // the first time, the handle shows by itself that it moves
    if (!mine.seen && !calm) { mine.seen = true; sweep = 1; let t0 = 0; const swing = (t) => { if (!sweep || dead) return; t0 = t0 || t; const s = (t - t0 - 900) / 2600; if (s >= 1) { sweep = 0; return move(.5); } if (s > 0) move(.5 + Math.sin(s * Math.PI * 2) * .24 * Math.sin(s * Math.PI)); requestAnimationFrame(swing); }; requestAnimationFrame(swing); }
    return me;
  }

  const look = () => {
    players.forEach((p, v) => { if (!v.isConnected || v.getAttribute('src') !== p.src) { p.end(); players.delete(v); } });
    document.querySelectorAll('video[src*="media/promo-"]').forEach((v) => { if (!players.has(v) && FILM.test(v.getAttribute('src'))) players.set(v, player(v)); });
    players.forEach((p) => p.wake());
  };
  let due = 0; const soon = () => { if (!due) due = requestAnimationFrame(() => { due = 0; if (players.size || document.querySelector('video[src*="media/promo-"]')) look(); }); };
  new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  look();
})();
