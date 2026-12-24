/* The booking form on book.html. Edit SERVICES to change what people can pick.
   KEY is the form's Web3Forms access key. It is meant to be public: it only lets the form send to the inbox it was made for. */
(function () {
  'use strict';
  const KEY = '0b7a3a67-b7e0-43a6-8b5b-c29853785154';
  const SERVICES = [ // [name, small line under it, price, sample clip in media/ (without .mp4), what the sample is]
    ['DJ LOGOS + VISUALS', 'made in Blender', '$25', 'sample-dj-logo', 'my own DJ logo'],
    ['RUNESCAPE THUMBNAILS', 'for YouTube, made in Blender', '$15', 'sample-osrs-fp', 'a Runescape scene I made'],
    ['MEDIA DIGITIZATION', 'DVDs and CDs', '$25 per hour'],
    ['TV FACELIFT', 'a clean, ad-free OS installed on your TV', '$25-100'],
    ['SOMETHING ELSE', 'tell me below', 'price varies']
  ];
  const COLORS = ['#ff3b3b', '#ff9f1c', '#ffff3b', '#3bff6b', '#3bd5ff', '#b06bff', '#ff6bd5'];
  const DISCORD = 'https://discord.gg/VSBN2dfMnp';

  // the moving rainbow behind the form, the same one as the home page's box
  const flow = (c, still) => {
    const pal = []; for (let i = 0; i < 14; i++) { const k = (n) => (n + i / 14 * 12) % 12, f = (n) => (0.36 - 0.36 * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))) * 255 | 0; pal.push([f(0), f(8), f(4)]); }
    let last = -99;
    const draw = (now) => {
      if (!c.isConnected) return; if (!still) requestAnimationFrame(draw); if (!still && now - last < 70) return; last = now;
      const w = Math.max(8, Math.ceil(c.clientWidth / 10)), h = Math.max(8, Math.ceil(c.clientHeight / 10)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      const g = c.getContext('2d', { willReadFrequently: true }), img = g.createImageData(w, h), d = img.data, t = still ? 0 : now / 1000;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const v = Math.sin(x * 0.11 + t * 1.1) + Math.sin(y * 0.17 - t * 1.4) + Math.sin((x + y) * 0.07 + t * 0.8) + Math.sin(Math.hypot(x - w / 2, y - h / 2) * 0.12 - t * 1.6);
        const p = pal[((Math.floor((v + 4) * 2.2 + t * 2 + x * 0.04) % 14) + 14) % 14], o = (y * w + x) * 4; d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255; }
      g.putImageData(img, 0, 0);
    };
    requestAnimationFrame(draw); if (still && window.ResizeObserver) new ResizeObserver(() => draw(0)).observe(c);
  };

  const start = () => {
    const $ = (q) => document.querySelector(q), form = $('#bk'); if (!form) return void setTimeout(start, 30);
    const status = $('#bk-status'), send = form.querySelector('.bk-send'), done = $('#bk-done'), opened = Date.now();
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
    const TICK = '<svg viewBox="0 0 11 11" width="44" height="44" shape-rendering="crispEdges"><path fill="#000" d="M2 0h7v1h1v1h1v7h-1v1h-1v1h-7v-1h-1v-1h-1v-7h1v-1h1z"/><path fill="#3bff6b" d="M2 1h7v1h1v7h-1v1h-7v-1h-1v-7h1z"/><path fill="#000" d="M8 3h1v2h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-2h1v1h1v1h1v-1h1v-1h1v-1h1z"/></svg>';
    SERVICES.forEach(([s, about, price, clip, what], i) => {
      const card = el('label', 'bk-card' + (clip ? ' big' : '')), box = el('input'), tile = el('div', 'vh-tile'), pad = el('div'), p = el('p', 'bk-out'), tick = el('span', 'bk-tick');
      box.type = 'checkbox'; box.name = 'service'; box.value = s; card.style.setProperty('--c', COLORS[i % COLORS.length]);
      pad.append(el('span', '', s)); tile.append(pad); card.append(box, tile);
      if (clip) { const t2 = el('div', 'vh-tile'), pic = el('div', 'bk-pic'), v = el(still ? 'img' : 'video');
        if (still) { v.src = 'media/' + clip + '.jpg'; v.alt = ''; } else { v.muted = v.loop = v.autoplay = v.playsInline = true; v.poster = 'media/' + clip + '.jpg'; v.src = 'media/' + clip + '.mp4'; v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1; }
        pic.append(v); t2.append(pic); card.append(t2); }
      p.append(el('b', '', price), about); if (clip) p.append(el('i', '', 'sample: ' + what));
      tick.innerHTML = TICK; tick.setAttribute('aria-hidden', 'true'); card.append(p, tick); $('#bk-services').append(card); });
    flow($('#apps canvas.vh-flow'), still);
    const now = new Date(); form.date.min = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

    const picked = () => [...form.querySelectorAll('[name=service]:checked')].map((b) => b.value);
    const CHECK = {
      service: () => picked().length ? '' : 'Pick at least one.',
      name: () => form.elements.name.value.trim() ? '' : 'What should I call you?',
      email: () => form.email.value.trim() && form.email.checkValidity() ? '' : 'I need a working email so I can reply.',
      date: () => form.date.validity.badInput ? 'That date isn\u2019t complete.' : form.date.validity.rangeUnderflow ? 'That date has already passed.' : '',
      details: () => form.details.value.trim() ? '' : 'Tell me a little about what you have in mind.'
    };
    const show = (k) => { const m = CHECK[k](), p = $('#bk-' + k + '-e'), f = $('#bk-' + k); p.textContent = m; p.hidden = !m; if (f) f.setAttribute('aria-invalid', m ? 'true' : 'false'); return !m; };
    // a complaint goes away as soon as it is fixed
    form.addEventListener('input', (e) => { const k = e.target.name; if (CHECK[k] && !$('#bk-' + k + '-e').hidden) show(k); });

    const say = (text, link) => { status.textContent = text; if (link) { const a = document.createElement('a'); a.href = DISCORD; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'message me on Discord'; status.append(' You can also ', a, '.'); } };
    const finish = () => { form.reset(); say(''); form.hidden = true; done.hidden = false; done.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); };
    $('#bk-again').addEventListener('click', () => { done.hidden = true; form.hidden = false; form.elements.name.focus(); });

    form.addEventListener('submit', async (e) => {
      e.preventDefault(); if (send.disabled) return;
      const bad = Object.keys(CHECK).filter((k) => !show(k));
      if (bad.length) { say(''); (bad[0] === 'service' ? form.querySelector('[name=service]') : $('#bk-' + bad[0])).focus(); return; }
      if (form.botcheck.checked || Date.now() - opened < 2500) return finish(); // only a bot is that quick, or ticks a box nobody can see
      if (!KEY) return say('Bookings aren\u2019t open just yet.', true);
      send.disabled = true; say('sending\u2026');
      const v = (n) => form.elements[n].value.trim(), stop = new AbortController(), timer = setTimeout(() => stop.abort(), 20000);
      try {
        const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', signal: stop.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ access_key: KEY, subject: 'Booking request: ' + picked().join(', ') + ' (' + v('name') + ')', from_name: 'vanir.heim bookings', name: v('name'), email: v('email'), services: picked().join(', '), date: v('date') || 'not given', budget: v('budget') || 'not given', message: v('details') }) });
        const j = await r.json(); if (!r.ok || !j.success) throw new Error(j.message || r.status);
        finish();
      } catch (err) { console.warn('booking form:', err); say('That didn\u2019t send. Your answers are still here, so try again in a minute.', true); }
      clearTimeout(timer); send.disabled = false;
    });
  };
  start();
})();
