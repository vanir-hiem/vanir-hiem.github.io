/* Nero, the site's cat. Draws himself on a small pixel canvas and roams whatever panels the page has.
   Stands alone: any page of the site only needs <script src="nero.js"></script> after vh.js.
   Try window.nero.nap(), .chase(), .climb(), .hang(), .hide(), .glass(), .type(), .say('...') in the console.
   With the pixel head on the home page: .sneeze(), .hairball(), .peek(), .stare(), .slide(), .biscuits(), .freeze(), .disguise(), .warpaint(), .claimed(), .mosaic(), .highking(), .cards(), .wonkru(), .muse(). */
(function () {
  'use strict';

  // ---------------------------------------------------------------- the drawing
  const GW = 72, GH = 72, OX = 36, OY = 46, HANG = 26, LOW = { hang: HANG, drape: 22 }; // drawing grid, and where his feet are on it (hanging, his paws are HANG higher)
  let oy = OY;
  const COL = { k: '#17101c', K: '#332a2c', d: '#4a3f3a', t: '#87776a', l: '#b7a48f', w: '#fffaf3', s: '#d2cbdb', S: '#9c93ab', p: '#f0a596', P: '#c9786c', n: '#b5563f', g: '#a8dc6a', G: '#5f9c3f', b: '#120c14', m: '#ff7088', M: '#8e2440', o: '#dba263', c: '#efe6cf',
    h: '#ff4fb0', y: '#ffff3b', z: '#8ff6ff', r: '#ff3b3b' };
  const DARK = { w: 's', s: 'S', S: 'd', l: 't', t: 'd', d: 'k', c: 's', p: 'P' };
  let grid = new Array(GW * GH).fill('');
  const at = (g, x, y) => (x < 0 || y < 0 || x >= GW || y >= GH) ? '' : g[y * GW + x];

  // each part is laid over the last with a soft darker edge, so legs read against the body
  const part = (fn, dim) => {
    const g = new Array(GW * GH).fill('');
    fn((x, y, c) => { x = Math.round(x + OX); y = Math.round(y + oy); if (x >= 0 && y >= 0 && x < GW && y < GH && c && c !== '.') g[y * GW + x] = dim ? (DARK[c] || c) : c; });
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x;
      if (!g[i] && grid[i] && (at(g, x - 1, y) || at(g, x + 1, y) || at(g, x, y - 1) || at(g, x, y + 1))) grid[i] = DARK[grid[i]] || grid[i]; }
    for (let i = 0; i < g.length; i++) if (g[i]) grid[i] = g[i];
  };
  const edge = () => { const o = grid.slice(); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (!o[y * GW + x] && (at(o, x - 1, y) || at(o, x + 1, y) || at(o, x, y - 1) || at(o, x, y + 1))) grid[y * GW + x] = 'k'; };

  // his coat: tabby saddle, a white band behind the shoulder, a second patch, white front and belly
  const coat = (t, n, far) => {
    if (n > 0.8) return 's';
    if (t < 0.6) return n < 0.42 - t * 0.25 ? (n < -0.72 || ((t * 8.5 + n * 0.7 + 9) % 1) < 0.34 ? 'd' : 't') : 'w';
    if (t < 0.7) return 'w';
    if (t < 0.88) return n < 0.2 ? (n < -0.6 || ((t * 13) % 1) < 0.3 ? 'd' : 't') : 'w';
    return 'w';
  };
  const body = (pts, paint) => part((put) => {
    const best = new Map(); let len = 0; const L = [0];
    for (let i = 1; i < pts.length; i++) { len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(len); }
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, N = Math.ceil(d * 2);
      for (let k = 0; k <= N; k++) { const f = k / N, cx = a[0] + dx * f, cy = a[1] + dy * f, r = a[2] + (b[2] - a[2]) * f, t = (L[i - 1] + d * f) / len;
        for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { const q = Math.hypot(x - cx, y - cy) / r; if (q > 1) continue;
          const key = x + ',' + y, o = best.get(key); if (o && o[0] <= q) continue; best.set(key, [q, t, ((x - cx) * -dy + (y - cy) * dx) / d / r, x, y]); } } }
    best.forEach((v) => put(v[3], v[4], (paint || coat)(v[1], v[2])));
  });
  const line = (pts, r, col) => (put) => { let s = 0; const all = [];
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, N = Math.ceil(d * 2);
      for (let k = 0; k <= N; k++) all.push([a[0] + (b[0] - a[0]) * k / N, a[1] + (b[1] - a[1]) * k / N, s + d * k / N]); s += d; }
    all.forEach(([x, y, q]) => { const c = col(q, s); for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (Math.abs(xx) + Math.abs(yy) <= r + (r > 1 ? 1 : 0)) put(x + xx, y + yy, c); }); };
  const curve = (p, n) => { const o = []; for (let i = 0; i <= (n || 10); i++) { const t = i / (n || 10), u = 1 - t; // cubic
    o.push([u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0], u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1]]); } return o; };
  const tail = (p) => part(line(curve(p, 14), 1, (q, s) => s - q < 4.5 ? 'K' : (Math.floor((s - q) / 2.4) % 2 ? 'd' : 'l')));
  const foreleg = (a, b, dim, k) => part((put) => { line(k ? [a, k, b] : [a, b], 1, (q, s) => q > s * 0.42 && q < s * 0.66 ? 't' : 'w')(put); [0, 1, 2].forEach((i) => put(b[0] + i, b[1], i === 2 ? 's' : 'w')); }, dim);
  const hindleg = (a, k, b, dim) => part((put) => { line([a, k, b], 1, (q, s) => q < s * 0.4 ? 't' : 'w')(put); [0, 1, 2].forEach((i) => put(b[0] + i, b[1], i === 2 ? 's' : 'w')); }, dim);
  const blob = (cx, cy, rx, ry, f) => part((put) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const u = (x - cx) / rx, v = (y - cy) / ry; if (u * u + v * v <= 1) put(x, y, f(u, v, x, y)); } });

  // his face, always turned a little towards you
  const FACE = [
    '..k...........k..',
    '.ktk.........ktk.',
    '.ktpk.......kptk.',
    '.ktppkkkkkkkpptk.',
    '.kttptdtdtdtpttk.',
    '.ktttdtdwdtdtttk.',
    '.ktdttdtwtdttdtk.',
    'ktttttttwtttttttk',
    'kdtttttwwwtttttdk',
    'ktdttttwwwttttdtk',
    'kttdwwwwwwwwwdttk',
    '.kwwwwwnnnwwwwwk.',
    '.kswwwwwnowwwwsk.',
    '..kswwwwwwwwwsk..',
    '...kksswwwsskk...'];
  const FLAT = ['.................', '.................', 'kk.............kk', 'ktkkkkkkkkkkkkktk', '.kpttdtdtdtdttpk.'];
  const head = (cx, cy, o) => { o = o || {};
    part((put) => {
      const x0 = Math.round(cx) - 8, y0 = Math.round(cy) - 8, F = FACE.map((r) => r.split(''));
      if (o.ears === 'flat') FLAT.forEach((r, i) => { F[i] = r.split(''); });
      const set = (x, y, s) => s.split('').forEach((c, i) => { if (c !== ' ') F[y][x + i] = c; });
      const e = o.eyes || 'open', dx = o.look || 0;
      [3, 10].forEach((x, i) => {
        if (e === 'shut') { set(x, 8, i ? 'tttd' : 'dttt'); set(x, 9, i ? 'kkk ' : ' kkk'); }
        else if (e === 'happy') { set(x, 8, ' kk '); set(x, 9, 'k  k'); }
        else if (e === 'half') { set(x, 7, 'dddd'); set(x, 8, 'kkkk'); set(x, 9, 'gggg'); const p = 1 + (dx > 0 ? 1 : dx < 0 ? 0 : i ? 0 : 1); set(x + p, 9, 'bb'.slice(0, 1)); set(x + (i ? 0 : 3), 9, 'g'); }
        else if (e === 'wide') { set(x, 7, 'kggk'); set(x, 8, 'gbbg'); set(x, 9, 'gbbg'); set(x + 1, 8, 'w'); }
        else { set(x, 7, 'kkkk'); set(x, 8, 'gggg'); set(x, 9, 'GggG'); const p = dx > 0 ? 2 : dx < 0 ? 0 : 1; set(x + p, 8, 'bb'); set(x + p, 9, 'bb'); if (!dx) { set(x + (i ? 1 : 2), 8, 'b'); } }
      });
      if (o.mouth === 'meow') { set(6, 12, 'kkkkk'); set(6, 13, 'kMmMk'); set(6, 14, 'kmmmk'); F.push('.......kkk.......'.split('')); }
      else if (o.mouth === 'smirk') { set(8, 13, 'kkk'); set(11, 12, 'k'); }
      else if (o.mouth === 'lick') { set(8, 13, 'mm'); set(8, 14, 'mm'); }
      else { set(8, 13, 'k'); set(6, 13, 'S'); set(10, 13, 'S'); }
      if (o.back) for (let y = 4; y < 14; y++) for (let x = 1; x < 16; x++) if (F[y][x] !== '.' && F[y][x] !== 'k') F[y][x] = y > 11 ? 'w' : ((x + (y >> 2)) % 4 === 0 ? 'd' : 't');
      if (o.back) { F[8][0] = F[9][0] = 'k'; [6, 7, 8, 9, 10].forEach((x) => { F[7][x] = 't'; }); }
      F.forEach((r, y) => r.forEach((c, x) => put(x0 + x, y0 + y, c)));
    });
  };
  const collar = (x, y, w) => part((put) => { for (let i = 0; i < w; i++) put(x + i, y + (i > w * 0.3 && i < w * 0.8 ? 1 : 0), 'c'); put(x + Math.floor(w * 0.6), y + 2, 'y'); });
  const S = Math.sin, TAU = Math.PI * 2;

  // every pose is drawn facing right with the feet (or the wall, or the ledge) at 0,0
  const POSE = {
    walk(p, o) { const f = (k) => { const a = (p + k) % 1; return a < 0.5 ? [4 - a * 16, 0] : [-4 + (a - 0.5) * 16, -3 * S((a - 0.5) * TAU)]; }, b = Math.abs(S(p * TAU)) * 0.9;
      const F1 = f(0), F2 = f(0.5), H1 = f(0.25), H2 = f(0.75);
      foreleg([7, -10], [7 + F2[0], F2[1] - 1], 1); hindleg([-8, -10], [-10 + H2[0] * 0.4, -5], [-9 + H2[0], H2[1] - 1], 1);
      tail([[-13, -14 - b], [-20, -15], [-15 + S(p * TAU) * 2, -24], [-21 + S(p * TAU) * 2, -28]]);
      body([[-9, -12 - b, 5.4], [0, -12 - b, 5], [8, -13 - b, 4.8], [11, -16 - b, 4]]);
      hindleg([-9, -9], [-11 + H1[0] * 0.4, -5], [-9 + H1[0], H1[1] - 1]); foreleg([8, -9], [8 + F1[0], F1[1] - 1]);
      head(14, -21 - b + (o.low || 0), o); },
    run(p, o) { const g = S(p * TAU), up = Math.max(0, g) * 3; // stretch and gather
      foreleg([8, -10 - up], [11 + g * 7, -2 - up], 1); hindleg([-9, -10 - up], [-12 - g * 2, -6 - up], [-11 - g * 7, -2 - up], 1);
      tail([[-13, -13 - up], [-18, -14 - up], [-22, -18 - up - g * 2], [-27, -16 - up - g * 3]]);
      body([[-9 - g * 2, -11 - up, 5.2], [0, -12 - up - (g < 0 ? 2 : 0), 4.8], [9 + g, -12 - up, 4.6], [12 + g, -14 - up, 4]]);
      hindleg([-9 - g, -9 - up], [-9 - g * 3, -5 - up], [-7 - g * 8, -1 - up * 0.6]); foreleg([9, -9 - up], [8 + g * 8, -1 - up * 0.6]);
      head(16 + g, -18 - up, o); },
    jump(p, o) { const v = o.rise ? 1 : -1; // rise: nose up, legs trailing; fall: nose down, reaching
      const a = v > 0 ? [[-9, -9], [0, -13], [7, -18]] : [[-9, -19], [0, -16], [8, -12]];
      tail(v > 0 ? [[a[0][0] - 3, a[0][1]], [-18, -6], [-21, -2], [-25, -3]] : [[a[0][0] - 3, a[0][1] - 2], [-17, -26], [-16, -32], [-21, -35]]);
      foreleg([a[2][0], a[2][1] + 3], v > 0 ? [16, -19] : [14, -2], 1); hindleg([a[0][0], a[0][1] + 2], [a[0][0] - 3, a[0][1] + 5], v > 0 ? [-17, 0] : [-14, -9], 1);
      body([[...a[0], 5.2], [...a[1], 5], [...a[2], 4.7], [a[2][0] + 3, a[2][1] - 3, 4]]);
      hindleg([a[0][0] + 1, a[0][1] + 3], [a[0][0] - 1, a[0][1] + 6], v > 0 ? [-13, 1] : [-10, -8]); foreleg([a[2][0], a[2][1] + 4], v > 0 ? [14, -15] : [10, 0]);
      head(a[2][0] + 6, a[2][1] - (v > 0 ? 8 : 5), o); },
    crouch(p, o) { const w = S(p * TAU * 2) * 1.2; // the wiggle before a pounce
      tail([[-13 + w, -8], [-19, -9], [-20, -14], [-25, -13 + w * 2]]); foreleg([8, -5], [13, -1], 1);
      body([[-8 + w, -8, 5.6], [0, -6, 4.8], [8, -5.5, 4.4]]); blob(-8 + w, -5, 5.5, 5, (u, v) => v > 0.4 ? 'w' : 't'); foreleg([7, -4], [11, -1]);
      hindleg([-7 + w, -4], [-9 + w, -2], [-6, -1]); head(13, -11, Object.assign({ eyes: 'wide' }, o)); },
    sit(p, o) { const sw = S(p * TAU), br = S(p * TAU) * 0.3;
      if (o.tail === 'up') tail([[-9, -4], [-17, -2], [-19 + sw * 3, -10], [-16 + sw * 5, -16]]);
      foreleg([8, -11], [8, -1], 1);
      body([[-5, -6, 6.6 + br], [-3, -11, 6.4], [2, -16, 5.2], [4, -18, 4.6]]);
      blob(-4, -5, 6.6, 5.4, (u, v, x) => v > 0.35 && u > -0.4 ? 'w' : ((x + 20) % 4 === 0 ? 'd' : 't'));
      part((put) => { for (let x = -1; x < 5; x++) { put(x, -1, x > 3 ? 's' : 'w'); if (x < 4) put(x, -2, 'w'); } });
      if (o.paw) foreleg([5, -13], o.paw, 0, o.knee); else foreleg([5, -12], [5, -1]);
      collar(1, -18, 9);
      if (o.tail !== 'up') tail([[-9, -3], [-13, 1], [-4, 1], [o.tail === 'flick' ? 9 + sw : 10, o.tail === 'flick' ? -2 - Math.abs(sw) * 4 : -1]]);
      head(6 + (o.hx || 0), -24 + (o.hy || 0), o);
      if (o.lick) foreleg([6, -13], [9, -14 - (sw > 0 ? 2 : 0)], 0, [10, -9]); },
    snub(p, o) { const sw = S(p * TAU); // his back, and his opinion
      blob(0, -9, 9, 9.6, (u, v, x, y) => Math.abs(u) > 0.86 && v > 0 ? 'w' : v < -0.62 ? 'w' : (Math.abs(u) < 0.14 || (y + 40) % 4 === 0 ? 'd' : 't'));
      tail([[1, -2], [8, 3], [15, 0], [15 + sw * 5, -9 - Math.abs(sw) * 3]]); head(0, -22, { back: 1, ears: o.ears }); },
    loaf(p, o) { const b = S(p * TAU) * 0.35;
      body([[-8, -5.5, 5.4 + b], [0, -6, 5.8 + b], [7, -6, 5]]); part((put) => { for (let x = 7; x < 13; x++) put(x, -1, x > 11 ? 's' : 'w'); });
      tail([[-13, -4], [-15, 1], [-6, 0], [2, -1]]); head(10, -12, o); },
    drape(p, o) { const b = S(p * TAU) * 0.35, L = o.drop || 30, w = S(p * TAU) * (o.swing === undefined ? 3 : o.swing); // lying down, tail hanging off the front
      body([[-8, -5.5, 5.4 + b], [0, -6, 5.8 + b], [7, -6, 5]]); part((put) => { for (let x = 7; x < 13; x++) put(x, -1, x > 11 ? 's' : 'w'); });
      tail([[-11, -5], [-18, 3], [-10 - w * 0.6, L * 0.6], [-12 + w, L]]); head(10, -12, o); },
    knead(p, o) { const a = S(p * TAU), f = (k) => [12, -1 - Math.max(0, k) * 4]; // making biscuits
      tail([[-13, -9], [-19, -10], [-20, -15], [-25, -14 + a * 2]]); foreleg([8, -7], f(-a), 1);
      body([[-8, -9 - Math.abs(a) * 0.6, 5.6], [0, -8, 4.8], [8, -8 - a * 0.5, 4.4]]); blob(-8, -5, 5.5, 5, (u, v) => v > 0.4 ? 'w' : 't'); foreleg([7, -6], f(a)); hindleg([-7, -4], [-9, -2], [-6, -1]);
      head(13, -14 - a * 0.6, Object.assign({ eyes: 'happy' }, o)); },
    curl(p, o) { const b = S(p * TAU) * 0.6;
      body([[-7, -5.5, 5.4 + b], [0, -6.5 - b * 0.4, 6 + b], [7, -5.5, 5.2]]);
      head(7, -7, { eyes: o.eyes || 'shut', mouth: o.mouth, ears: o.ears }); tail([[-12, -4], [-14, 2], [-2, 0], [5, -1]]); },
    stretch(p, o) { const e = Math.sin(Math.min(1, p) * Math.PI);
      tail([[-11, -15], [-16, -18], [-13, -26], [-18, -29]]); hindleg([-8, -10], [-10, -5], [-9, -1], 1); foreleg([8, -5], [15 + e * 3, -1], 1);
      body([[-8, -13, 5.4], [0, -13 + e * 4, 4.8], [8, -13 + e * 7, 4.4]]); hindleg([-9, -10], [-12, -5], [-10, -1]); foreleg([7, -5], [13 + e * 3, -1]);
      head(13 + e, -16 + e * 6, { eyes: 'shut', mouth: e > 0.5 ? 'meow' : '' }); },
    climb(p, o) { const a = S(p * TAU) * 3; // wall on his right at x = 0, hind feet at y = 0
      tail([[-10, -3], [-16, 2], [-10 + a * 0.6, 7], [-14 + a, 13]]);
      foreleg([-4, -18], [-2, -25 + a], 1); hindleg([-6, -5], [-3, -7], [-2, -1 + a], 1);
      body([[-8, -5, 5.4], [-7, -12, 5], [-6, -18, 4.7], [-6, -21, 4.2]]);
      hindleg([-7, -5], [-3, -4], [-2, -1 - a]); foreleg([-5, -17], [-2, -21 - a]); head(-7, -27, o); },
    hang(p, o) { const w = S(p * TAU) * 2.4, x = (y) => w * y / 34; // the ledge is at y = 0
      part(line([[-2 + x(33), 26], [-3 + x(33), 33]], 1, (q, s) => q > s * 0.4 ? 'w' : 't')); part(line([[2 + x(33), 26], [4 + x(33) * 1.3, 33]], 1, (q, s) => q > s * 0.4 ? 'w' : 't'));
      tail([[-3 + x(28), 27], [-10, 30], [-9 - w, 36], [-14 - w * 2, 36]]);
      body([[x(26), 24, 5], [x(20), 18, 4.7], [x(14), 13, 4]], (t, n) => !o.back && Math.abs(n) < 0.55 ? 'w' : ((t * 7) % 1 < 0.35 ? 'd' : 't'));
      [-6, 6].forEach((q) => part((put) => { line([[q * 0.7 + x(14), 13], [q * 1.25, 5], [q * 1.25, 0]], 1, (a, s) => a > s * 0.35 && a < s * 0.55 ? 't' : 'w')(put); [-1, 0, 1].forEach((i) => { put(q * 1.25 + i, -1, 'w'); }); }));
      head(x(9), 10, o); }
  };
  // little things in the air around him
  const MARK = { heart: ['.h.h.', 'hhhhh', 'hhhhh', '.hhh.', '..h..'], bang: ['yy', 'yy', 'yy', '..', 'yy'], z: ['zzzz', '..z.', '.z..', 'zzzz'], zs: ['zzz', '.z.', 'zzz'], crown: ['y..y..y', 'yh.y.zy', 'yyyyyyy', 'ooooooo'] };
  const stamp = (n, x, y) => MARK[n].forEach((r, j) => r.split('').forEach((c, i) => { const X = Math.round(x + i + OX), Y = Math.round(y + j + oy); if (c !== '.' && X >= 0 && Y >= 0 && X < GW && Y < GH) grid[Y * GW + X] = c; }));

  const draw = (ctx, name, p, o, flip, marks) => {
    grid = new Array(GW * GH).fill(''); oy = OY - (LOW[name] || 0); (POSE[name] || POSE.sit)(p, o || {}); edge();
    ctx.clearRect(0, 0, GW, GH);
    if (flip) for (let y = 0; y < GH; y++) { const r = grid.slice(y * GW, y * GW + GW); for (let x = 0; x < GW; x++) { const m = OX * 2 - x; grid[y * GW + x] = m >= 0 && m < GW ? r[m] : ''; } }
    (marks || []).forEach((m) => stamp(m[0], m[1], m[2]));
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const c = grid[y * GW + x]; if (c) { ctx.fillStyle = COL[c]; ctx.fillRect(x, y, 1, 1); } }
  };
  window.nero = { draw, POSE, GW, GH };

  // ---------------------------------------------------------------- the page he lives on
  const HOME = document.querySelector('#vh-root'); if (!HOME) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width: 700px)').matches, PX = phone ? 2 : 3;
  const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)];
  const rnd = (a, b) => a + Math.random() * (b - a), any = (l) => l[Math.floor(Math.random() * l.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  let stage = null; // the page's outermost box: his coordinates are measured from its top left corner
  const css = document.createElement('style');
  css.textContent = '.nero-layer{position:absolute!important;pointer-events:none;image-rendering:-moz-crisp-edges;image-rendering:pixelated}'
    + '.nero-cat{filter:drop-shadow(0 0 2px #ffffff66)}'
    + '.nero-bed{filter:drop-shadow(0 0 8px #3d5bffaa)}'
    + '.nero-says{position:absolute;z-index:392;pointer-events:none;background:#000;color:#fff;font:' + (phone ? 18 : 22) + 'px/1 VT323,monospace;padding:6px 9px 7px;white-space:nowrap;box-shadow:0 -3px 0 #fff,0 3px 0 #fff,3px 0 0 #fff,-3px 0 0 #fff}'
    + '.nero-says::after{content:"";position:absolute;left:var(--tip,50%);bottom:-9px;width:6px;height:6px;background:#fff}'
    + '.nero-says.side::after{display:none}'
    + (phone ? '#tv{margin-left:6px!important}' : '');
  document.head.appendChild(css);
  const canvas = (w, h, cls, z) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.className = 'nero-layer ' + (cls || ''); c.setAttribute('aria-hidden', 'true'); c.style.width = w * PX + 'px'; c.style.height = h * PX + 'px'; c.style.zIndex = z; return c; };
  const cv = canvas(GW, GH, 'nero-cat', 390), g = cv.getContext('2d');
  const bedBack = canvas(52, 30, 'nero-bed', 389), bedFront = canvas(52, 30, '', 391), cup = canvas(40, 40, '', 390);
  const says = document.createElement('div'); says.className = 'nero-says'; says.setAttribute('aria-hidden', 'true'); says.style.display = 'none';

  const rect = (el) => { const r = el.getBoundingClientRect(), o = stage.getBoundingClientRect(); return { l: r.left - o.left, t: r.top - o.top, r: r.right - o.left, b: r.bottom - o.top, w: r.width, h: r.height }; };
  const view = () => { const o = stage.getBoundingClientRect(); return { t: -o.top, b: innerHeight - o.top, w: stage.clientWidth, h: stage.clientHeight }; };
  const zoomOf = (el) => { let z = 1; for (let e = el; e && e !== stage; e = e.parentElement) z *= parseFloat(getComputedStyle(e).zoom) || 1; return z; };

  // The panels are wobbly blobs that keep moving. Their outline is a stepped path, so his paws can be put exactly on it.
  const shapes = new WeakMap();
  const outline = (el) => { const svg = el.querySelector(':scope > svg.vh-frame'), p = svg && svg.querySelector('path'); if (!p) return null; const d = p.getAttribute('d');
    let s = shapes.get(el); if (!s || s.d !== d) { s = { d, pts: d.split('Z')[0].slice(1).split('L').map((q) => q.trim().split(/[ ,]+/).map(Number)) }; shapes.set(el, s); }
    const r = svg.getBoundingClientRect(), o = stage.getBoundingClientRect(), k = r.width / (parseFloat(svg.getAttribute('width')) || r.width);
    return { pts: s.pts, X: (x) => r.left - o.left + (x + 70) * k, Y: (y) => r.top - o.top + (y + 70) * k, ux: (x) => (x - r.left + o.left) / k - 70, uy: (y) => (y - r.top + o.top) / k - 70 }; };
  const cut = (o, v, axis, far) => { let best = null; const n = o.pts.length; // where the outline crosses a line: axis 0 = at this x, axis 1 = at this y
    for (let i = 0; i < n; i++) { const a = o.pts[i], b = o.pts[(i + 1) % n]; if (a[1 - axis] !== b[1 - axis]) continue; if (v < Math.min(a[axis], b[axis]) || v > Math.max(a[axis], b[axis])) continue; const q = a[1 - axis]; if (best === null || (far ? q > best : q < best)) best = q; } return best; };

  const inks = {}; // where the ink of a letter starts, from its font
  const ink = (el, text) => { const cs = getComputedStyle(el), f = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily, key = f + '|' + text; if (inks[key]) return inks[key];
    const x = document.createElement('canvas').getContext('2d'); x.font = f; const m = x.measureText(text), v = { up: m.actualBoundingBoxAscent, a: m.fontBoundingBoxAscent, d: m.fontBoundingBoxDescent }; if (document.fonts.status === 'loaded') inks[key] = v; return v; };
  const inkTop = (el, text) => { const r = rect(el), z = zoomOf(el), k = ink(el, text || el.textContent.trim()); return r.t + (r.h - (k.a + k.d) * z) / 2 + (k.a - k.up) * z; };

  const shown = (el) => { if (!el.isConnected) return false; const r = el.getBoundingClientRect(); if (r.width < 24 || r.height < 10) return false; return !el.checkVisibility || el.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
  const made = new Map();
  const perch = (el, kind, f) => { let p = made.get(el + kind) || (made.get(el) || {})[kind]; if (p) return p; p = Object.assign({ el, kind, ok: () => shown(el) }, f); const m = made.get(el) || {}; m[kind] = p; made.set(el, m); return p; };
  const panel = (el) => perch(el, 'panel', {
    inside: el.id !== 'apps' && !!el.closest('#apps'),
    range: () => { const r = rect(el), i = Math.min(r.w * 0.14, 60); return [r.l + i, r.r - i]; },
    top: (x) => { const o = outline(el); if (!o) return rect(el).t; const y = [-12, 0, 12].map((q) => cut(o, o.ux(x + q), 0)).filter((v) => v !== null); return y.length ? o.Y(y.reduce((a, b) => a + b) / y.length) : rect(el).t; },
    bottom: (x) => { const o = outline(el), y = o && cut(o, o.ux(x), 0, 1); return y === null || !o ? rect(el).b : o.Y(y); },
    wall: (side, y) => { const o = outline(el), r = rect(el), x = o && cut(o, o.uy(clamp(y, r.t + 6, r.b - 6)), 1, side > 0); return x === null || !o ? (side > 0 ? r.r : r.l) : o.X(x); } });
  const text = (el) => perch(el, 'text', { range: () => { const r = rect(el); return [r.l + 8, r.r - 8]; }, top: () => inkTop(el) });
  const logo = (el) => perch(el, 'logo', { range: () => { const s = el.querySelectorAll('.vh-wl'); return [rect(s[0]).l + 10, rect(s[s.length - 1]).r - 10]; },
    top: (x) => { let y = null, last = null; for (const s of el.querySelectorAll('.vh-wl')) { const c = s.textContent; if (!c.trim() || c === '.') continue; const r = rect(s); last = s; if (x <= r.r) { y = inkTop(s, c); break; } } return y === null ? inkTop(last, last.textContent) : y; } });
  // the computer leans a few degrees: turn a spot on its drawing (64 by 70) into a spot on the page
  const pc = (el, kind, v, u0, u1) => { const P = () => { const r = rect(el), z = zoomOf(el), s = el.querySelector('svg'), w = parseFloat(s.getAttribute('width')) * z, h = parseFloat(s.getAttribute('height')) * z, m = new DOMMatrix(getComputedStyle(el).transform), a = Math.atan2(m.b, m.a);
      return { cx: (r.l + r.r) / 2, cy: (r.t + r.b) / 2, a, w, ly: v / 70 * h - el.offsetHeight * z / 2 }; };
    return perch(el, kind, { range: () => { const q = P(); return [u0, u1].map((u) => q.cx + (u / 64 - 0.5) * q.w * Math.cos(q.a) - q.ly * Math.sin(q.a)); },
      top: (x) => { const q = P(), lx = (x - q.cx + q.ly * Math.sin(q.a)) / Math.cos(q.a); return q.cy + lx * Math.sin(q.a) + q.ly * Math.cos(q.a); } }); };

  const bed = { el: bedBack, kind: 'bed', ok: () => bedBack.isConnected && !!$('#tv'), x: 0, y: 0, range: () => [bed.x, bed.x + 1], top: () => bed.y - 10 * PX };
  const placeBed = () => { const tv = $('#tv'); if (!tv) { bedBack.remove(); bedFront.remove(); return; }
    const keys = pc(tv, 'keys', 64, 8, 46), r = keys.range(), z = zoomOf(tv), s = tv.querySelector('svg'), w = parseFloat(s.getAttribute('width')) * z, m = rect(tv);
    if (phone) { bed.x = Math.min(stage.clientWidth - 26 * PX - 1, m.r + 6); bed.y = keys.top(r[1]) + 26; } else { bed.x = (m.l + m.r) / 2 - w / 2 - 26 * PX - 6; bed.y = keys.top(r[0]) + 30; }
    [bedBack, bedFront].forEach((c) => { if (!c.isConnected) stage.appendChild(c); const l = Math.round(bed.x - 26 * PX) + 'px', t = Math.round(bed.y - 28 * PX) + 'px'; if (c.style.left !== l) c.style.left = l; if (c.style.top !== t) c.style.top = t; }); };
  (() => { // the bed: a squashy blue ring, a cream blanket and his name on the front
    const f = (c, x, y, w, h, q) => { c.fillStyle = q; c.fillRect(x, y, w, h); }, B = bedBack.getContext('2d'), F = bedFront.getContext('2d');
    const oval = (c, cx, cy, rx, ry, q, from, to) => { for (let y = Math.max(from ?? -99, Math.ceil(cy - ry)); y <= Math.min(to ?? 99, cy + ry); y++) { const w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2))); f(c, cx - w, y, w * 2, 1, q); } };
    oval(B, 26, 14, 25, 10.5, '#17101c'); oval(B, 26, 14, 24, 9.5, '#3d5bff'); oval(B, 26, 12.5, 23, 8, '#7f9bff', 0, 9); oval(B, 26, 11.5, 20, 6.5, '#a9bbff', 0, 6); oval(B, 26, 14, 19, 6.2, '#1d2b8a'); oval(B, 26, 15.5, 18, 5.5, '#fff1d6'); oval(B, 26, 17.5, 16, 3.6, '#e6cfa8');
    for (let y = 14; y <= 28; y++) { const e = y < 18 ? 0 : y < 22 ? 1 : y < 25 ? 2 : y < 27 ? 3 : 5; // front wall, dipped in the middle so he shows
      for (let x = 1 + e; x < 51 - e; x++) { const top = 14 + Math.round(4.6 * Math.sqrt(Math.max(0, 1 - ((x - 25.5) / 25) ** 2))); if (y < top) continue; const rim = x === 1 + e || x === 50 - e || y === 28 || y === top; f(F, x, y, 1, 1, rim ? '#17101c' : y === top + 1 ? '#a9bbff' : y === top + 2 ? '#7f9bff' : y > 25 ? '#2438b8' : '#3d5bff'); } }
    const L = { N: ['x..x', 'xx.x', 'x.xx', 'x..x', 'x..x'], E: ['xxxx', 'x...', 'xxx.', 'x...', 'xxxx'], R: ['xxx.', 'x..x', 'xxx.', 'x.x.', 'x..x'], O: ['.xx.', 'x..x', 'x..x', 'x..x', '.xx.'] };
    'NERO'.split('').forEach((c, i) => L[c].forEach((r, y) => r.split('').forEach((q, x) => { if (q === 'x') f(F, 16 + i * 5 + x, 22 + y, 1, 1, '#ffff3b'); })));
  })();

  // ---------------------------------------------------------------- his human: the pixel head at the top of the home page
  // The page draws the head and turns it to the cursor. This adds faces on top, words in the same green, and eyes that follow the cat when the cursor rests.
  const HEAD = '[aria-label="Poke my character"]', NS = 'http://www.w3.org/2000/svg';
  const human = (() => {
    const E = '#f0a46a', F = '#b86a3c', K = '#120a06', W = '#ffffff', B = '#3a1d0c', M = '#1a0505', T = '#ff3b6b', LIP = '#7a2f18';
    const flat = [[4, 10, 4, 3, E], [14, 10, 4, 3, E]], big = (l, r, y) => [[4, 9, 4, 1, B], [14, 9, 4, 1, B], [4, 10, 4, 3, W], [14, 10, 4, 3, W], [l, y, 2, 2, K], [r, y, 2, 2, K]], shut = [[4, 10, 3, 1, B], [15, 10, 3, 1, B]];
    const EYES = { up: big(5, 15, 10), cross: big(6, 14, 11), left: big(4, 14, 11), right: big(6, 16, 11), wide: big(5, 15, 11).map((q) => q[4] === K ? [q[0], 11, 2, 1, K] : q),
      shut: [...flat, ...shut, [4, 12, 3, 1, K], [15, 12, 3, 1, K]], half: [...flat, ...shut, [4, 11, 3, 1, F], [15, 11, 3, 1, F], [5, 12, 2, 1, K], [15, 12, 2, 1, K]],
      squeeze: [...flat, [4, 10, 2, 1, K], [6, 11, 1, 1, K], [4, 12, 2, 1, K], [16, 10, 2, 1, K], [15, 11, 1, 1, K], [16, 12, 2, 1, K]],
      wince: [[4, 10, 4, 3, E], [4, 10, 2, 1, K], [6, 11, 1, 1, K], [4, 12, 2, 1, K]] };
    const lips = [8, 17, 6, 1, E], MOUTH = { o: [lips, [10, 16, 2, 3, M]], ah: [lips, [9, 16, 4, 4, M], [10, 19, 2, 1, T]], grit: [[7, 16, 8, 3, M], [8, 17, 1, 1, W], [10, 17, 1, 1, W], [12, 17, 1, 1, W], [9, 17, 1, 1, '#d2cbdb'], [11, 17, 1, 1, '#d2cbdb'], [13, 17, 1, 1, '#d2cbdb']],
      frown: [[7, 18, 1, 1, LIP], [14, 18, 1, 1, LIP]], smile: [[7, 16, 1, 1, LIP], [14, 16, 1, 1, LIP]], wavy: [lips, [8, 17, 2, 1, LIP], [10, 18, 2, 1, LIP], [12, 17, 2, 1, LIP]] };
    const h = { svg: null, busy: false, sick: 0, gaze: null }; let btn = null, over = null, turns = [], words = null, theirs = null, hushAt = 0, later = null, eased = 0, mouth = null, nextMuse = 0;

    h.find = () => { if (btn && btn.isConnected) return true; btn = $(HEAD); if (!btn) return false;
      h.svg = btn.querySelector('svg'); h.head = h.svg.querySelector(':scope > g > g'); const face = h.head && h.head.querySelector(':scope > g'), eyes = face && face.querySelector(':scope > g'); if (!eyes) { btn = null; return false; }
      over = document.createElementNS(NS, 'g'); face.appendChild(over); turns = [h.head, face, eyes].map((el) => ({ el, was: '', mine: null })); mouth = face.querySelector('.vh-mouth');
      const sec = btn.closest('section'); theirs = sec.querySelector(':scope > p'); words = theirs.cloneNode(false); words.setAttribute('aria-hidden', 'true'); words.style.display = 'none'; words.style.marginLeft = phone ? '8px' : '14px'; sec.appendChild(words);
      new MutationObserver(() => { if (sec.classList.contains('vh-sick')) h.onSick(); }).observe(sec, { attributes: true, attributeFilter: ['class'] }); return true; };
    h.box = () => rect(h.head);
    h.at = (col, row) => { const b = h.box(), u = b.w / 22; return { x: b.l + col * u, y: b.t + row * u, u }; }; // the head is 22 by 23 of its own pixels
    h.seen = () => { if (!h.find()) return false; const r = h.svg.getBoundingClientRect(); return r.top > -30 && r.bottom < innerHeight + 20 && !$('[role="dialog"]'); };
    h.free = () => performance.now() > h.sick && !h.busy && h.seen();

    h.face = (e, m, extra) => { if (!h.find()) return; over.textContent = ''; [...(EYES[e] || []), ...(MOUTH[m] || []), ...(extra || [])].forEach(([x, y, w, t, f]) => { const q = document.createElementNS(NS, 'rect'); q.setAttribute('x', x); q.setAttribute('y', y); q.setAttribute('width', w); q.setAttribute('height', t); q.setAttribute('fill', f); over.appendChild(q); }); };
    h.says = (t, s) => { if (still || !h.find()) return; later = null; words.textContent = t; words.style.display = ''; theirs.style.visibility = 'hidden'; hushAt = performance.now() + (s || 1.5 + t.length * 0.07) * 1000; };
    h.hush = (all) => { // mid-skit his usual line stays away between two others, unless he is poked
      later = null; hushAt = 0; if (words) { words.style.display = 'none'; theirs.style.visibility = h.busy && !all ? 'hidden' : ''; } };
    h.jolt = (x, y, ms) => { if (h.find()) h.svg.animate([{ translate: '0 0' }, { translate: x + 'px ' + y + 'px', offset: 0.25 }, { translate: -x * 0.4 + 'px ' + -y * 0.3 + 'px', offset: 0.6 }, { translate: '0 0' }], { duration: ms || 320, easing: 'ease-out' }); };
    h.spray = (on) => { if (!mouth) return; if (on) mouth.style.setProperty('opacity', '1', 'important'); else mouth.style.removeProperty('opacity'); }; // the page pours rainbow out of his mouth whenever it is open
    h.rest = () => { h.busy = false; nextMuse = Math.max(nextMuse, performance.now() + 9000); if (theirs && !hushAt) h.hush(); h.gaze = null; h.face(); h.spray(false); };

    // the page only turns him when the cursor crosses a line, so what it last asked for is kept and put back afterwards
    const steer = (v) => turns.forEach((q, i) => { const now = q.el.getAttribute('transform') || ''; if (now !== q.mine) q.was = now; if (now !== v[i]) q.el.setAttribute('transform', v[i]); q.mine = v[i]; });
    const letGo = () => turns.forEach((q) => { if (q.mine === null) return; if (q.el.getAttribute('transform') === q.mine) q.el.setAttribute('transform', q.was || 'translate(0 0)'); q.mine = null; });
    h.tick = (ts) => { if (still || !h.find()) return; if (hushAt && ts > hushAt) h.hush(); if (later && ts > later.t) { const l = later; later = null; if (h.free()) h.says(l.text); } h.idle(ts);
      if (ts - eased < 90) return; eased = ts; if (!h.busy && (ts - mouse.moved < 2500 || ts < h.sick)) return letGo();
      const b = h.box(), g = h.gaze || { x: cat.x, y: cat.y + cat.sink - 14 * PX }, dx = g.x - (b.l + b.r) / 2, dy = g.y - (b.t + b.h * 0.55), one = (v) => clamp(Math.round(v), -1, 1), hx = one(dx / 420), fx = one(dx / 200), ex = Math.abs(dx) > 50 ? Math.sign(dx) : 0;
      steer(['translate(' + hx + ', 0)', 'translate(' + fx + ', ' + one(dy / 170) + ')', 'translate(' + (ex === fx ? 0 : ex) + ', 0)']); };

    // he answers back
    const BACK = { 'did you bring snacks?': 'do NOT feed him.', 'nice website. it\'s mine.': 'it\'s MY website.', 'my human made this. i supervised.': 'he slept on the keyboard.', 'feed me or leave.': 'i fed you an hour ago.', 'i\'m not fat. i\'m high resolution.': 'the vet disagrees.',
      'i do my own stunts.': 'i pay the vet bills.', 'it\'s nero. like the emperor.': 'he ruins things too.', 'i live here. you\'re visiting.': 'be nice to guests.', 'no autographs.': 'nobody asked.', 'you again.': 'NERO. manners.', 'i\'ve seen better websites. i was in them.': 'wow. ok.', 'you scroll like a dog person.': 'ignore him.' };
    const KIND = { glass: ['i JUST bought that.', 'that was my last cup.', 'NERO.'], keys: ['get OFF the keyboard.', 'did he just email my boss?'], pet: ['he never lets ME do that.', 'why does he like YOU?'], enough: ['i warned you.', 'every time.'], nap: ['finally. peace.', 'he naps 19 hours a day.'],
      hang: ['do not help him.', 'he does this for attention.'], miss: ['smooth.', 'saw that.'], got: ['good boy.', 'he\'ll be smug all day.'], head: ['i am a chair now.', 'get off.', 'he is so heavy.'], fall: ['ha.', 'karma.'], climb: ['that\'s not a scratching post.'], wake: ['he was snoring.'], snub: ['what did you DO?'] };
    h.answer = (k, line) => { if (!h.free()) return; const own = BACK[line], L = KIND[k]; if (own ? Math.random() < 0.8 : L && Math.random() < 0.55) later = { text: own || any(L), t: performance.now() + 1500 }; };
    // what he has been watching and reading: Westworld, American Dad, The 100, Percy Jackson, The Magicians
    const FAN = ['have you ever questioned the nature of your website?', 'these violent delights have cat hair on them.', 'the maze isn\'t meant for you. the links are.', 'nero is off his loop again.', 'some choose to see the ugliness in this website.', 'bring yourself back online, nero.',
      'good morning, USA. good morning, nero.', 'there\'s an alien in my attic. he says hi.', 'i need a wig and a chardonnay.', 'this is just one of my personas.', 'somewhere out there: one golden turd.', 'roger would charge you for this.',
      'radio check. day 2,199. bellamy?', 'clarke had a list. i have 40 tabs.', 'bellamy. clarke. lever. together.', 'may we meet again. (bookmark me.)', 'nero is commander now. bad idea.', 'we do NOT discuss how bellamy ended.',
      'blue food only. house rule.', 'which cabin are you? be honest.', 'nero is my hellhound. travel size.', 'look, i didn\'t want to be a half-blood.', 'the minotaur took my parking spot.', 'books, then movies, then the show. repeat.', 'omon gon oson. snacks included.', 'blodreina never had to scoop a litter box.',
      'peaches and plums. that\'s all i\'ll say.', 'fillory is real and i can prove it.', 'eliot would have poured you a drink by now.', 'quentin would over-explain this website.', 'magic comes from pain. so does css.', 'brakebills rejected nero. attitude.'];
    let pile = []; h.muse = () => { if (!h.free()) return; if (!pile.length) pile = FAN.slice().sort(() => Math.random() - 0.5); h.says(pile.pop(), 4.5); nextMuse = performance.now() + rnd(24000, 38000); }; // never the same one twice until all have been said
    h.idle = (ts) => { if (!nextMuse) nextMuse = ts + 14000; if (ts > nextMuse && !hushAt && !later && h.free()) h.muse(); };
    h.onSick = () => {}; return h; })();

  let seen = [], seenAt = 0;
  const perches = () => { const now = performance.now(); if (now - seenAt < 350) return seen.filter((p) => p.ok()); seenAt = now; const L = [];
    $$('.vh-framed').forEach((el) => { if (el.matches('.vh-btn, .vh-back, .vh-tile, [role="dialog"], [role="dialog"] *') || el.offsetWidth < 90 || !el.querySelector(':scope > svg.vh-frame')) return; L.push(panel(el)); });
    $$('.vh-ln, h1.vh-glow').forEach((el) => { if (!el.classList.contains('vh-framed')) L.push(text(el)); });
    $$('.vh-wm').forEach((el) => { if (el.querySelector('.vh-wl')) L.push(logo(el)); });
    const tv = $('#tv'); if (tv) { L.push(pc(tv, 'monitor', 5.5, 13, 52), pc(tv, 'keys', 64, 8, 46)); }
    if (human.find()) L.push(perch(human.svg, 'head', { range: () => { const b = human.box(), c = (b.l + b.r) / 2; return [c - b.w * 0.16, c + b.w * 0.16]; }, top: () => human.at(0, 3.4).y }));
    const foot = $('footer p'); if (foot) L.push(perch(foot, 'foot', { range: () => { const r = rect(foot); return [r.l + 10, r.r - 10]; }, top: () => rect(foot).t + 3 }));
    seen = L.filter((p) => p.ok()); return seen; };

  // ---------------------------------------------------------------- moving
  const cat = { x: -80, y: 200, flip: false, pose: 'sit', p: 0, rate: 0.4, o: {}, marks: null, on: null, u: 0, sink: 0, layer: '', asleep: false, away: 0, spin: 0 };
  const mouse = { x: -1e4, y: -1e4, t: -1e9, moved: -1e9, run: 0, fine: false };
  const STOP = {}; let job = null, forced = null, held = false;
  const until = (fn) => new Promise((ok, no) => { job = { fn, ok, no, t: 0 }; });
  const wait = (s, each) => until((dt, t) => { if (each) each(t); return t >= s; });
  const interrupt = (next) => { forced = next || null; const j = job; job = null; if (j) j.no(STOP); };
  const act = (pose, o, rate) => { if (cat.pose !== pose) cat.p = 0; cat.pose = pose; cat.o = o || {}; cat.rate = rate === undefined ? 0.35 : rate; cat.marks = null; };
  const ptr = () => { const o = stage.getBoundingClientRect(); return { x: mouse.x - o.left, y: mouse.y - o.top }; };
  const setOn = (p) => { cat.on = p; if (p) { cat.u = cat.x - p.range()[0]; cat.away = 0; } };
  const layer = (n) => { if (cat.layer === n && cv.isConnected) return; cat.layer = n; const host = n === 'in' ? $('#apps') : stage; if (!host) return; // in front of everything, inside the rainbow box behind its tiles, or behind it all
    if (n === 'back') host.insertBefore(cv, host.firstChild); else host.appendChild(cv); cv.style.zIndex = n === 'front' ? 390 : 0; };
  const bounce = (p, k) => { if (p.kind === 'bed' || p.kind === 'foot' || !p.el.animate) return; const el = p.kind === 'monitor' || p.kind === 'keys' ? null : p.el; if (el && el.id !== 'apps') el.animate([{ translate: '0 0' }, { translate: '0 ' + (k || 5) + 'px' }, { translate: '0 -1px' }, { translate: '0 0' }], { duration: 260, composite: 'add', easing: 'ease-out' }); };

  let hush = 0;
  const say = (t, s) => { if (still) return; says.textContent = t; if (says.style.display) says.style.visibility = 'hidden'; says.style.display = ''; hush = performance.now() + (s || 1.4 + t.length * 0.07) * 1000; };

  const walk = async (x, fast) => { const on = cat.on; if (!on) return; const v = fast ? 330 : 105; act(fast ? 'run' : 'walk', fast ? { eyes: 'wide' } : { mouth: Math.random() < 0.4 ? 'smirk' : '' }, fast ? 3 : 1.7);
    await until((dt) => { const r = on.range(), goal = clamp(typeof x === 'function' ? x() : x, r[0], r[1]), d = goal - cat.x, st = v * (phone ? 0.75 : 1) * dt; if (Math.abs(d) <= st + 1) { cat.x = goal; cat.u = goal - r[0]; return true; } cat.flip = d < 0; cat.x += Math.sign(d) * st; cat.u = cat.x - r[0]; return false; }); };

  // one leap, along an arc, to a spot that may itself be moving
  const arc = async (spot, o) => { o = o || {}; const x0 = cat.x, y0 = cat.y += cat.sink; let e = spot(); cat.on = null; cat.sink = 0; layer('front');
    const d = Math.hypot(e.x - x0, e.y - y0), T = clamp(0.3 + d / 1050, 0.34, 1.05), up = (o.h || 26) + Math.min(110, d * 0.2); if (Math.abs(e.x - x0) > 4) cat.flip = e.x < x0; act('jump', { rise: 1, eyes: o.eyes || 'wide' }, 0);
    await until((dt, t) => { const k = Math.min(1, t / T); if (!o.aim || k < 0.7) e = spot(); const y = y0 + (e.y - y0) * k - 4 * up * k * (1 - k); cat.o = { rise: y < cat.y, eyes: o.eyes || 'wide' }; cat.x = x0 + (e.x - x0) * k; cat.y = y; cat.spin = o.spin && k < 1 ? o.spin * k : 0; return k >= 1; }); };
  const land = async (p) => { setOn(p); bounce(p); act('crouch', { eyes: 'open' }, 0); await wait(0.13); act(p.kind === 'head' ? 'loaf' : 'sit'); };
  const leap = async (p, x) => { const r = p.range(); x = clamp(x === undefined ? cat.x : x, r[0], r[1]); if (cat.on) { cat.flip = x < cat.x; act('crouch', {}, 1.6); await wait(0.26); }
    const u = x - r[0]; await arc(() => { const q = p.range(); return { x: q[0] + u, y: p.top(q[0] + u) }; }); await land(p); };

  // claws out: up (or down) the side of a panel
  const room = (p, side) => { if (!p.wall) return false; const r = rect(p.el), x = side > 0 ? r.r : r.l; return r.h > 34 * PX && (side > 0 ? stage.clientWidth - x > 16 * PX : x > 16 * PX); };
  const cling = (p, side, y) => ({ x: p.wall(side, y - 12 * PX) + side * 1, y });
  const scale = async (p, side, to, v) => { act('climb', { eyes: v < 0 ? 'open' : 'wide' }, 1.9); cat.flip = side > 0; await until((dt) => { if (!p.ok()) return true; const goal = to(); cat.y += v * dt * (phone ? 0.7 : 1); if (v < 0 ? cat.y <= goal : cat.y >= goal) cat.y = goal; const w = cling(p, side, cat.y).x; cat.x += (w - cat.x) * Math.min(1, dt * 14); return cat.y === goal; }); };
  const climbUp = async (p, side) => { const r = rect(p.el); let y = clamp(cat.y, r.t + 30 * PX, r.b - 5 * PX); if (r.b - 5 * PX < r.t + 30 * PX) y = r.b - 4 * PX;
    if (cat.on) { cat.flip = (side > 0 ? r.r : r.l) < cat.x; act('crouch', {}, 1.6); await wait(0.25); } const dy = y - r.t; await arc(() => cling(p, side, rect(p.el).t + dy)); bounce(p, 3); await scale(p, side, () => rect(p.el).t + 21 * PX, -135);
    const q = p.range(), x = side > 0 ? q[1] - 6 : q[0] + 6; await arc(() => ({ x, y: p.top(x) }), { h: 12, eyes: 'open' }); await land(p); };
  const climbDown = async (p, side) => { const q = p.range(); await walk(side > 0 ? q[1] : q[0]); await arc(() => cling(p, side, rect(p.el).t + 30 * PX), { h: 10, eyes: 'open' });
    await scale(p, side, () => Math.min(rect(p.el).b - 3 * PX, rect(p.el).t + 300), 95); };

  const near = (p, x, y) => { const r = p.range(), q = clamp(x, r[0], r[1]); return Math.hypot(q - x, p.top(q) - y); };
  const travel = async (dest, x) => { // hop from panel to panel, climbing where there is something to climb
    for (let i = 0; i < 7; i++) { if (!dest.ok()) return; const r = dest.range(), gx = clamp(x === undefined ? rnd(r[0], r[1]) : x, r[0], r[1]), gy = dest.top(gx); if (cat.on === dest) { await walk(gx, Math.abs(gx - cat.x) > 420); return; }
      const far = Math.hypot(gx - cat.x, gy - cat.y), L = perches().filter((p) => p !== cat.on && p !== dest && p.kind !== 'head');
      let step = null, best = 1e9; if (far > (phone ? 330 : 470)) L.forEach((p) => { const a = near(p, cat.x, cat.y), q = p.range(), px = clamp(gx, q[0], q[1]), left = Math.hypot(px - gx, p.top(px) - gy); if (a < 470 && left < far - 70 && a + left * 1.4 < best) { best = a + left * 1.4; step = p; } });
      const to = step || dest, q = to.range(), tx = to === dest ? gx : clamp(cat.x + (gx - cat.x) * 0.5, q[0], q[1]), ty = to.top(tx);
      const sides = [-1, 1].filter((s) => room(to, s)).sort((a, b) => Math.abs((a > 0 ? rect(to.el).r : rect(to.el).l) - cat.x) - Math.abs((b > 0 ? rect(to.el).r : rect(to.el).l) - cat.x));
      if (sides.length && cat.y - ty > 70 && (cat.y - ty > 230 || Math.random() < 0.65)) { const ex = sides[0] > 0 ? rect(to.el).r : rect(to.el).l; if (cat.on && Math.abs(ex - cat.x) > 200) await walk(ex); await climbUp(to, sides[0]); }
      else { if (cat.on && cat.on.wall && ty - cat.y > 90) { const s = Math.sign(tx - cat.x) || 1; if (room(cat.on, s) && Math.random() < 0.6 && Math.abs((s > 0 ? rect(cat.on.el).r : rect(cat.on.el).l) - cat.x) < 420) await climbDown(cat.on, s); }
        if (cat.on) await walk(clamp(tx, cat.x - 160, cat.x + 160)); await leap(to, tx); } } };

  const drop = async (why) => { const L = perches().filter((p) => p.kind !== 'head' && p.kind !== 'bed'), v = view(); let best = null, score = 1e9; L.forEach((p) => { const r = p.range(), q = clamp(cat.x, r[0], r[1]), y = p.top(q), s = Math.abs(q - cat.x) * 1.5 + (y < cat.y + 4 ? 500 : 0) + Math.abs(y - cat.y) + (y > v.b ? 400 : 0); if (s < score) { score = s; best = p; } });
    if (!best) { await wait(0.5); return; } if (why) { act('jump', { eyes: 'wide' }, 0); cat.marks = [['bang', 12, -36]]; await wait(0.16); } const r = best.range(), x = clamp(cat.x, r[0], r[1]); await arc(() => ({ x, y: best.top(x) }), { h: 8 }); await land(best); };

  // ---------------------------------------------------------------- his opinions
  const SAY = {
    hello: ['oh. a visitor.', 'you again.', 'wipe your paws.', 'did you bring snacks?'],
    idle: ['i live here. you\'re visiting.', 'nice website. it\'s mine.', 'my human made this. i supervised.', 'this panel is warm. dibs.', 'you scroll like a dog person.', 'feed me or leave.', 'i\'m not fat. i\'m high resolution.', 'click something. i dare you.', 'i\'ve seen better websites. i was in them.', 'no autographs.', 'i do my own stunts.', 'it\'s nero. like the emperor.'],
    snub: ['...', 'we\'re done here.', 'talk to the tail.', 'i\'m ignoring you now.'],
    pet: ['fine. one pet.', 'purr. tell no one.', 'acceptable.', 'yes. there.'], enough: ['that\'s enough.', 'i will bite.', 'hands off the fur.'],
    got: ['got it.', 'mine.', 'too easy.'], miss: ['i meant to do that.', 'i let it go.', 'the cursor cheated.'], hunt: ['hold still.', 'ooh. shiny.', 'that cursor owes me money.'],
    nap: ['do not disturb.', 'five more hours.', 'bedtime. mine, not yours.'], poke: ['what.', 'this better be food.', 'one eye. that\'s all you get.'], wake: ['i wasn\'t asleep.', 'ugh. you\'re still here.'],
    glass: ['oops.', 'gravity did it.', 'it was like that.'], hide: ['you saw nothing.', 'boo.', 'i\'m spying.'], hang: ['this is on purpose.', 'help. or don\'t.', 'just hanging out.'],
    keys: ['asdfghjkl;;;;;', 'sending your emails.', 'i\'m in.'], head: ['good seat.', 'my human. my chair.'], fall: ['hey!', 'i was sitting there.'], climb: ['parkour.'] };
  const last = {}; const quip = (k, s) => { const L = SAY[k].filter((t) => t !== last[k]); say(last[k] = any(L.length ? L : SAY[k]), s); human.answer(k, last[k]); };

  const spots = (f) => { const v = view(); return perches().filter((p) => p.kind !== 'bed' && p.kind !== 'foot' && (!f || f(p))).filter((p) => { const r = p.range(), y = p.top((r[0] + r[1]) / 2); return y > v.t + 20 && y < v.b - 12; }); };
  const roam = async () => { const L = spots((p) => p !== cat.on); if (!L.length) return idle(); const heavy = L.concat(L.filter((p) => p.wall && p.el.id !== 'apps')); const p = any(heavy); await travel(p); if (cat.on && cat.on.kind === 'keys') { quip('keys'); act('sit', { look: -1 }); await wait(2.6); } else if (cat.on && cat.on.kind === 'head') { act('loaf', { eyes: 'half' }); if (Math.random() < 0.6) quip('head'); await wait(rnd(3, 5)); } };
  const idle = async () => { const on = cat.on; if (!on) return drop(); if (on.kind === 'head') { act('loaf', { eyes: 'half' }); return wait(3); }
    const k = Math.random();
    if (k < 0.24) { act('sit', { tail: 'flick' }, 0.5); await wait(rnd(1.6, 3)); if (Math.random() < 0.7) { act('sit', { mouth: 'smirk', eyes: 'half', tail: 'flick' }, 0.5); quip('idle'); await wait(3); } }
    else if (k < 0.44) { for (let i = 0; i < 2; i++) { act('sit', { lick: 1, eyes: 'shut', mouth: 'lick', hy: 2 }, 2.2); await wait(1.5); act('sit', { eyes: 'half' }); await wait(0.6); } }
    else if (k < 0.58) { act('snub', {}, 0.6); if (Math.random() < 0.75) quip('snub'); await wait(rnd(2.6, 4)); act('snub', { ears: 'flat' }, 1); await wait(0.5); }
    else if (k < 0.72) { act('sit', { eyes: 'shut', mouth: 'meow' }); say(any(['MEOW.', 'mrrrow.', 'MAAAOW.'])); await wait(1.1); act('sit', { eyes: 'half' }); await wait(1); }
    else if (k < 0.86) { act('loaf', { eyes: 'half' }, 0.3); await wait(rnd(3, 5)); }
    else { act('stretch', {}, 0.6); await wait(1.6); act('sit'); await wait(0.5); } };

  const hang = async () => { const v = view(), L = perches().filter((p) => p.wall && p.kind === 'panel').filter((p) => { const r = rect(p.el); return r.b > v.t + 60 && r.b + 38 * PX < Math.min(v.b, v.h); }); if (!L.length) return roam(); L.sort((a, b) => near(a, cat.x, cat.y) - near(b, cat.x, cat.y)); const p = L[Math.floor(Math.random() * Math.min(3, L.length))], r = p.range(), x = clamp(cat.x + rnd(-120, 120), r[0], r[1]);
    if (cat.on) { act('crouch', {}, 1.6); await wait(0.25); } const u = x - r[0], spot = () => { const q = p.range()[0] + u; return { x: q, y: p.bottom(q) }; }; await arc(() => { const s = spot(); return { x: s.x, y: s.y + 20 * PX }; }); act('hang', { eyes: 'wide' }, 0.7); bounce(p, 6); let spoke = 0;
    await until((dt, t) => { if (!p.ok()) return true; const s = spot(); cat.x = s.x; cat.y = s.y + 1; if (t > 1 && !spoke) { spoke = 1; if (Math.random() < 0.8) quip('hang'); cat.o = { eyes: 'half' }; } return t > 4; }); cat.y += 30 * PX; await drop(); };

  const hide = async () => { let p = cat.on; const fits = (q) => q && (q.kind === 'monitor' || q.kind === 'head' || (q.kind === 'panel' && q.el.id !== 'apps' && rect(q.el).h > 36 * PX)); if (!fits(p)) { const L = spots((q) => fits(q)); if (!L.length) return idle(); await travel(any(L)); p = cat.on; if (!fits(p)) return; }
    const deep = 33 * PX, sink = (to, s) => { const from = cat.sink; return until((dt, t) => { cat.sink = from + (to - from) * Math.min(1, t / s); return t >= s; }); };
    act('crouch', { eyes: 'half' }, 0.6); await wait(0.5); layer(p.inside ? 'in' : 'back'); await sink(deep, 0.35);
    for (let i = 0; i < 2; i++) { const r = p.range(); cat.x = clamp(rnd(r[0], r[1]), r[0], r[1]); cat.u = cat.x - r[0]; act('sit', { eyes: 'wide' }); await wait(rnd(0.5, 1.1)); await sink((p.kind === 'monitor' ? 9 : 17) * PX, 0.3); cat.o = { eyes: 'wide', look: -1 }; await wait(0.7); cat.o = { eyes: 'half', look: 1 }; if (i) quip('hide'); await wait(i ? 1.6 : 0.7); if (!i) await sink(deep, 0.2); }
    act('jump', { rise: 1, eyes: 'wide' }, 0); await sink(-14 * PX, 0.22); layer('front'); await sink(0, 0.16); await land(p); };

  // the cat's favourite experiment: is gravity still on?
  const glass = async () => { let p = cat.on; if (!p || p.kind === 'head' || p.kind === 'bed') { const L = spots((q) => q.wall); if (!L.length) return idle(); await travel(any(L)); p = cat.on; } if (!p) return; const r = p.range(), side = cat.x > (r[0] + r[1]) / 2 ? 1 : -1, x = cup.getContext('2d'), G = 40;
    await walk(side > 0 ? r[1] - 18 * PX : r[0] + 18 * PX); cat.flip = side < 0; const off = { x: cat.x + side * 14 * PX }; let cy = 0, bits = null;
    const put = () => { cup.style.left = Math.round(off.x - G / 2 * PX) + 'px'; cup.style.top = Math.round(cy - (G - 4) * PX) + 'px'; }, tumbler = (tip) => { x.clearRect(0, 0, G, G); x.save(); if (tip) { x.translate(20, 32); x.rotate(tip * side); x.translate(-20, -32); } [['#17101c', 16, 27, 8, 10], ['#c8f6ff', 17, 28, 6, 8], ['#3bd5ff', 17, 31, 6, 5], ['#ffffff', 18, 29, 1, 4]].forEach((q) => { x.fillStyle = q[0]; x.fillRect(q[1], q[2], q[3], q[4]); }); x.restore(); };
    cy = p.top(off.x) + 2; tumbler(); put(); stage.appendChild(cup);
    try { act('sit', { look: 1 }); await wait(0.9); for (let i = 0; i < 3; i++) { act('sit', { paw: [13, -9], look: 1, eyes: 'half' }); off.x += side * 2 * PX; put(); await wait(0.22); act('sit', { eyes: 'half', mouth: 'smirk' }); await wait(0.65); }
      act('sit', { paw: [15, -9], look: 1 }); const y0 = cy, x0 = off.x, floor = Math.min(view().h - 8, y0 + rnd(230, 330)); await until((dt, t) => { off.x = x0 + side * Math.min(1, t * 3) * 14 * PX; cy = t < 0.15 ? y0 : y0 + 900 * (t - 0.15) ** 2; tumbler(Math.min(t * 7, 6)); if (cy >= floor) cy = floor; put(); return cy >= floor; });
      bits = Array.from({ length: 22 }, () => ({ x: 20, y: 34, vx: rnd(-26, 26), vy: rnd(-46, -8), c: any(['#c8f6ff', '#3bd5ff', '#fff']) })); act('sit', { eyes: 'open', mouth: 'smirk', tail: 'flick' }, 0.6); quip('glass');
      let was = 0; await wait(0.9, (t) => { const dt = t - was; was = t; x.clearRect(0, 0, G, G); bits.forEach((b) => { b.vy += 110 * dt; b.x += b.vx * dt; b.y = Math.min(39, b.y + b.vy * dt); if (t < 0.6 || Math.random() < 0.5) { x.fillStyle = b.c; x.fillRect(Math.round(b.x), Math.round(b.y), 1, 1); } }); }); } finally { cup.remove(); } await wait(1.6); };

  const awake = () => performance.now() - mouse.t < 900;
  const chase = async () => { if (mouse.x < -999) return roam(); const end = performance.now() + 9000; let tries = 0, got = false; act('crouch', { eyes: 'wide' }, 1.2); { const m = ptr(); cat.flip = m.x < cat.x; } if (Math.random() < 0.6) quip('hunt', 1.4); await wait(0.7);
    while (performance.now() < end && tries < 4) { let m = ptr(); const d = Math.hypot(m.x - cat.x, m.y - (cat.y - 12 * PX));
      if (d < (phone ? 230 : 300)) { cat.flip = m.x < cat.x; act('crouch', {}, 1.8); await wait(rnd(0.3, 0.6)); tries++; await arc(() => { const q = ptr(), s = q.x < cat.x ? -1 : 1; return { x: clamp(q.x - s * 9 * PX, 10, stage.clientWidth - 10), y: Math.max(28 * PX, q.y + 13 * PX) }; }, { aim: 1, h: 14 }); m = ptr(); got = Math.hypot(m.x - cat.x, m.y - cat.y + 13 * PX) < 26 * PX;
        if (got) { cat.on = null; for (let i = 0; i < 2; i++) { cat.flip = ptr().x < cat.x; act('sit', { paw: [14, -15], eyes: 'wide', look: 1 }); await wait(0.12); act('sit', { paw: [12, -9], eyes: 'wide', look: 1 }); await wait(0.12); } } await drop(); if (got) break; }
      else { const L = spots(); if (!L.length) break; let p = L[0], b = 1e9; L.forEach((q) => { const s = near(q, m.x, m.y + 20) + (q === cat.on ? -40 : 0); if (s < b) { b = s; p = q; } }); const r = p.range(), x = clamp(m.x, r[0], r[1]); if (p === cat.on) { if (Math.abs(x - cat.x) < 6) { cat.flip = m.x < cat.x; act('sit', { look: 1, eyes: 'wide' }); await wait(0.6); tries += 0.5; } else await walk(() => ptr().x, true); } else if (near(p, cat.x, cat.y) < 520) await leap(p, x); else await travel(p, x); } }
    act('sit', { eyes: 'half', mouth: got ? 'smirk' : '' }); quip(got ? 'got' : 'miss'); await wait(2.2); };

  const nap = async (long) => { if (bed.ok() && !cat.asleep) { placeBed(); const v = view(); if (!long && (bed.y < v.t || bed.y > v.b + 500)) return loafNap(); if (Math.random() < 0.6) quip('nap'); await travel(bed, bed.x); if (cat.on !== bed) return; await wait(0.3); act('stretch', {}, 0.7); await wait(1.2); } else if (!bed.ok()) return loafNap(); await sleep(long); };
  const loafNap = async () => { if (!cat.on || cat.on.kind === 'head') await roam(); await sleep(false, true); };
  const sleep = async (long, short) => { cat.asleep = true; cat.flip = false; act('curl', {}, 0.28); const t0 = performance.now(), T = short ? rnd(7, 11) : rnd(26, 42); try { await until((dt, t) => { const q = (t * 0.45) % 1, k = Math.floor(q * 3); cat.marks = [['zs', 17 + k, -20 - k * 3]].concat(k ? [['z', 21 + k, -26 - k * 4]] : []); if (cat.poked) { cat.o = { eyes: 'half' }; if (performance.now() > cat.poked) cat.poked = 0; } else cat.o = {}; const v = view(), gone = !short && (cat.y < v.t - 80 || cat.y > v.b + 160); return (t > T && performance.now() - mouse.t < 20000) || (gone && t > 14 && performance.now() - mouse.t < 4000); }); } finally { cat.asleep = false; cat.poked = 0; cat.rested = performance.now(); } act('sit', { eyes: 'shut', mouth: 'meow' }); await wait(0.9); act('stretch', {}, 0.6); await wait(1.6); if (Math.random() < 0.7) quip('wake'); act('sit', { eyes: 'half' }); await wait(1.4); };

  // a hand arrives
  let pets = 0, petAt = 0;
  const pet = async () => { const now = performance.now(); pets = now - petAt < 9000 ? pets + 1 : 1; petAt = now; if (!cat.on) await drop();
    if (pets > 3) { act('sit', { ears: 'flat', eyes: 'half', paw: [14, -14], look: 1 }, 1); quip('enough'); await wait(0.5); act('snub', { ears: 'flat' }, 1.2); await wait(2.6); pets = 0; }
    else { act(cat.on && cat.on.kind === 'head' ? 'loaf' : 'sit', { eyes: 'happy', mouth: 'smirk', tail: 'flick' }, 0.8); quip('pet'); await until((dt, t) => { const k = Math.floor(t * 6); cat.marks = [['heart', 14, -34 - Math.min(k, 6)]].concat(k > 2 ? [['heart', -8, -32 - Math.min(k - 2, 6)]] : []); return t > 1.7; }); } };
  const fetchUp = async () => { const v = view(), L = spots(); if (!L.length) return wait(1); const below = cat.y > v.b; if (cat.y < v.t - 700 || cat.y > v.b + 700) { cat.on = null; cat.y = below ? v.b + 60 : v.t - 40; } L.sort((a, b) => near(a, cat.x, cat.y) - near(b, cat.x, cat.y)); await travel(L[0]); };
  const enter = async () => { const v = view(), L = spots((p) => p.kind !== 'head'); cat.x = -20 * PX; cat.on = null; if (!L.length) { cat.y = v.t + 200; return; } L.sort((a, b) => a.range()[0] - b.range()[0]); const p = any(L.slice(0, 3)), r = p.range(); cat.y = Math.min(v.b - 40, p.top(r[0]) + 60); await arc(() => ({ x: r[0] + 14, y: p.top(r[0] + 14) }), { h: 50 }); await land(p); await wait(0.5); act('sit', { eyes: 'half', mouth: 'smirk' }); quip('hello'); await wait(2.4); };

  const ACTS = { nap: () => nap(true), chase, climb: async () => { const L = spots((p) => p.wall && (room(p, 1) || room(p, -1))); if (!L.length) return roam(); const p = any(L), s = any([-1, 1].filter((q) => room(p, q))); const r = rect(p.el), x = s > 0 ? r.r : r.l; if (cat.on === p) { await climbDown(p, s); await scale(p, s, () => rect(p.el).t + 21 * PX, -135); const q = p.range(), e = s > 0 ? q[1] - 6 : q[0] + 6; await arc(() => ({ x: e, y: p.top(e) }), { h: 12 }); return land(p); } if (cat.on) await walk(x); await climbUp(p, s); if (Math.random() < 0.4) { quip('climb'); await wait(1); } }, hang, hide, glass, pet, roam, idle, enter,
    fall: async () => { await drop(true); act('sit', { ears: 'flat', eyes: 'half' }); if (Math.random() < 0.7) quip('fall'); await wait(1.2); },
    type: async () => { const p = perches().find((q) => q.kind === 'keys'); if (!p) return; await travel(p); quip('keys'); act('loaf', { eyes: 'half' }); await wait(3); } };

  // ---------------------------------------------------------------- the two of them
  const him = human.says, look = human.face;
  const headPerch = () => perches().find((p) => p.kind === 'head');
  const sinkTo = (to, s) => { const from = cat.sink; return until((dt, t) => { cat.sink = from + (to - from) * Math.min(1, t / s); return t >= s; }); };
  const duo = (fn) => async () => { if (!human.free() || !headPerch()) return idle(); human.busy = true; human.hush(); says.style.display = 'none'; cat.duo = performance.now(); try { await fn(headPerch()); } finally { human.rest(); fluff.remove(); prop.remove(); says.style.display = 'none'; cat.duo = performance.now(); } };

  // up onto his head: a clean jump, or claws first up the side of his face
  const mount = async (p, col) => { const x = () => human.at(col === undefined ? 11 : col, 0).x; if (cat.on === p) return walk(x()); const under = perches().find((q) => q.kind === 'logo');
    if (!under || Math.random() < 0.5) return travel(p, x());
    await travel(under, human.at(-1, 0).x); const wall = (row) => human.at(row > 9.5 && row < 13.5 ? 0 : row < 6 ? 2 : 1.6, row); let row = 20; cat.flip = false; act('crouch', {}, 1.6); await wait(0.3); await arc(() => wall(row));
    act('climb', { eyes: 'wide' }, 1.9); him('ow.', 3); let n = 0;
    await until((dt) => { row -= dt * 9; const w = wall(row); cat.x += (w.x - cat.x) * Math.min(1, dt * 14); cat.y = w.y; const k = Math.floor((20 - row) / 3.4); if (k > n) { n = k; look('wince', 'grit'); human.jolt(5, 0, 220); him(['ow. ow.', 'ow. claws.', 'CLAWS.'][Math.min(2, k - 1)], 1.4); } return row <= 8; });
    look(); const u = x() - p.range()[0]; await arc(() => { const a = p.range()[0] + u; return { x: a, y: p.top(a) }; }, { h: 12, eyes: 'open' }); await land(p); };

  // a tail, a nose, and a bad idea
  const sneeze = async (p) => { await mount(p); const x = () => human.at(11, 0).x + 12 * PX; await walk(x()); cat.flip = false; const a = human.at(0, 0), drop0 = Math.round((13.6 - 5.4) * a.u / PX), T = (swing, rate, eyes) => act('drape', { drop: drop0, swing, eyes: eyes || 'half' }, rate);
    T(1, 0.4); await sinkTo(a.u * 2, 0.2); look('up'); him(any(['comfy?', 'oh. hi.', 'sure. sit there.'])); await wait(1.5); say(any(['very.', 'don\'t move.', 'you\'ll do.'])); await wait(1.4);
    T(4, 0.9); look('cross'); await wait(1.2); look('cross', 'o'); him('ah...', 3); await wait(0.9); look('squeeze', 'ah'); him('AH...', 3); await wait(0.9); look('half', 'smile'); T(1, 0.4); him('...ok. it\'s gone.', 3); await wait(1.7);
    T(4, 1.3, 'shut'); look('cross', 'wavy'); await wait(0.9); look('cross', 'o'); him('ah. AH.', 3); await wait(0.55); look('squeeze', 'ah'); human.jolt(0, -10, 500); await wait(0.4);
    look('squeeze'); him('CHOO!!', 1.6); human.jolt(0, 26, 420); human.spray(true); const far = perches().filter((q) => q.kind === 'text' || q.kind === 'logo').filter((q) => { const y = q.top(q.range()[0]); return y < view().b - 20; });
    const spots2 = far.flatMap((q) => q.range().map((e, i) => ({ q, i, d: Math.abs(e - cat.x) }))).sort((m, n) => n.d - m.d), to = spots2[0]; setTimeout(() => human.spray(false), 380);
    if (to) { const e = () => { const w = to.q.range()[to.i]; return { x: w, y: to.q.top(w) }; }; await arc(e, { h: phone ? 6 : 14, spin: e().x < cat.x ? -720 : 720 }); await land(to.q); } else await drop();
    look('wide'); act('sit', { ears: 'flat', eyes: 'wide' }); await wait(0.8); act('sit', { ears: 'flat', eyes: 'half' }); say(any(['bless ME.', 'i will remember this.', 'and the landing? perfect.'])); await wait(1.6); look('half', 'smile'); him(any(['did i mention i\'m allergic?', 'sorry. it\'s the cat hair.', 'worth it.'])); await wait(2.6); };

  // whose hair is that?
  const fluff = canvas(14, 14, '', 391);
  const hairball = async (p) => { await mount(p); cat.flip = false; const u = human.at(0, 0).u; act('crouch', { eyes: 'half' }, 0.3); await wait(0.8);
    for (let i = 0; i < 3; i++) { act('crouch', { eyes: 'shut', mouth: 'meow', ears: 'flat' }, 3); say(['hck.', 'hhck.', 'HHHCK.'][i], 1); bounce(p, 4); look(['up', 'up', 'wide'][i], ['', 'wavy', 'grit'][i]); him(['what\'s that noise.', 'no. no no.', 'NOT ON THE HAIR.'][i], 2); await wait(0.45); act('crouch', { eyes: 'wide' }, 0.5); await wait(0.75); }
    const c = fluff.getContext('2d'), ball = (a) => { c.clearRect(0, 0, 14, 14); for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) { const q = Math.hypot(x - 6.5, y - 6.5), t = Math.atan2(y - 6.5, x - 6.5) + a, r = 4.6 + (Math.round(t * 3) % 2 ? 1.4 : 0); if (q > r) continue; c.fillStyle = q > r - 1 ? '#05060a' : Math.sin(q * 2.2 + t * 3) > 0.45 ? '#0d7f8f' : Math.sin(t * 4 - q) > 0.8 ? '#8ff6ff' : '#19c6d8'; c.fillRect(x, y, 1, 1); } };
    const under = perches().find((q) => q.kind === 'logo'), b = { x: cat.x + 20 * PX, y: cat.y - 10 * PX, vx: u * 6, vy: -u * 7, a: 0, hits: 0 }, floor = () => (under ? under.top(b.x) : human.box().b + 60) - 5 * PX;
    const put = () => { ball(b.a); fluff.style.left = Math.round(b.x - 7 * PX) + 'px'; fluff.style.top = Math.round(b.y - 7 * PX) + 'px'; }; put(); stage.appendChild(fluff); act('crouch', { eyes: 'wide', mouth: 'meow' }, 0.4); say('PTOO.', 1.2);
    await until((dt, t) => { b.vy += u * 75 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt / 14; const f = floor(); if (b.y >= f && b.vy > 0) { b.y = f; b.vy *= -0.45; b.vx *= 0.5; b.hits++; if (b.hits === 1 && under) bounce(under, 3); } put(); return b.hits > 3 || t > 4; });
    human.gaze = { x: b.x, y: b.y }; act('loaf', { eyes: 'half', mouth: 'smirk' }, 0.3); look('wide'); await wait(1); him(any(['is that MY hair??', 'that\'s TEAL, nero.'])); await wait(1.8); say(any(['you\'re welcome.', 'it was yours.', 'you shed.'])); look('half', 'frown'); await wait(2.6); };

  // he's behind me, isn't he
  const peek = async (p) => { await mount(p); act('crouch', { eyes: 'half' }, 0.6); look('up'); await wait(0.7); layer('back'); await sinkTo(36 * PX, 0.3); const c = () => human.at(11, 0).x, w = human.box().w, side = (s) => { human.gaze = { x: c() + s * w * 2, y: human.at(0, 12).y }; look(s < 0 ? 'left' : 'right'); };
    look('wide'); him('where\'d he go?'); await wait(1.1);
    for (const s of [-1, 1]) { side(s); cat.x = c() - s * w * 0.15; cat.u = cat.x - p.range()[0]; cat.flip = s > 0; act('sit', { eyes: 'wide' }); await wait(0.35); await sinkTo(5 * PX, 0.18); await wait(0.55); cat.o = { eyes: 'half', mouth: 'smirk' }; await wait(0.7); await sinkTo(36 * PX, 0.12); await wait(0.25); }
    human.gaze = { x: c(), y: human.at(0, 12).y }; look('half', 'wavy'); him('...he\'s behind me.', 2.2); await wait(1.7); cat.x = c(); cat.u = cat.x - p.range()[0]; act('sit', { eyes: 'wide', mouth: 'meow' }); await sinkTo(1 * PX, 0.1); say('BOO.', 1.8); look('wide', 'ah'); human.jolt(0, -16, 420); him('AAH!', 1.4); await wait(1.5);
    act('sit', { eyes: 'happy', mouth: 'smirk' }); look('half', 'frown'); him(any(['every. single. time.', 'i hate that game.', 'i have a heart condition.'])); await wait(2.4); await sinkTo(36 * PX, 0.15); layer('front'); act('jump', { rise: 1 }, 0); await sinkTo(0, 0.15); await land(p); };

  // nobody blink
  const stare = async () => { const on = perches().find((q) => q.kind === 'logo'); if (!on) return idle(); const b = human.box(); await travel(on, b.r + (phone ? 10 : 90)); cat.flip = true; act('sit', { eyes: 'open', look: 1 }, 0.2); look('right'); say('...', 2.4); await wait(1.3); him('...', 2); await wait(1.7);
    act('sit', { eyes: 'wide' }, 0.2); look('wide'); say('......', 2.4); await wait(1.4); look('wide', 'wavy'); human.jolt(3, 0, 180); him('my eyes. burn.', 2); await wait(1.5); for (let i = 0; i < 3; i++) { human.jolt(3, 0, 160); await wait(0.25); }
    look('shut', 'wavy'); await wait(0.45); look('wide'); act('sit', { eyes: 'half', mouth: 'smirk', tail: 'flick' }, 0.5); say(any(['you blinked.', 'pathetic.', '41 to 0.'])); await wait(1.6); look('half', 'frown'); him(any(['cats don\'t even HAVE to blink.', 'best of 83?', 'i had something in my eye.'])); await wait(2.8); };

  // down the front, claws out
  const slide = async (p) => { await mount(p); look('up'); say(any(['whoops.', 'shortcut.', 'wheee.']), 1.3); act('crouch', {}, 1.6); await wait(0.6); let row = 4.5; const spot = () => human.at(11, row); await arc(spot, { h: 14 }); act('hang', { back: 1 }, 0.9); human.jolt(0, 8, 260); look('cross'); await wait(0.9); him(any(['there is a cat on my face.', 'i can\'t see.', 'nero. nero no.'])); await wait(1.9);
    const marks = () => [9, 11, 13].map((x) => [x, 8, 1, Math.max(0, Math.min(12, Math.round(row) - 6)), '#d4794f']); say('skreeeeee', 1.8); act('hang', { back: 1 }, 2.4);
    await until((dt) => { row += dt * 5; const s = spot(); cat.x = s.x + Math.sin(row * 9) * PX; cat.y = s.y; look('squeeze', 'grit', marks()); return row >= 15; });
    await drop(); act('sit', { eyes: 'half', mouth: 'smirk' }); look('half', 'frown', marks()); him(any(['ow.', 'my FACE.', 'that\'s my good side.'])); await wait(1.7); say(any(['improved it.', 'it was in my way.', 'it\'ll buff out.'])); await wait(2.6); };

  // cat law
  const biscuits = async (p) => { await mount(p, 10); cat.flip = false; await sinkTo(human.at(0, 0).u, 0.2); act('knead', {}, 1.1); say(any(['making biscuits.', 'fluffing.', 'needs work.'])); look('up', 'wavy'); for (let i = 0; i < 6; i++) { bounce(p, 4); if (i === 2) him(any(['i\'m not dough.', 'ow. cute. ow.'])); if (i === 3) look('wince', 'grit'); if (i === 4) look('up', 'wavy'); await wait(0.6); }
    act('curl', {}, 0.28); look('up'); await wait(1.2); him(any(['can\'t move now. it\'s the law.', 'guess i live like this now.', 'i had plans today.'])); const Z = (t) => { const q = (t * 0.45) % 1, k = Math.floor(q * 3); cat.marks = [['zs', 17 + k, -20 - k * 3]]; }; await wait(3.4, Z);
    look('half'); await wait(1.4, Z); look('shut'); await wait(0.6, Z); him('zzz', 5); await wait(4.6, Z); act('loaf', { eyes: 'open' }); await wait(0.5); say('MEOW.', 1.4); act('loaf', { eyes: 'shut', mouth: 'meow' }); look('wide', 'ah'); human.jolt(0, -14, 400); him('I\'M UP.', 1.8); await wait(1.6); act('loaf', { eyes: 'half', mouth: 'smirk' }); look('half', 'frown'); say(any(['breakfast.', 'it\'s been six hours.', 'you were snoring.'])); await wait(2.4); };

  // things to wear, in the head's own pixels
  const SHADES = [[3, 10, 7, 3, '#120a06'], [12, 10, 7, 3, '#120a06'], [10, 10, 2, 1, '#120a06'], [4, 10, 2, 1, '#8f7bff'], [13, 10, 2, 1, '#8f7bff']];
  const WIG = [[5, 1, 12, 1, '#ffd84a'], [3, 2, 16, 2, '#ffd84a'], [1, 4, 20, 4, '#ffd84a'], [0, 7, 3, 13, '#ffd84a'], [19, 7, 3, 13, '#ffd84a'], [3, 8, 4, 1, '#ffd84a'], [15, 8, 4, 1, '#ffd84a'], [7, 2, 4, 1, '#fff3a8'], [4, 4, 3, 1, '#fff3a8'], [11, 3, 1, 5, '#c9962a'], [6, 5, 1, 3, '#c9962a'], [15, 4, 1, 4, '#c9962a'], [2, 8, 1, 12, '#c9962a'], [19, 8, 1, 12, '#c9962a'], [0, 18, 1, 2, '#c9962a'], [21, 18, 1, 2, '#c9962a'], [8, 17, 6, 1, '#ff2e63'], [14, 15, 1, 1, '#120a06']];
  const PAINT = [[3, 11, 1, 3], [8, 10, 1, 4], [4, 13, 4, 1], [5, 14, 1, 3], [7, 14, 1, 2], [18, 11, 1, 3], [13, 10, 1, 4], [14, 13, 4, 1], [16, 14, 1, 3], [14, 14, 1, 2], [9, 11, 1, 1], [12, 11, 1, 1]].map((q) => [...q, '#1c1a22']);
  const TRIDENT = [[6, 1, 10, 5, '#0a4a55'], [9, 5, 4, 5, '#0a4a55'], [10, 1, 2, 8, '#c8ff4a'], [7, 1, 1, 4, '#c8ff4a'], [14, 1, 1, 4, '#c8ff4a'], [7, 4, 8, 1, '#c8ff4a'], [10, 0, 2, 1, '#ffffff'], [7, 0, 1, 1, '#ffffff'], [14, 0, 1, 1, '#ffffff']];
  const beside = async () => { const on = perches().find((q) => q.kind === 'logo'); await travel(on, human.box().r + (phone ? 10 : 90)); cat.flip = true; };
  const sits = (o) => act('sit', Object.assign({ eyes: 'half', look: 1 }, o), 0.4);

  // Westworld: everyone stop
  const freeze = async () => { await beside(); act('sit', { lick: 1, eyes: 'shut', mouth: 'lick', hy: 2 }, 2.2); look('half'); await wait(1.4); him('freeze all motor functions.', 2.6); await wait(0.9); act('sit', { paw: [15, -16], eyes: 'wide', mouth: 'lick' }, 0); await wait(1.8); look('wide'); him('...it worked??', 2); await wait(2);
    look('half'); him('analysis. who broke my cup?', 2.8); await wait(2.4); say('doesn\'t look like anything to me.', 2.8); await wait(2.8); look('half', 'frown'); him('hm. a likely loop.', 2.2); await wait(1.8); sits({ mouth: 'smirk', tail: 'flick' }); say(any(['i\'m not a host. i\'m management.', 'i was never frozen. i was bored.'])); await wait(3); };

  // American Dad: Roger has a wig for this
  const disguise = async () => { const on = [...WIG, ...SHADES]; human.jolt(0, -10, 300); look('', '', on); await wait(0.5); him('vanir? never met the guy.', 3); await beside(); sits(); say(any(['i can see your ears.', 'that\'s my human in a wig.'])); await wait(2.4); look('', '', on); human.jolt(4, 0, 260); him('the name is RICKY SPANISH.', 3); await wait(2.2);
    sits({ eyes: 'wide' }); say('(ricky spanish.)', 2.2); await wait(2.4); him('stop whispering it.', 2); await wait(2.2); human.jolt(0, -12, 300); look('half', 'frown'); him(any(['roger makes this look easy.', 'fine. it was me. ugh.'])); await wait(1.6); sits({ mouth: 'smirk' }); say(any(['keep the wig.', 'you still owe me tuna, ricky.'])); await wait(2.6); };

  // The 100: he bears it
  const warpaint = async () => { look('half', '', PAINT); human.jolt(0, 5, 260); him('i bear it so they don\'t have to.', 3); await beside(); sits(); say('bear what.', 1.8); await wait(2); look('left', '', PAINT); him('the litter box.', 2.4); await wait(2.6); look('half', '', PAINT); him(any(['bellamy would understand.', 'clarke would understand.']), 2.4); await wait(2.6);
    sits({ mouth: 'smirk' }); say(any(['i\'d float you.', 'i\'m grounder royalty.'])); await wait(2.4); look('up', 'wavy', PAINT); him('may we meet again.', 2.8); await wait(2); sits({ eyes: 'open' }); say('i live here.', 2.4); await wait(1.4); look('half', 'frown', PAINT); await wait(1.8); };

  // Percy Jackson: claimed, unfortunately
  const claimed = async () => { await beside(); sits({ eyes: 'wide' }); for (let i = 0; i < 3; i++) { look('', '', TRIDENT); await wait(0.14); look(); await wait(0.12); } look('half', '', TRIDENT); say('there\'s a fork on your head.', 2.6); await wait(2.4); look('up', 'o', TRIDENT); him('it\'s a TRIDENT.', 2.4); await wait(2.2); look('half', 'smile', TRIDENT); him('son of poseidon. no big deal.', 2.8); await wait(2.6);
    sits({ mouth: 'lick' }); say(any(['so you know fish.', 'you smell like fish. go on.'])); await wait(2.2); look('wide', 'grit', TRIDENT); him(any(['fish are FRIENDS, nero.', 'i can talk to horses too.'])); await wait(2.4); sits({ mouth: 'smirk' }); say(any(['cat of bast. i outrank you.', 'ask one to get in my bowl.'])); await wait(2.8); };

  // The 100 again: Octavia's offer
  const RED = [[7, 8, 8, 1], [6, 9, 10, 1], [8, 10, 6, 1], [9, 11, 4, 1], [10, 12, 2, 3], [4, 13, 2, 1], [4, 14, 1, 3], [16, 13, 2, 1], [17, 14, 1, 3]].map((q) => [...q, '#b3202c']);
  const wonkru = async () => { await beside(); sits(); look('half', '', RED); human.jolt(0, 6, 300); await wait(0.6); him('you are wonkru, or you are the enemy of wonkru.', 4.2); sits({ eyes: 'wide' }); await wait(4.2); look('wide', '', RED); human.jolt(0, 8, 260); him('CHOOSE.', 2.6); await wait(1.8);
    sits(); say(any(['what does wonkru eat.', 'is there tuna in wonkru.']), 2.6); await wait(2.6); look('left', 'wavy', RED); him('...algae.', 2.2); await wait(2.4); sits({ mouth: 'smirk', tail: 'flick' }); say('enemy of wonkru.', 2.6); await wait(2.2); look('half', 'frown', RED); him('omon gon oson, nero. all of me for all of us.', 4); await wait(3.4); sits({ mouth: 'lick' }); say(any(['all of the tuna for me.', 'cute. i\'m a clan of one.'])); await wait(2.8); };

  // The Magicians. Something small stands on the logo between them: a mosaic, or a few cards
  const prop = canvas(30, 34, '', 391), pen = prop.getContext('2d'); let propAt = 0;
  const showProp = () => { const on = perches().find((q) => q.kind === 'logo'); if (!on) return; if (!prop.isConnected) stage.appendChild(prop); prop.style.left = Math.round(propAt - 15 * PX) + 'px'; prop.style.top = Math.round(on.top(propAt) - 33 * PX) + 'px'; };
  const box = (x, y, w, h, c) => { pen.fillStyle = c; pen.fillRect(Math.round(x), Math.round(y), w, h); };

  // Quentin and Eliot: one mosaic, fifty years, one cat
  const mosaic = async () => { await beside(); sits(); propAt = cat.x - 27 * PX; const C = ['#ff9f6b', '#b06bff', '#3bd5ff', '#ffff3b', '#ff6bd5', '#3bff6b'], N = 25, T = Array.from({ length: N }, (_, i) => ({ x: 4 + (i % 5) * 4, y: 28 - Math.floor(i / 5) * 4, c: C[(i * 7 + Math.floor(i / 5) * 2) % 6], vx: rnd(-22, 22), vy: rnd(-46, -8) }));
    const paint = (n) => { pen.clearRect(0, 0, 30, 34); box(2, 10, 24, 24, '#17101c'); box(3, 11, 22, 22, '#6b4a2a'); T.slice(0, n).forEach((q) => box(q.x, q.y, 3, 3, q.c)); showProp(); };
    const lay = async (a, b, s) => { for (let n = a; n <= b; n++) { paint(n); await wait(s); } };
    look('half'); him('the beauty of all life. in tiles.', 3); await lay(0, 5, 0.32); him('year one. going great.', 2.4); await lay(6, 13, 0.24); say('that one\'s crooked.', 2); look('squeeze', 'grit'); await lay(14, 16, 0.4); look('half', 'smile'); him('year fifty. one tile left.', 3.4); await lay(17, 24, 0.16); await wait(1.3); sits({ eyes: 'wide' }); await wait(0.9);
    look('wide', 'o'); him('nero. no.', 2); for (let i = 0; i < 2; i++) { sits({ paw: [12, -9] }); await wait(0.2); sits({ mouth: 'smirk' }); await wait(0.5); } sits({ paw: [15, -10] }); look('wide', 'ah'); human.jolt(0, -12, 380); let was = 0;
    await wait(1.1, (t) => { const dt = t - was; was = t; pen.clearRect(0, 0, 30, 34); T.slice(0, 24).forEach((q) => { q.vy += 130 * dt; q.x = clamp(q.x + q.vx * dt, 0, 27); q.y = Math.min(31, q.y + q.vy * dt); box(q.x, q.y, 3, 3, q.c); }); showProp(); });
    sits({ mouth: 'smirk', tail: 'flick' }); look('half', 'frown'); him('fifty. YEARS.', 2.4); await wait(2.2); say(any(['do it again. i have time.', 'the beauty of all life is gravity.'])); await wait(2.6); look('half', 'smile'); him(any(['...peaches and plums, nero.', 'worth it. we had a life.'])); await wait(3); };

  // Eliot: the crown suits him, until it doesn't
  const CROWN = [[4, 2, 14, 3, '#ffd23b'], [4, -1, 2, 3, '#ffd23b'], [8, 0, 2, 2, '#ffd23b'], [10, -1, 2, 3, '#ffd23b'], [12, 0, 2, 2, '#ffd23b'], [16, -1, 2, 3, '#ffd23b'], [4, 4, 14, 1, '#b8801a'], [6, 3, 1, 1, '#ff3b6b'], [10, 2, 2, 2, '#b06bff'], [15, 3, 1, 1, '#3bd5ff'], [4, 13, 3, 1, '#120a06'], [15, 13, 3, 1, '#120a06']];
  const highking = async (p) => { look('half', 'smile', CROWN); human.jolt(0, -6, 300); him('eliot waugh, high king of fillory. drink?', 3.6); await beside(); sits(); say(any(['that\'s a paper hat.', 'you got that with a kids meal.']), 2.6); await wait(2.6); look('up', '', CROWN); him('fillory has talking animals. be useful.', 3.2); await wait(3); sits({ mouth: 'smirk' }); say('ok. i want your job.', 2.2); await wait(2);
    look('wide', '', CROWN); await travel(p, human.at(11, 0).x); cat.flip = false; look('up', 'o'); act('loaf', { eyes: 'half', mouth: 'smirk' }, 0.3); const worn = (t) => { cat.marks = [['crown', 7, -24]]; }; say('high king nero.', 2.6); await wait(2.4, worn); him(any(['margo did it faster.', 'fine. it brings out your eyes.']), 3); look('half', 'wavy'); await wait(2.6, worn); say(any(['law one: tuna.', 'fetch my cocktail.'])); await wait(3, worn); };

  // Quentin: he practised this one
  const cards = async () => { await beside(); sits({ eyes: 'wide' }); propAt = cat.x - 27 * PX; const card = (x, y, red, up) => { box(x, y, 9, 13, '#17101c'); box(x + 1, y + 1, 7, 11, up ? '#fffaf3' : '#3d5bff'); if (up) { const c = red ? '#ff3b3b' : '#17101c'; box(x + 2, y + 2, 1, 2, c); box(x + 3, y + 5, 3, 2, c); box(x + 4, y + 7, 1, 1, c); box(x + 6, y + 9, 1, 2, c); } else box(x + 3, y + 3, 3, 7, '#8ff6ff'); };
    const fan = (k, lift) => { pen.clearRect(0, 0, 30, 34); [0, 1, 2, 3].forEach((i) => card(i * 6 + 1, 19 - (i === k ? lift : 0), 0, 0)); showProp(); };
    look('half'); fan(-1, 0); him('pick a card. any card.', 3); for (let i = 0; i < 6; i++) { fan(i % 4, 3); await wait(0.28); } fan(-1, 0); await wait(0.7); sits({ paw: [13, -8] }); fan(2, 5); await wait(0.7); sits({ mouth: 'lick' }); await wait(0.5); look('squeeze'); him('don\'t tell me. feel the magic.', 2.8); for (let i = 0; i < 9; i++) { fan([0, 2, 1, 3][i % 4], 2 + i % 3); await wait(0.2); }
    pen.clearRect(0, 0, 30, 34); card(10, 17, 1, 1); showProp(); look('wide', 'smile'); him('is THIS your card?', 2.8); await wait(2.4); sits(); say(any(['i ate my card.', 'i don\'t have thumbs. or a card.']), 2.6); await wait(2.4); look('half', 'frown'); him(any(['i got into brakebills with that.', 'it works on people.']), 3); await wait(2.6); sits({ mouth: 'smirk' }); say(any(['minor mending. major loser.', 'do the one where i get fed.'])); await wait(2.8); };

  Object.assign(ACTS, { mosaic: duo(mosaic), highking: duo(highking), cards: duo(cards), wonkru: duo(wonkru), freeze: duo(freeze), disguise: duo(disguise), warpaint: duo(warpaint), claimed: duo(claimed), sneeze: duo(sneeze), hairball: duo(hairball), peek: duo(peek), stare: duo(stare), slide: duo(slide), biscuits: duo(biscuits),
    flee: async () => { say('NOPE.', 1.2); await drop(true); act('sit', { ears: 'flat', eyes: 'half' }); await wait(0.6); say(any(['i was SITTING there.', 'warn me next time.'])); await wait(1.8); },
    gross: async () => { cat.flip = human.at(11, 0).x < cat.x; act('sit', { ears: 'flat', eyes: 'wide', look: 1 }); say(any(['ew.', 'and they say i\'M gross.', 'that\'s going in my litter box.', 'do it again.'])); await wait(2.4); } });
  let deck = ['sneeze']; const nextDuo = () => { if (!deck.length) deck = ['sneeze', 'hairball', 'peek', 'stare', 'slide', 'biscuits', 'freeze', 'disguise', 'warpaint', 'claimed', 'mosaic', 'highking', 'cards', 'wonkru'].filter((n) => n !== cat.lastDuo).sort(() => Math.random() - 0.5); return ACTS[cat.lastDuo = deck.shift()]; }; // the sneeze first, then all of them in a new order each time round

  human.onSick = () => { human.sick = performance.now() + 2600; human.hush(true); human.face(); if (!ready || still || held || cat.asleep) return; if (human.busy || (cat.on && cat.on.kind === 'head')) interrupt(ACTS.flee); else if (human.seen()) setTimeout(() => { if (cat.on && !cat.asleep && !held && !human.busy) interrupt(ACTS.gross); }, 1100); };
  let pokes = 0; const poked = () => { human.hush(true); if (++pokes > 1 && Math.random() < 0.5) return human.muse(); if (cat.asleep || human.busy || !human.free() || Math.random() < 0.5) return; say(any(['my human. not yours.', 'poke him again.', 'he likes it. he won\'t say.', 'careful. he spits rainbows.'])); };

  const choose = () => { const now = performance.now(), v = view(), idleFor = now - Math.max(mouse.t, born); if (cat.on && (cat.y < v.t - 10 || cat.y - 20 * PX > v.b)) return fetchUp; const rested = now - (cat.rested || born);
    if (bed.ok() && ((idleFor > 28000 && rested > 20000) || (rested > 75000 && Math.random() < 0.4))) return () => nap(idleFor > 28000); if (!bed.ok() && rested > 60000 && Math.random() < 0.3) return () => nap();
    if (human.free() && now - (cat.duo || -1e9) > 22000 && (!cat.duo || Math.random() < 0.4)) return nextDuo();
    if (mouse.run > 500 && Math.random() < (mouse.fine ? 0.4 : 0.6) && now - (cat.hunted || 0) > 11000) { cat.hunted = now; return chase; }
    let k = Math.random() * 100; for (const [w, f] of [[27, roam], [23, idle], [20, ACTS.climb], [11, hang], [11, hide], [8, glass]]) { k -= w; if (k < 0) return f; } return idle; };

  // ---------------------------------------------------------------- the clock
  let born = 0, before = 0, drawn = 0, lastLook = '', ready = false;
  const introOn = () => !!$('[role="dialog"][aria-label="Intro"]');
  const frame = (ts) => { requestAnimationFrame(frame); const dt = Math.min(0.05, (ts - before) / 1000 || 0); before = ts; const away = !ready || introOn();
    if (away !== held) { held = away; [cv, cup].forEach((c) => { c.style.visibility = away ? 'hidden' : ''; }); if (away) says.style.display = 'none'; } if (away) return;
    human.tick(ts); mouse.run *= Math.pow(0.35, dt);
    if (cat.on) { if (!cat.on.ok()) { cat.on = null; layer('front'); cat.sink = 0; if (!still) interrupt(ACTS.fall); } else { const r = cat.on.range(); cat.x = clamp(r[0] + cat.u, r[0], Math.max(r[0], r[1])); const y = cat.on.top(cat.x) + PX; cat.y = Math.abs(y - cat.y) > 60 ? y : cat.y + (y - cat.y) * Math.min(1, dt * 16); } }
    if (job) { const j = job; j.t += dt; let done; try { done = j.fn(dt, j.t); } catch (e) { job = null; j.no(e); return; } if (done && job === j) { job = null; j.ok(); } }
    paint(ts, dt); };
  const paint = (ts, dt) => { cat.p = (cat.pose === 'stretch' ? Math.min(1, cat.p + dt * cat.rate) : (cat.p + dt * cat.rate) % 1);
    if (!cv.isConnected) layer(cat.layer || 'front'); const host = cv.parentElement, z = host === stage ? 1 : zoomOf(host), r = host === stage ? { l: 0, t: 0 } : rect(host), low = LOW[cat.pose] || 0;
    cv.style.width = GW * PX / z + 'px'; cv.style.height = GH * PX / z + 'px'; cv.style.left = Math.round((cat.x - OX * PX - r.l)) / z - (host.clientLeft || 0) + 'px'; cv.style.top = Math.round((cat.y + cat.sink - (OY - low) * PX - r.t)) / z - (host.clientTop || 0) + 'px';
    if (says.style.display !== 'none') { if (ts > hush) says.style.display = 'none'; else { if (!says.isConnected) stage.appendChild(says); const w = says.offsetWidth, lying = ['loaf', 'curl', 'crouch', 'drape', 'knead'].includes(cat.pose), hx = cat.x + (cat.pose === 'hang' || cat.pose === 'snub' ? 0 : (cat.flip ? -7 : 7) * PX), top = cat.y + cat.sink - (cat.pose === 'hang' ? 6 : lying ? 25 : 38) * PX - 34, l = clamp(hx - w / 2, 8, stage.clientWidth - w - 8); says.style.left = Math.round(l) + 'px'; says.style.top = Math.round(Math.max(view().t + 6, top)) + 'px'; says.style.setProperty('--tip', clamp(hx - l - 3, 4, w - 10) + 'px');
      const H = human.find() && human.box(), by = !!H && (cat.pose !== 'jump' || human.busy) && cat.x > H.l - 60 && cat.x < H.r + 60 && cat.y + cat.sink < H.b; const under = !by && !!H && human.busy && cat.y < H.b + 60 * PX && l < H.r && l + w > H.l; says.classList.toggle('side', by || under); // no room above the head: he talks from beside it
      if (by) { says.style.left = Math.round(Math.max(8, H.l - w - 10)) + 'px'; says.style.top = Math.round(Math.max(view().t + 8, cat.y + cat.sink - 14 * PX)) + 'px'; }
      if (under) { const e = cat.x + 20 * PX; says.style.left = Math.round(e + w < stage.clientWidth - 8 ? e : Math.max(8, cat.x - 20 * PX - w)) + 'px'; says.style.top = Math.round(cat.y - 20 * PX) + 'px'; } /* and never over his face */ } }
    if (says.style.visibility && says.isConnected) says.style.visibility = ''; // shown once it is in place
    const turn = cat.spin ? 'rotate(' + Math.round(cat.spin / 30) * 30 + 'deg)' : ''; if (cv.style.transform !== turn) { cv.style.transformOrigin = '50% ' + (OY - 14) / GH * 100 + '%'; cv.style.transform = turn; }
    if (ts - drawn < 70) return; drawn = ts; const o = Object.assign({}, cat.o);
    if (!o.look && !o.eyes && (cat.pose === 'sit' || cat.pose === 'loaf') && ts - mouse.t < 6000) { const m = ptr(), d = (m.x - cat.x) * (cat.flip ? -1 : 1); o.look = d > 60 ? 1 : d < -60 ? -1 : 0; } // he is watching you
    if (!o.eyes && (ts % 4300) < 130) o.eyes = 'shut';
    const p = Math.floor(cat.p * 12) / 12, key = [cat.pose, p, cat.flip, JSON.stringify(o), JSON.stringify(cat.marks)].join(); if (key === lastLook) return; lastLook = key; draw(g, cat.pose, p, o, cat.flip, cat.marks); };

  const live = async () => { await wait(0.1); let next = enter; for (;;) { try { const f = forced || next; forced = null; next = null; layer('front'); cat.sink = 0; cat.spin = 0; await f(); } catch (e) { if (e !== STOP) { console.warn('nero tripped:', e); cat.on = null; await wait(1).catch(() => {}); } } if (!cat.on && !forced) next = () => drop(); else next = forced ? null : choose(); } };

  const hit = (e) => { const o = stage.getBoundingClientRect(), x = e.clientX - o.left - cat.x, y = e.clientY - o.top - cat.y; const tall = cat.pose === 'curl' || cat.pose === 'loaf' ? 22 : 34; return cat.layer === 'front' && Math.abs(x) < 16 * PX && (cat.pose === 'hang' ? y > 0 && y < 36 * PX : y < 4 && y > -tall * PX); };
  addEventListener('pointermove', (e) => { if (mouse.x > -999) mouse.run += Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y); mouse.x = e.clientX; mouse.y = e.clientY; mouse.t = mouse.moved = performance.now(); mouse.fine = e.pointerType === 'mouse'; }, { passive: true });
  addEventListener('scroll', () => { mouse.t = performance.now(); }, { passive: true });
  document.addEventListener('click', (e) => { if (held || still || !ready) return; mouse.t = performance.now(); if (e.pointerType === 'touch') { mouse.x = e.clientX; mouse.y = e.clientY; mouse.run += 700; }
    if (e.target.closest && e.target.closest(HEAD)) return poked();
    if (e.target.closest && e.target.closest('a, button, input, [role="button"], [role="dialog"]')) return; if (!hit(e)) return; // links and buttons always win over the cat
    if (cat.asleep) { if (!cat.poked) { cat.poked = performance.now() + 2200; quip('poke'); } else { cat.asleep = false; interrupt(ACTS.pet); } } else interrupt(ACTS.pet); });

  // his bed is part of the furniture: there from the first moment, and it moves with the computer
  const furnish = () => { requestAnimationFrame(furnish); stage = HOME.firstElementChild || stage; if (stage) placeBed(); }; furnish();

  const begin = () => { stage = HOME.firstElementChild; if (!stage || introOn()) return setTimeout(begin, 300); const first = $('.vh-grow') && !still ? 5600 : 900;
    setTimeout(async () => { try { await document.fonts.ready; } catch (e) {} if (introOn()) return begin(); born = performance.now(); layer('front'); ready = true; held = true;
      if (still) { const p = bed.ok() ? bed : perches().find((q) => q.kind === 'panel' || q.kind === 'logo'); if (p) { const r = p.range(); cat.x = r[0] + 1; setOn(p); act('curl', {}, 0); } requestAnimationFrame(frame); return; } // calm version: he sleeps
      requestAnimationFrame(frame); live(); }, first); };
  const go = (n) => () => { if (ready && !still) interrupt(ACTS[n]); };
  ['nap', 'chase', 'climb', 'hang', 'hide', 'glass', 'type', 'roam', 'pet', 'sneeze', 'hairball', 'peek', 'stare', 'slide', 'biscuits', 'freeze', 'disguise', 'warpaint', 'claimed', 'mosaic', 'highking', 'cards', 'wonkru'].forEach((n) => { window.nero[n] = go(n); }); window.nero.muse = () => human.muse(); window.nero.say = (t) => say(String(t)); window.nero.where = () => ({ x: cat.x, y: cat.y, pose: cat.pose, on: cat.on && cat.on.kind, layer: cat.layer, asleep: cat.asleep, duo: human.busy });
  begin();
})();
