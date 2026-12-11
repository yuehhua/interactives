// Shared helpers for concept explorers: pages with no code editor, only pictures to play with and
// predict-then-reveal checkpoints. A page loads i18n.js, its lesson.js (window.LESSON, kind 'explorer'),
// lesson.zh.js (window.LESSON_ZH), this file, then its own explore.js, which calls EX.step(...) for each part.
(() => {
  const L = window.LESSON, ZH = window.LESSON_ZH || {};
  const zh = () => I18N.lang === 'zh';
  const store = {
    get(k) { try { return localStorage.getItem('dsa-int:v1:' + k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem('dsa-int:v1:' + k, v); } catch {} },
  };
  // UI string: Chinese overlay first, English otherwise; a string may be a function of arguments.
  const S = (k, ...a) => {
    const v = (zh() && ZH.strings && ZH.strings[k] !== undefined) ? ZH.strings[k] : L.strings[k];
    if (v === undefined) throw new Error(`missing string "${k}" in ${L.id}/lesson.js`);
    return typeof v === 'function' ? v(...a) : v;
  };
  const el = (tag, cls, ...kids) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    for (const k of kids) if (k !== null && k !== undefined) n.append(k instanceof Node ? k : document.createTextNode(String(k)));
    return n;
  };
  const html = (tag, cls, markup) => { const n = el(tag, cls); n.innerHTML = markup; return n; };
  const NS = 'http://www.w3.org/2000/svg';
  const svg = (tag, attrs, text) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs || {}) n.setAttribute(k, attrs[k]);
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const hex = (n, w = 4) => '0x' + n.toString(16).toUpperCase().padStart(w, '0');

  const key = (cp) => `${L.id}:${cp}:passed`;
  const passed = (cp) => store.get(key(cp)) === '1';
  const levelTitle = (i) => (zh() && ZH.levels && ZH.levels[i] && ZH.levels[i].title) || L.levels[i].title;

  function head() {
    document.getElementById('topic').textContent = (zh() && ZH.topic) || L.topic;
    const t = (zh() && ZH.title) || L.title;
    document.getElementById('title').textContent = t;
    document.getElementById('intro').innerHTML = (zh() && ZH.intro) || L.intro;
    document.title = t + ' · ' + I18N.t('siteTitle');
  }
  function renderNav() {
    const nav = document.getElementById('levels'); nav.innerHTML = '';
    L.levels.forEach((lv, i) => {
      const a = el('a', 'navchip' + (passed(lv.id) ? ' done' : ''), `${passed(lv.id) ? '✓ ' : ''}${i + 1}. ${levelTitle(i)}`);
      a.href = '#' + lv.id; nav.append(a);
    });
  }

  // A checkpoint question: pick an option; a right answer marks the checkpoint passed (the gallery counts it).
  function quiz(box, cp, q) {
    const wrap = el('div', 'quiz');
    wrap.append(html('p', 'qtext', `<b>${S('predict')}</b> ${q.q}`));
    const opts = el('div', 'qopts'), out = el('div', 'qout');
    q.options.forEach((o, i) => {
      const b = el('button', 'btn'); b.type = 'button'; b.innerHTML = o;
      b.onclick = () => {
        opts.querySelectorAll('button').forEach((x) => x.classList.remove('right', 'wrong'));
        const good = i === q.answer;
        b.classList.add(good ? 'right' : 'wrong');
        out.innerHTML = `<b class="${good ? 'ok' : 'no'}">${good ? S('right') : S('notQuite')}</b> ${good ? q.why : (q.hint || q.why)}`;
        if (good) { store.set(key(cp), '1'); renderNav(); }
      };
      opts.append(b);
    });
    wrap.append(opts, out); box.append(wrap);
  }

  // One part of the page: a card with a heading, a short lead, the interactive area, then the checkpoint.
  function step(i, build, q) {
    const lv = L.levels[i];
    const card = el('section', 'card xstep'); card.id = lv.id;
    card.append(el('h2', '', `${i + 1}. ${levelTitle(i)}`));
    const area = el('div', 'xarea'); card.append(area);
    build(area);
    if (q) quiz(card, lv.id, q());
    document.getElementById('app').append(card);
  }

  // Press and drag across cells: pick(cell) fires for each new cell under the pointer (mouse and touch).
  function scrub(root, sel, pick) {
    root.classList.add('scrub');
    let on = false, last = null;
    const at = (e) => {
      const t = document.elementFromPoint(e.clientX, e.clientY), c = t && t.closest(sel);
      if (c && root.contains(c) && c !== last) { last = c; pick(c); }
    };
    root.addEventListener('pointerdown', (e) => { on = true; last = null; at(e); e.preventDefault(); });
    window.addEventListener('pointermove', (e) => { if (on) at(e); });
    window.addEventListener('pointerup', () => { on = false; });
  }
  // Drag a token to a target. payloadOf(el) says what is dragged (null: not draggable);
  // hover(target|null, payload) previews, drop(target, payload) commits, tap(el) handles a press without a drag.
  function drag(root, startSel, payloadOf, targetSel, { hover, drop, tap, label }) {
    root.addEventListener('pointerdown', (e) => {
      const src = e.target.closest(startSel); if (!src || !root.contains(src)) return;
      const pl = payloadOf(src); if (pl === null || pl === undefined) return;
      e.preventDefault();
      const x0 = e.clientX, y0 = e.clientY; let ghost = null, tgt = null;
      const move = (ev) => {
        if (!ghost) {
          if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 5) return;
          ghost = el('div', 'ghost', label ? label(pl) : src.textContent); document.body.append(ghost);
        }
        ghost.style.left = ev.clientX + 8 + 'px'; ghost.style.top = ev.clientY + 8 + 'px';
        if (ev.clientY < 24) window.scrollBy(0, -14); else if (ev.clientY > innerHeight - 24) window.scrollBy(0, 14);   // reach far targets on small screens
        const t = document.elementFromPoint(ev.clientX, ev.clientY), c = t && t.closest(targetSel);
        if (c !== tgt) { tgt = c; hover(c, pl); }
      };
      const up = () => {
        window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
        if (!ghost) { if (tap) tap(src); return; }
        ghost.remove(); hover(null, pl); if (tgt) drop(tgt, pl);
      };
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    });
  }
  // Drag horizontally across the chart inside box (redrawn freely). The chart's svg carries its plot range
  // in data-x0 / data-x1 (viewBox units); pick gets the pointer's fraction 0..1 of that range. Attach once per box.
  function scrubX(box, pick) {
    box.classList.add('scrub');
    let on = false;
    const at = (e) => {
      const g = box.querySelector('svg'); if (!g) return;
      const r = g.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * g.viewBox.baseVal.width;
      const x0 = Number(g.dataset.x0), x1 = Number(g.dataset.x1);
      pick(Math.max(0, Math.min(1, (x - x0) / (x1 - x0))));
    };
    box.addEventListener('pointerdown', (e) => { on = true; at(e); e.preventDefault(); });
    window.addEventListener('pointermove', (e) => { if (on) at(e); });
    window.addEventListener('pointerup', () => { on = false; });
  }
  // Width for a chart drawn 1:1 in the page, so its labels keep their real size on phones.
  const chartWidth = () => Math.max(280, Math.min(640, document.getElementById('app').clientWidth - 40));

  head(); renderNav();
  window.EX = { L, S, el, html, svg, hex, step, zh, store, scrub, drag, scrubX, chartWidth };
})();
