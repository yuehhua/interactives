// Why structure matters: (1) a loose bag costs one check per item, (2) labelled pouches (an index) cost
// n steps once and then 1 step per lookup, (3) when the up-front cost pays off.
(() => {
  const { S, el, html, step, drag } = EX;
  const ITEMS = S('items'), CHARGER = ITEMS[3];
  // One picture per item, in the same order as the item names (shared by both languages).
  const ICONS = ['📘', '🧦', '🪥', '🔌', '📷', '🧢', '👕', '👖', '🛁', '🧴', '☂️', '📖', '🎧', '👛', '🔑',
    '👓', '🧼', '⌚', '🩳', '🩴', '🧥', '🧣', '🍪', '🥤', '📓', '🖊️', '💊', '🎫', '🔋', '💻'];
  const icon = (x) => ICONS[ITEMS.indexOf(x)];
  // An item as an object: its picture with its name under it.
  const thing = (cls, x, ...extra) => el('div', 'bitem ' + cls, ...extra, el('span', 'ico', icon(x)), el('span', 'nm', x));
  const ghostOf = (x, prefix = '') => el('span', '', el('span', 'gico', icon(x)), ' ' + prefix + x);
  const shuffled = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------------------------------------------------------------- 1. the loose bag
  step(0, (box) => {
    let bag = ITEMS.slice(), scanAt = -1, timer = null;
    box.append(html('p', 'lead', S('scanLead')));
    const row = el('div', 'xrow');
    const btn = (label, f) => { const b = el('button', 'btn', label); b.type = 'button'; b.onclick = f; row.append(b); return b; };
    btn(S('search'), () => {
      clearInterval(timer); scanAt = 0; draw();
      timer = setInterval(() => { if (bag[scanAt] === CHARGER) { clearInterval(timer); timer = null; draw(); return; } scanAt++; draw(); }, 90);
    });
    btn(S('shuffle'), () => { stop(); bag = shuffled(bag); draw(); });
    btn(S('worst'), () => { stop(); bag = bag.filter((x) => x !== CHARGER).concat(CHARGER); draw(); });
    const stop = () => { clearInterval(timer); timer = null; scanAt = -1; };
    const grid = el('div', 'bag'), out = el('p', 'facts');
    box.append(row, el('p', 'hint', S('dragCharger')), grid, out, el('p', 'stat', S('scanNote')));
    drag(grid, '.bitem', (c) => (c.dataset.x === CHARGER ? {} : null), '.bitem', {
      label: () => ghostOf(CHARGER),
      hover: (c) => grid.querySelectorAll('.bitem').forEach((x) => x.classList.toggle('drop', x === c)),
      drop: (c) => { stop(); const to = Number(c.dataset.k); bag = bag.filter((x) => x !== CHARGER); bag.splice(to, 0, CHARGER); draw(); },
    });
    function draw() {
      grid.innerHTML = '';
      const pos = bag.indexOf(CHARGER);
      bag.forEach((x, k) => {
        const checked = scanAt >= 0 && k <= scanAt;
        const c = thing((x === CHARGER ? 'target' : '') + (checked ? ' seen' : '') + (k === scanAt ? ' now' : ''), x, el('span', 'ad', k + 1));
        c.dataset.k = k; c.dataset.x = x; grid.append(c);
      });
      out.innerHTML = timer ? S('checking', scanAt + 1) : S('checks', pos + 1, bag.length);
    }
    draw();
  }, () => ({ q: S('q1'), options: ['1', '1,500', '3,000'], answer: 2, why: S('w1') }));

  // ---------------------------------------------------------------- 2. labelled pouches: an index
  step(1, (box) => {
    const SIX = [ITEMS[0], ITEMS[1], ITEMS[2], ITEMS[3], ITEMS[4], ITEMS[5]];
    const LABELS = SIX.slice().sort((a, b) => a.localeCompare(b));
    let loose, order, placed, query, msg, found;
    const reset = () => { loose = shuffled(SIX); order = loose.slice(); placed = new Set(); query = null; msg = ''; found = null; };
    box.append(html('p', 'lead', S('idxLead')));
    const rb = el('button', 'btn', S('resetIdx')); rb.type = 'button'; rb.onclick = () => { reset(); draw(); };
    const looseBox = el('div', 'bag'), pouches = el('div', 'pouches'), out = el('p', 'facts');
    box.append(el('div', 'xrow', rb), el('p', 'stat', S('looseTitle')), looseBox, el('p', 'stat', S('pouchesTitle')), pouches, out);
    const hl = (c) => pouches.querySelectorAll('.pouch').forEach((p) => p.classList.toggle('drop', p === c));
    drag(looseBox, '.bitem', (c) => ({ item: c.dataset.x }), '.pouch', {
      label: (pl) => ghostOf(pl.item), hover: hl,
      drop: (p, pl) => {
        if (p.dataset.x !== pl.item) { msg = S('wrongPouch', pl.item, p.dataset.x); return draw(); }
        placed.add(pl.item); loose = loose.filter((x) => x !== pl.item); msg = '';
        if (loose.length === 0) query = SIX[Math.floor(Math.random() * SIX.length)];
        draw();
      },
    });
    drag(looseBox, '.findcard', () => ({ q: query }), '.pouch', {
      label: () => el('span', '', el('span', 'gico', '🔍'), ' ' + S('findCard', query)), hover: hl,
      drop: (p) => { if (p.dataset.x !== query) { msg = S('wrongPouch', query, p.dataset.x); return draw(); } found = query; msg = ''; draw(); },
    });
    function draw() {
      looseBox.innerHTML = '';
      loose.forEach((x) => { const c = thing('grab', x); c.dataset.x = x; looseBox.append(c); });
      if (query) { const f = el('div', 'findcard', el('span', 'ico', '🔍'), el('span', 'nm', S('findCard', query))); f.dataset.q = query; looseBox.append(f); }
      pouches.innerHTML = '';
      for (const x of LABELS) {
        const p = el('div', 'pouch' + (placed.has(x) ? ' full' : '') + (found === x ? ' hit' : ''), el('span', 'lbl', x), el('span', 'in', placed.has(x) ? icon(x) : ''));
        p.dataset.x = x; pouches.append(p);
      }
      if (found) out.innerHTML = S('found', found, order.indexOf(found) + 1);
      else if (msg) out.textContent = msg;
      else out.innerHTML = loose.length ? S('built', placed.size, SIX.length) : S('doneBuild');
    }
    reset(); draw();
  }, () => ({ q: S('q2'), options: [S('q2a'), S('q2b'), S('q2c')], answer: 0, why: S('w2') }));

  // ---------------------------------------------------------------- 3. when does the index pay off?
  step(2, (box) => {
    let n = 30, m = 5;
    box.append(html('p', 'lead', S('payLead')));
    const slider = (label, min, max, st, get, set) => {
      const lab = el('label', '', `${label} = `), out = el('b', '', get()), r = el('input');
      r.type = 'range'; r.min = min; r.max = max; r.step = st; r.value = get();
      r.oninput = () => { set(Number(r.value)); out.textContent = Number(r.value).toLocaleString('en-US'); draw(); };
      lab.append(out); box.append(el('div', 'xrow', lab, r));
    };
    slider(S('bagSize'), 10, 2000, 10, () => n, (v) => { n = v; });
    slider(S('lookups'), 1, 1000, 1, () => m, (v) => { m = v; });
    const ctr = el('div', 'counter'), out = el('p', 'facts');
    box.append(ctr, out, el('p', 'stat', S('payNote')));
    function draw() {
      const a = n * m, b = n + m, top = Math.max(a, b);
      ctr.innerHTML = '';
      const bar = (cls, v) => { const d = el('div', 'cbar' + cls); const f = el('div'); f.style.width = Math.max(0.5, (100 * v) / top) + '%'; d.append(f); return d; };
      ctr.append(el('span', '', S('scanTotal')), bar(' slow', a), el('b', '', a.toLocaleString('en-US')));
      ctr.append(el('span', '', S('idxTotal')), bar('', b), el('b', '', b.toLocaleString('en-US')));
      out.innerHTML = S('totals', a.toLocaleString('en-US'), b.toLocaleString('en-US'));
    }
    draw();
  }, () => ({ q: S('q3'), options: [S('q3a'), S('q3b'), S('q3c')], answer: 0, why: S('w3'), hint: S('h3') }));
})();
