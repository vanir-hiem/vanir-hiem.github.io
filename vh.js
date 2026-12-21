/* vanir.heim page runtime: turns a page's <template> (with {{holes}}, sc-if and sc-for) and its Component class into a live React page.
   Each page carries a desktop and a phone version; the screen width picks one, and crossing the line reloads the page. */
(function () {
  'use strict';
  const h = React.createElement;
  const PHONE = '(max-width: 700px)';

  // template -> a small tree, parsed once
  const HOLE = /\{\{\s*([\w$.]+)\s*\}\}/g;
  const parts = (s) => { const out = []; let i = 0, m; HOLE.lastIndex = 0; while ((m = HOLE.exec(s))) { if (m.index > i) out.push(s.slice(i, m.index)); out.push({ p: m[1] }); i = m.index + m[0].length; } if (i < s.length) out.push(s.slice(i)); return out; };
  const single = (s) => { const m = /^\s*\{\{\s*([\w$.]+)\s*\}\}\s*$/.exec(s); return m ? m[1] : null; };
  const parse = (node) => {
    if (node.nodeType === 3) return node.nodeValue.includes('{{') ? { t: parts(node.nodeValue) } : { s: node.nodeValue };
    if (node.nodeType !== 1) return null;
    const tag = node.tagName.toLowerCase(), kids = [...node.childNodes].map(parse).filter(Boolean);
    if (tag === 'sc-if') return { iff: single(node.getAttribute('value') || ''), kids };
    if (tag === 'sc-for') return { each: single(node.getAttribute('list') || ''), as: node.getAttribute('as') || 'item', kids };
    const attrs = [];
    for (const a of node.attributes) { if (a.name.startsWith('hint-placeholder')) continue; attrs.push({ n: a.name, one: single(a.value), v: a.value.includes('{{') ? parts(a.value) : a.value }); }
    return { tag: node.namespaceURI === 'http://www.w3.org/2000/svg' ? node.tagName : tag, attrs, kids };
  };

  // render
  const look = (path, scope) => { const ks = path.split('.'); let v; let found = false;
    for (let i = scope.length - 1; i >= 0; i--) if (ks[0] in scope[i]) { v = scope[i][ks[0]]; found = true; break; }
    if (!found) return undefined; for (let i = 1; i < ks.length && v != null; i++) v = v[ks[i]]; return v; };
  const str = (ps, scope) => typeof ps === 'string' ? ps : ps.map((x) => typeof x === 'string' ? x : (look(x.p, scope) ?? '')).join('');
  const css = (s) => { const o = {}; s.split(/;(?![^(]*\))/).forEach((d) => { const i = d.indexOf(':'); if (i < 0) return; const k = d.slice(0, i).trim(), v = d.slice(i + 1).trim(); if (!k) return;
    o[k.startsWith('--') ? k : k.replace(/-([a-z])/g, (_, c) => c.toUpperCase()).replace(/^Ms/, 'ms')] = v; }); return o; };
  const EVT = { onclick: 'onClick', oninput: 'onInput', onchange: 'onChange', onkeydown: 'onKeyDown', onpointerdown: 'onPointerDown', onpointermove: 'onPointerMove', onpointerup: 'onPointerUp', onmouseenter: 'onMouseEnter', onmouseleave: 'onMouseLeave', onscroll: 'onScroll' };
  const NAME = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', autoplay: 'autoPlay', playsinline: 'playsInline', crossorigin: 'crossOrigin', srcset: 'srcSet', colspan: 'colSpan', rowspan: 'rowSpan', maxlength: 'maxLength', contenteditable: 'contentEditable', spellcheck: 'spellCheck', 'xlink:href': 'xlinkHref' };
  const BOOL = { autoPlay: 1, muted: 1, loop: 1, playsInline: 1, controls: 1, disabled: 1, hidden: 1, open: 1, checked: 1, readOnly: 1, required: 1 };
  const build = (n, scope, key) => {
    if (n.s !== undefined) return n.s;
    if (n.t) return str(n.t, scope);
    if (n.iff !== undefined) return look(n.iff, scope) ? h(React.Fragment, { key }, n.kids.map((k, i) => build(k, scope, i))) : null;
    if (n.each !== undefined) { const L = look(n.each, scope) || []; return h(React.Fragment, { key }, L.map((it, j) => h(React.Fragment, { key: j }, n.kids.map((k, i) => build(k, scope.concat({ [n.as]: it }), i))))); }
    const props = { key };
    for (const a of n.attrs) {
      let v = a.one ? look(a.one, scope) : str(a.v, scope);
      const lo = a.n.toLowerCase();
      if (EVT[lo]) { if (typeof v === 'function') props[EVT[lo]] = v; continue; }
      if (lo === 'ref') { if (typeof v === 'function') props.ref = v; continue; }
      if (lo === 'style') { props.style = css(String(v ?? '')); continue; }
      const nm = NAME[lo] || a.n;
      if (BOOL[nm]) { props[nm] = v !== false && v !== 'false'; continue; }
      if (nm === 'value' && (n.tag === 'input' || n.tag === 'textarea' || n.tag === 'select')) { props.defaultValue = v; continue; }
      if (v === undefined || v === null || v === false) continue;
      props[nm] = v === true ? '' : v;
    }
    if (n.tag === 'video') { const r = props.ref; props.ref = (el) => { if (el) { el.muted = !!props.muted; if (props.autoPlay) el.play && el.play().catch(() => {}); } if (typeof r === 'function') r(el); }; }
    return h(n.tag, props, ...n.kids.map((k, i) => build(k, scope, i)));
  };

  // pick the version for this screen
  const phone = matchMedia(PHONE).matches, want = phone ? 'phone' : 'desk';
  const tpl = document.querySelector('template[data-variant="' + want + '"]') || document.querySelector('template[data-variant]');
  const code = document.querySelector('script[type="text/x-dc"][data-variant="' + tpl.dataset.variant + '"]');
  const frag = tpl.content.cloneNode(true), root = frag.querySelector('x-dc') || frag;
  const helmet = root.querySelector('helmet');
  if (helmet) { [...helmet.childNodes].forEach((c) => { if (c.nodeType === 1) document.head.appendChild(c.cloneNode(true)); }); helmet.remove(); }
  const tree = [...root.childNodes].map(parse).filter(Boolean);

  class DCLogic extends React.Component {
    render() { const vals = (this.renderVals && this.renderVals()) || {}; return h(React.Fragment, null, tree.map((n, i) => build(n, [vals], i))); }
  }
  const Component = new Function('DCLogic', 'React', code.textContent + '\n;return Component;')(DCLogic, React);
  const mount = document.createElement('div'); mount.id = 'vh-root'; document.body.appendChild(mount);
  ReactDOM.createRoot(mount).render(h(Component));
  matchMedia(PHONE).addEventListener('change', (e) => { if (e.matches !== phone) location.reload(); });
})();
