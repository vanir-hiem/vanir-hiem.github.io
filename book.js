/* The booking form on book.html. Edit SERVICES to change what people can pick.
   KEY is the form's Web3Forms access key. It is meant to be public: it only lets the form send to the inbox it was made for. */
(function () {
  'use strict';
  const KEY = '0b7a3a67-b7e0-43a6-8b5b-c29853785154';
  const SERVICES = [ // [name, small line under it, price]
    ['DJ LOGOS + VISUALS', 'made in Blender', '$25'],
    ['MEDIA DIGITIZATION', 'DVDs and CDs', '$25 per hour'],
    ['TV FACELIFT', 'a clean, ad-free OS installed on your TV', '$25-100'],
    ['RUNESCAPE THUMBNAILS', 'for YouTube, made in Blender', '$15'],
    ['SOMETHING ELSE', 'tell me below', 'price varies']
  ];
  const COLORS = ['#ff3b3b', '#ff9f1c', '#ffff3b', '#3bff6b', '#3bd5ff', '#b06bff', '#ff6bd5'];
  const DISCORD = 'https://discord.gg/VSBN2dfMnp';

  const start = () => {
    const $ = (q) => document.querySelector(q), form = $('#bk'); if (!form) return void setTimeout(start, 30);
    const status = $('#bk-status'), send = form.querySelector('.bk-send'), done = $('#bk-done'), opened = Date.now();
    SERVICES.forEach(([s, about, price], i) => { const l = document.createElement('label'), b = document.createElement('input'), t = document.createElement('span'), d = document.createElement('small'), c = document.createElement('b');
      b.type = 'checkbox'; b.name = 'service'; b.value = s; t.textContent = s; d.textContent = about; c.textContent = price; t.append(c, d); l.style.setProperty('--c', COLORS[i % COLORS.length]); l.append(b, t); $('#bk-services').append(l); });
    const now = new Date(); form.date.min = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

    const picked = () => [...form.querySelectorAll('[name=service]:checked')].map((b) => b.value);
    const CHECK = {
      name: () => form.elements.name.value.trim() ? '' : 'What should I call you?',
      email: () => form.email.value.trim() && form.email.checkValidity() ? '' : 'I need a working email so I can reply.',
      service: () => picked().length ? '' : 'Pick at least one.',
      date: () => form.date.validity.badInput ? 'That date isn\u2019t complete.' : form.date.validity.rangeUnderflow ? 'That date has already passed.' : '',
      details: () => form.details.value.trim() ? '' : 'Tell me a little about what you have in mind.'
    };
    const show = (k) => { const m = CHECK[k](), p = $('#bk-' + k + '-e'), el = $('#bk-' + k); p.textContent = m; p.hidden = !m; if (el) el.setAttribute('aria-invalid', m ? 'true' : 'false'); return !m; };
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
