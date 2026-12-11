// Growing an array: (1) push into +1 and x2 arrays side by side, (2) chart total copies against n,
// (3) the cost of each push under x2, with its running average (amortized O(1)).
(() => {
  const { S, el, html, svg, hex, step, drag, scrubX, chartWidth } = EX;
  // A growable array, start capacity 1. push() returns how many elements it had to copy.
  const grower = (grow) => ({ n: 0, cap: 1, total: 0, last: 0,
    push() { let c = 0; if (this.n === this.cap) { c = this.n; this.cap = grow(this.cap); } this.n++; this.total += c; this.last = c; return c; } });
  const PLUS = (c) => c + 1, TIMES = (c) => c * 2;
  const legend = (items) => {
    const d = el('div', 'legend');
    for (const [color, label] of items) { const s = el('span', ''); const i = el('i', ''); i.style.background = color; i.style.border = '1px solid var(--line)'; s.append(i, label); d.append(s); }
    return d;
  };

  // An item token to drag, plus a hint; drop handlers are attached by the caller.
  const itemTiles = (hint) => {
    const t = el('div', 'tiles'), tok = el('div', 'tile', el('i'), el('b', '', S('item')));
    tok.style.borderColor = 'var(--warn)'; t.append(tok, el('span', 'hint', hint)); return t;
  };
  // One int slot per cell: index label on top, address below.
  const slot = (cls, top, addr) => el('div', 'byte slot ' + cls, el('span', 'v', top), el('span', 'ad', hex(addr)));

  // ---------------------------------------------------------------- 0. static array: a fixed block
  step(0, (box) => {
    const CAP = 8, BASE = 0x1000;
    let n = 3, msg = '', hov = false;
    box.append(html('p', 'lead', S('stLead')));
    const tiles = itemTiles(S('dragStatic'));
    const rm = el('button', 'btn', S('removeLast')); rm.type = 'button'; rm.onclick = () => { if (n > 0) n--; msg = ''; draw(); };
    tiles.append(rm); box.append(tiles);
    const strip = el('div', 'bytes slots'), out = el('p', 'facts');
    box.append(strip, out, el('p', 'stat', S('stNote')));
    drag(tiles, '.tile', () => ({}), '.slots', {
      label: () => S('item'),
      hover: (c) => { hov = !!c; draw(); },
      drop: () => { if (n < CAP) { n++; msg = ''; } else msg = S('stFull'); draw(); },
    });
    function draw() {
      strip.innerHTML = '';
      for (let k = 0; k < CAP; k++) strip.append(slot((k < n ? 'on' : '') + (hov && k === n ? ' okp' : ''), `a[${k}]`, BASE + 4 * k));
      for (let k = 0; k < 2; k++) strip.append(slot('v1' + ((msg || (hov && n === CAP)) ? ' clash' : ''), k ? '·' : 'int b', BASE + 4 * CAP + 4 * k));
      out.innerHTML = msg || S('stFacts', n, CAP);
    }
    draw();
  }, () => ({ q: S('qs'), options: [S('qsa'), S('qsb'), S('qsc')], answer: 1, why: S('ws'), hint: S('hs') }));

  // ---------------------------------------------------------------- 1. dynamic array: size, capacity, and a block that moves
  step(1, (box) => {
    let size, cap, addr, old, moved;
    const reset = () => { size = 6; cap = 8; addr = 0x1000; old = null; moved = 0; };
    box.append(html('p', 'lead', S('dynLead')));
    const tiles = itemTiles(S('dragDyn'));
    const rb = el('button', 'btn', S('reset')); rb.type = 'button'; rb.onclick = () => { reset(); draw(); };
    tiles.append(rb); box.append(tiles);
    const head = el('div', 'facts'), cur = el('div', 'pol'), prev = el('div', 'pol'), out = el('p', 'facts');
    box.append(head, legend([['var(--focus)', S('legendFull')], ['#fde68a', S('legendCopied')], ['#fecaca', S('legendNew')], ['var(--card)', S('legendFree')]]), cur, prev, out, el('p', 'stat', S('dynNote')));
    drag(tiles, '.tile', () => ({}), '.pol', {
      label: () => S('item'),
      hover: (c) => { cur.classList.toggle('drop', !!c); },
      drop: () => {
        moved = 0;
        if (size === cap) { old = { addr, cap }; addr *= 2; cap *= 2; moved = size; }
        size++; draw();
      },
    });
    const block = (p, title, a, c, filled, cls) => {
      p.innerHTML = ''; p.append(el('h3', '', title));
      const row = el('div', 'bytes slots');
      for (let k = 0; k < c; k++) row.append(slot(k < filled ? cls(k) : '', `[${k}]`, a + 4 * k));
      p.append(row);
    };
    function draw() {
      head.innerHTML = S('dynHead', hex(addr), size, cap);
      block(cur, S('curBlock', hex(addr)), addr, cap, size, (k) => (k === size - 1 ? 'v4' : moved && k < moved ? 'v1' : 'on'));
      prev.hidden = !old;
      if (old) { block(prev, S('oldBlock', hex(old.addr)), old.addr, old.cap, 0, () => ''); prev.classList.add('freed'); }
      out.innerHTML = moved ? S('dynMoved', moved, hex(old.addr), hex(addr)) : S('dynRoom', cap - size);
    }
    reset(); draw();
  }, () => ({ q: S('qd'), options: [S('qda'), S('qdb'), S('qdc')], answer: 1, why: S('wd') }));

  // ---------------------------------------------------------------- 1. push until it is full
  step(2, (box) => {
    let A, B;
    box.append(html('p', 'lead', S('pushLead')));
    const bar = el('div', 'xrow');
    const mk = (label, f) => { const b = el('button', 'btn', label); b.type = 'button'; b.onclick = f; bar.append(b); };
    mk(S('push1'), () => { A.push(); B.push(); draw(); });
    mk(S('push10'), () => { for (let k = 0; k < 10; k++) { A.push(); B.push(); } draw(); });
    mk(S('reset'), () => { reset(); draw(); });
    const tiles = el('div', 'tiles');
    const tok = el('div', 'tile', el('i'), el('b', '', S('item'))); tok.style.borderColor = 'var(--warn)'; tiles.append(tok, el('span', 'hint', S('dragItem')));
    box.append(tiles);
    drag(tiles, '.tile', () => ({}), '.pol', {
      label: () => S('item'),
      hover: (c) => blocks.querySelectorAll('.pol').forEach((p) => p.classList.toggle('drop', p === c)),
      drop: (c) => { (c.dataset.g === 'A' ? A : B).push(); draw(); },
    });
    box.append(bar, legend([['var(--accent)', S('legendFull')], ['var(--chg)', S('legendCopied')], ['var(--warn)', S('legendNew')], ['var(--card)', S('legendFree')]]));
    const blocks = el('div', 'blocks'); box.append(blocks);
    const reset = () => { A = grower(PLUS); B = grower(TIMES); };
    function panel(title, g, id) {
      const p = el('div', 'pol', el('h3', '', title)), arr = el('div', 'arr'), SHOW = 128; p.dataset.g = id;
      for (let k = 0; k < Math.min(g.cap, SHOW); k++) {
        const isNew = g.n > 0 && k === g.n - 1, copied = g.last > 0 && k < g.last;
        arr.append(el('span', isNew ? 'new' : copied ? 'copied' : k < g.n ? 'full' : ''));
      }
      if (g.cap > SHOW) arr.append(el('span', 'stat', S('more', g.cap - SHOW)));
      p.append(arr, html('p', 'stat', S('statLine', g.n, g.cap, g.last, g.total)));
      return p;
    }
    function draw() { blocks.innerHTML = ''; blocks.append(panel(S('plus1'), A, 'A'), panel(S('times2'), B, 'B')); }
    reset(); for (let k = 0; k < 5; k++) { A.push(); B.push(); } draw();
  }, () => ({ q: S('q1'), options: [S('q1a'), S('q1b'), S('q1c')], answer: 0, why: S('w1'), hint: S('h1') }));

  // ---------------------------------------------------------------- 2. count every copy
  // A small line chart: series = [[cls, values]], x from 1..n.
  function chart(series, n, ymax, yfmt, ref, cur) {
    const W = chartWidth(), H = 240, L = 56, R = 12, T = 12, B = 28;
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'data-x0': L, 'data-x1': W - R });
    const X = (x) => L + ((x - 1) / Math.max(1, n - 1)) * (W - L - R), Y = (y) => H - B - (Math.min(y, ymax) / ymax) * (H - T - B);
    for (let k = 0; k <= 4; k++) {
      const y = (ymax * k) / 4;
      s.append(svg('line', { x1: L, x2: W - R, y1: Y(y), y2: Y(y), class: 'gl' }), svg('text', { x: L - 6, y: Y(y) + 4, 'text-anchor': 'end' }, yfmt(y)));
    }
    s.append(svg('line', { x1: L, x2: W - R, y1: H - B, y2: H - B, class: 'ax' }), svg('text', { x: W - R, y: H - 8, 'text-anchor': 'end' }, `n = ${n.toLocaleString('en-US')}`), svg('text', { x: L, y: H - 8 }, 'n = 1'));
    const path = (vals) => vals.map((v, k) => `${k ? 'L' : 'M'}${X(k + 1).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
    if (ref) s.append(svg('path', { d: path(ref), class: 'ref' }));
    for (const [cls, vals] of series) s.append(svg('path', { d: path(vals), class: cls }));
    if (cur) {   // dragged cursor at x = cur
      s.append(svg('line', { x1: X(cur), x2: X(cur), y1: T, y2: H - B, class: 'cur' }));
      series.forEach(([cls, vals]) => s.append(svg('circle', { cx: X(cur), cy: Y(vals[cur - 1]), r: 4.5, class: cls === 'l1' ? 'dot1' : 'dot2' })));
    }
    return s;
  }
  const run = (grow, n) => { const g = grower(grow), tot = [], per = []; for (let k = 0; k < n; k++) { g.push(); tot.push(g.total); per.push(g.total / g.n); } return { tot, per }; };
  const fmt = (y) => (y >= 1000 ? Math.round(y).toLocaleString('en-US') : String(Math.round(y * 10) / 10));

  step(3, (box) => {
    let N = 64;
    box.append(html('p', 'lead', S('totalLead')));
    const row = el('div', 'xrow'), lab = el('label', '', S('upTo') + ' '), sel = el('select');
    for (const v of [16, 64, 256, 1024]) { const o = el('option', '', v.toLocaleString('en-US')); o.value = v; if (v === N) o.selected = true; sel.append(o); }
    sel.onchange = () => { N = Number(sel.value); at = 0; draw(); };
    lab.append(sel); row.append(lab); box.append(row);
    const leg = legend([['var(--bad)', S('plus1')], ['var(--accent)', S('times2')], ['transparent', '- - - 2n']]);
    const c1 = el('div'), c2 = el('div'), out = el('p', 'stat');
    box.append(leg, el('p', 'hint', S('dragChart')), el('p', 'stat', S('totalCopies')), c1, out, el('p', 'stat', S('perPush')), c2);
    let at = 0;   // cursor position, 0 = end of the chart
    for (const c of [c1, c2]) scrubX(c, (f) => { const k = 1 + Math.round(f * (N - 1)); if (k !== at) { at = k; draw(); } });
    function draw() {
      const a = run(PLUS, N), b = run(TIMES, N), k = at || N;
      c1.innerHTML = ''; c2.innerHTML = '';
      const g1 = chart([['l1', a.tot], ['l2', b.tot]], N, a.tot[N - 1], fmt, Array.from({ length: N }, (_, j) => 2 * (j + 1)), k);
      const g2 = chart([['l1', a.per], ['l2', b.per]], N, Math.max(4, a.per[N - 1]), fmt, null, k);
      c1.append(g1); c2.append(g2);
      out.innerHTML = S('atN', k, a.tot[k - 1], b.tot[k - 1]) + ' · ' + S('perAt', (a.per[k - 1]).toFixed(1), (b.per[k - 1]).toFixed(2));
    }
    draw();
  }, () => ({ q: S('q2'), options: [S('q2a'), S('q2b'), S('q2c')], answer: 0, why: S('w2'), hint: S('h2') }));

  // ---------------------------------------------------------------- 3. amortized: cost of each push, and the average
  step(4, (box) => {
    let N = 33, at = 0;
    box.append(html('p', 'lead', S('amLead')), el('p', 'hint', S('dragBars')));
    const row = el('div', 'xrow'), lab = el('label', '', S('pushes') + ' = '), out = el('b', '', N), r = el('input');
    r.type = 'range'; r.min = 1; r.max = 130; r.value = N;
    r.oninput = () => { N = Number(r.value); at = 0; out.textContent = N; draw(); };
    lab.append(out); row.append(lab, r); box.append(row);
    const pic = el('div'), avg = el('p', 'stat');
    scrubX(pic, (f) => { const k = Math.max(1, Math.min(N, 1 + Math.floor(f * N))); if (k !== at) { at = k; draw(); } });
    box.append(legend([['var(--warn)', S('cost')], ['var(--accent)', S('avg')]]), pic, avg, html('p', 'stat', S('amNote')));
    function draw() {
      const g = grower(TIMES), cost = [], mean = [];
      let tot = 0;
      for (let k = 0; k < N; k++) { const c = 1 + g.push(); tot += c; cost.push(c); mean.push(tot / (k + 1)); }
      const W = chartWidth(), H = 220, L = 40, R = 10, T = 10, B = 24, ymax = Math.max(...cost, 4);
      const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'data-x0': L, 'data-x1': W - R });
      const bw = (W - L - R) / N, Y = (y) => H - B - (y / ymax) * (H - T - B);
      for (let k = 0; k <= 4; k++) { const y = (ymax * k) / 4; s.append(svg('line', { x1: L, x2: W - R, y1: Y(y), y2: Y(y), class: 'gl' }), svg('text', { x: L - 6, y: Y(y) + 4, 'text-anchor': 'end' }, Math.round(y))); }
      cost.forEach((c, k) => s.append(svg('rect', { x: L + k * bw + bw * 0.12, y: Y(c), width: Math.max(1, bw * 0.76), height: H - B - Y(c), style: 'fill:var(--warn)' })));
      s.append(svg('path', { d: mean.map((m, k) => `${k ? 'L' : 'M'}${(L + (k + 0.5) * bw).toFixed(1)} ${Y(m).toFixed(1)}`).join(''), class: 'l2' }));
      s.append(svg('line', { x1: L, x2: W - R, y1: H - B, y2: H - B, class: 'ax' }), svg('text', { x: L, y: H - 6 }, '1'), svg('text', { x: W - R, y: H - 6, 'text-anchor': 'end' }, N));
      const k = Math.min(at || N, N);
      s.append(svg('line', { x1: L + (k - 0.5) * bw, x2: L + (k - 0.5) * bw, y1: T, y2: H - B, class: 'cur' }));
      pic.innerHTML = ''; pic.append(s);
      avg.innerHTML = S('pushAt', k, cost[k - 1], mean[k - 1].toFixed(2));
    }
    draw();
  }, () => ({ q: S('q3'), options: [S('q3a'), S('q3b'), S('q3c')], answer: 0, why: S('w3') }));
})();
