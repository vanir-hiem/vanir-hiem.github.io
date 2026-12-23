/* The song player in Art > Music. The page draws the rows (.vh-track); this plays them: one song at a time, on to the next at the end,
   and quiet once the EP is closed. */
(function () {
  'use strict';
  const au = new Audio(); au.preload = 'none';
  let row = null, held = false;
  const mmss = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  const part = (r, q) => r.querySelector(q);
  const bar = (r, f) => { const s = part(r, '.vh-seek'); s.value = Math.round(f * 1000); s.style.setProperty('--p', f * 100 + '%'); };
  const time = (r, text) => { const e = part(r, '.vh-time'); if (!e.dataset.len) e.dataset.len = e.textContent; e.textContent = text || e.dataset.len; };
  const face = () => { document.querySelectorAll('.vh-track').forEach((r) => { const on = r === row && !au.paused; r.classList.toggle('on', on); part(r, '.vh-play').setAttribute('aria-label', (on ? 'Pause ' : 'Play ') + r.dataset.title); }); };
  const load = (r) => { if (row === r) return; if (row && row.isConnected) { bar(row, 0); time(row); } row = r; au.src = r.dataset.src; };
  const play = (r) => { load(r); au.play().catch((e) => { if (e.name !== 'AbortError' && row === r) time(r, 'can\u2019t play'); }); };
  const seek = (r, f) => { const go = () => { if (row === r) { au.currentTime = f * au.duration; tick(); } }; load(r); if (au.duration) go(); else { au.addEventListener('loadedmetadata', go, { once: true }); au.load(); } };
  const tick = () => { if (!row || held || !au.duration) return; bar(row, au.currentTime / au.duration); time(row, mmss(au.currentTime) + ' / ' + mmss(au.duration)); };

  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('.vh-play'); if (!b) return; const r = b.closest('.vh-track'); if (r === row && !au.paused) au.pause(); else play(r); }, true); // on the way down: a pop-up keeps its clicks to itself
  document.addEventListener('input', (e) => { if (e.target.matches('.vh-seek')) { held = true; bar(e.target.closest('.vh-track'), e.target.value / 1000); } });
  document.addEventListener('change', (e) => { if (e.target.matches('.vh-seek')) { held = false; seek(e.target.closest('.vh-track'), e.target.value / 1000); } });
  // the pop-up's arrow keys flip pictures; on the slider they belong to the slider
  document.addEventListener('keydown', (e) => { if (e.target.matches && e.target.matches('.vh-seek') && /^Arrow/.test(e.key)) e.stopPropagation(); });
  ['play', 'pause'].forEach((n) => au.addEventListener(n, face)); au.addEventListener('timeupdate', tick);
  au.addEventListener('ended', () => { const n = row && row.nextElementSibling; if (n && n.matches('.vh-track')) play(n); else if (row) { bar(row, 0); time(row); face(); } });
  new MutationObserver(() => { if (row && !row.isConnected) { au.pause(); au.removeAttribute('src'); au.load(); row = null; } }).observe(document.body, { childList: true, subtree: true });
})();
