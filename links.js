/* Gives everything that opens on a page its own address (index.html#apps/writer, suite.html#writer), so the browser's Back button
   steps back through the site and any item can be linked to. The address is the truth: clicks change it, and the page follows it. */
(function () {
  'use strict';
  const VIEW = { suite: 'apps', mods: 'mods', projects: 'projects', portfolio: 'art', art3d: '3d', music: 'music', videos: 'videos', photos: 'photos', pc2: 'planet-coaster-2', pz2: 'planet-zoo-2' };
  const ITEM = { hood: 'core-ui', fpe: 'fp-enhanced', djp: 'graphics', vsco: 'vsco-days', fauxpas: 'faux-pas', fleshpit: 'flesh-pit' };
  const back = (map, slug) => Object.keys(map).find((k) => map[k] === slug);

  // home: true for index.html, where items sit inside a view; false for the pages that hold one view
  window.vhLinks = (SUITE, home) => {
    const title = document.title;
    const parse = () => {
      const p = decodeURIComponent(location.hash.slice(1)).split('/'), view = home ? back(VIEW, p[0]) || 'home' : 'home', slug = home ? p[1] : p[0];
      const key = slug && (back(ITEM, slug) || slug);
      return { view, open: (!home || view !== 'home') && key && Object.prototype.hasOwnProperty.call(SUITE, key) ? key : null };
    };
    const address = (view, open) => { const s = [home && view !== 'home' ? VIEW[view] : '', open ? ITEM[open] || open : ''].filter(Boolean).join('/'); return s ? '#' + s : ''; };
    const name = (to) => { document.title = to.open ? SUITE[to.open].name + ' \u00b7 vanir.heim' : title; };
    const safe = () => { try { return parse(); } catch (e) { return { view: 'home', open: null }; } }; // a mangled address just opens the page
    let show = () => {};
    const route = () => { const to = safe(); name(to); show(to); };
    window.addEventListener('popstate', route);
    return {
      now: safe, address,
      follow: (f) => { show = f; name(safe()); },
      go: (view, open) => {
        const at = safe(), from = address(at.view, at.open), to = address(view, open); if (to === from) return;
        // going back to where this step came from is a real step back, so the history doesn't pile up
        if (history.state && history.state.up === to) return void history.back();
        history.pushState({ up: from }, '', to || location.pathname + location.search); route();
      },
      // someone arrived on a link to one thing: keep the box in sight while the header above it is still growing
      hold: (el) => {
        let on = true; const end = performance.now() + 5000, stop = () => { on = false; };
        ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((t) => window.addEventListener(t, stop, { once: true, passive: true }));
        const tick = () => { if (!on || performance.now() > end) return; const d = el.getBoundingClientRect().top - 20; if (Math.abs(d) > 1) window.scrollBy(0, d); requestAnimationFrame(tick); }; tick();
      }
    };
  };
})();
