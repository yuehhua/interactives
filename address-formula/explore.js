// Position by formula: (1) addr(a[i]) = base + i x size, (2) row-major 2-D: skip whole rows,
// (3) 3-D: skip whole slices, then rows, then walk in (strides).
(() => {
  const { S, el, html, hex, step, scrub } = EX;
  const BASE = 0x1000;
  const legend = (items) => {
    const d = el('div', 'legend');
    for (const [cls, label] of items) { const s = el('span', ''); const i = el('i', ''); i.style.background = cls; s.append(i, label); d.append(s); }
    return d;
  };

  // ---------------------------------------------------------------- 1. one dimension
  step(0, (box) => {
    const N = 6, TYPES = [['char', 1], ['int', 4], ['double', 8]];
    let size = 4, tname = 'int', i = 3;
    box.append(html('p', 'lead', S('oneLead')));
    const row = el('div', 'xrow'), lab = el('label', '', S('type') + ' '), sel = el('select');
    for (const [t, n] of TYPES) { const o = el('option', '', `${t} (${S('bytesEach', n)})`); o.value = t; if (t === tname) o.selected = true; sel.append(o); }
    sel.onchange = () => { tname = sel.value; size = TYPES.find((x) => x[0] === tname)[1]; draw(); };
    lab.append(sel); row.append(lab); box.append(row);
    const cells = el('div', 'grid2'); cells.style.setProperty('--cols', N); cells.style.maxWidth = '360px';
    const formula = el('div', 'formula'), strip = el('div', 'bytes'), ctr = el('div', 'counter');
    box.append(el('p', 'hint', S('drag1')), cells, formula, strip, ctr, el('p', 'stat', S('oneNote')));
    scrub(cells, '.seat', (c) => { i = Number(c.dataset.k); draw(); });
    scrub(strip, '.byte', (c) => { i = Math.floor(Number(c.dataset.o) / size); draw(); });
    function draw() {
      cells.innerHTML = '';
      for (let k = 0; k < N; k++) {
        const b = el('div', 'seat' + (k === i ? ' pick' : k < i ? ' skip' : ''), `a[${k}]`); b.dataset.k = k; cells.append(b);
      }
      formula.innerHTML = `<span class="k">${S('addrOf')}</span><br>= ${hex(BASE)} + <span class="s">${i} × ${size}</span> = ${hex(BASE)} + ${i * size} = <b>${hex(BASE + i * size)}</b>`;
      strip.innerHTML = '';
      for (let a = 0; a < N * size; a++) {
        const k = Math.floor(a / size);
        const c = el('div', 'byte' + (k === i ? ' pick on' : k < i ? ' skip' : ''), el('span', 'ad', hex(BASE + a).slice(-2)), el('span', 'v', a % size === 0 ? `a[${k}]` : ''));
        c.dataset.o = a; strip.append(c);
      }
      ctr.innerHTML = '';
      const bar = (cls, frac) => { const d = el('div', 'cbar' + cls); const f = el('div'); f.style.width = Math.max(2, 100 * frac) + '%'; d.append(f); return d; };
      ctr.append(el('span', '', S('compute')), bar('', 1 / N), el('b', '', S('computeOps')));
      ctr.append(el('span', '', S('walkTo')), bar(' slow', i / N), el('b', '', S('ops', i)));
    }
    draw();
  }, () => ({ q: S('q1'), options: ['0x1005', '0x1014', '0x1018'], answer: 1, why: S('w1'), hint: S('h1') }));

  // ---------------------------------------------------------------- 2. two dimensions, row-major
  step(1, (box) => {
    let R = 4, C = 6, pi = 2, pj = 3;
    box.append(html('p', 'lead', S('twoLead')));
    const ctl = el('div', 'xrow');
    const pick = (label, opts, get, set) => {
      const lab = el('label', '', label + ' '), s = el('select');
      for (const v of opts) { const o = el('option', '', v); o.value = v; if (v === get()) o.selected = true; s.append(o); }
      s.onchange = () => { set(Number(s.value)); pi = Math.min(pi, R - 1); pj = Math.min(pj, C - 1); draw(); };
      lab.append(s); ctl.append(lab);
    };
    pick(S('rows'), [3, 4, 5, 6], () => R, (v) => { R = v; });
    pick(S('cols'), [4, 5, 6, 7, 8], () => C, (v) => { C = v; });
    box.append(ctl);
    const grid = el('div', 'grid2'), formula = el('div', 'formula'), flat = el('div', 'flat');
    const pick2 = (c) => { const k = Number(c.dataset.k); pi = Math.floor(k / C); pj = k % C; draw(); };
    scrub(grid, '.seat', pick2); scrub(flat, 'span', pick2);
    box.append(el('p', 'hint', S('drag2')), grid, legend([['var(--chg)', S('skipRows')], ['var(--focus)', S('walkIn')], ['var(--warn)', S('target')]]), formula, el('p', 'stat', S('flatTitle')), flat);
    const cls = (i, j) => (i === pi && j === pj ? ' pick' : i < pi ? ' skip' : i === pi && j < pj ? ' walk' : '');
    function draw() {
      grid.style.setProperty('--cols', C); grid.style.maxWidth = (C * 52) + 'px'; grid.innerHTML = '';
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        const b = el('div', 'seat' + cls(i, j), `${i},${j}`); b.dataset.k = i * C + j; grid.append(b);
      }
      formula.innerHTML = `<span class="k">${S('idx2')}</span><br>= <span class="s">${pi} × ${C}</span> + <span class="w">${pj}</span> = <b>${pi * C + pj}</b>`;
      flat.innerHTML = '';
      for (let k = 0; k < R * C; k++) { const c = el('span', cls(Math.floor(k / C), k % C).trim(), k); c.dataset.k = k; flat.append(c); }
    }
    draw();
  }, () => ({ q: S('q2'), options: ['14', '15', '6'], answer: 1, why: S('w2'), hint: S('h2') }));

  // ---------------------------------------------------------------- 3. three dimensions: strides
  step(2, (box) => {
    const D = 4, H = 3, W = 5;
    let d = 2, h = 1, w = 3;
    box.append(html('p', 'lead', S('threeLead')));
    const ctl = el('div', 'xrow');
    const slider = (name, max, get, set) => {
      const lab = el('label', '', `${name} = `), out = el('b', '', get()), r = el('input');
      r.type = 'range'; r.min = 0; r.max = max; r.value = get(); r.style.minWidth = '90px'; r.style.flex = '0 1 140px';
      r.oninput = () => { set(Number(r.value)); out.textContent = r.value; draw(); };
      lab.append(out); ctl.append(lab, r);
      sliders.push(() => { r.value = get(); out.textContent = get(); });
    };
    const sliders = [];
    slider('d', D - 1, () => d, (v) => { d = v; });
    slider('h', H - 1, () => h, (v) => { h = v; });
    slider('w', W - 1, () => w, (v) => { w = v; });
    box.append(ctl);
    const slices = el('div', 'slices'), formula = el('div', 'formula'), flat = el('div', 'flat');
    const pick3 = (c) => { const k = Number(c.dataset.k); d = Math.floor(k / (H * W)); h = Math.floor(k / W) % H; w = k % W; draw(); };
    scrub(slices, '.g span', pick3); scrub(flat, 'span', pick3);
    box.append(el('p', 'hint', S('drag3')), slices, legend([['var(--chg)', S('skipSlices')], ['#fdba74', S('skipRows3')], ['var(--focus)', S('walkIn')], ['var(--warn)', S('target')]]), formula, el('p', 'stat', S('strides', H, W)), flat);
    const cls = (a, b, c) => (a === d && b === h && c === w ? 'pick' : a < d ? 'skip' : a === d && b < h ? 'skip2' : a === d && b === h && c < w ? 'walk' : '');
    function draw() {
      slices.innerHTML = '';
      for (let a = 0; a < D; a++) {
        const g = el('div', 'g'); g.style.gridTemplateColumns = `repeat(${W}, 20px)`;
        for (let b = 0; b < H; b++) for (let c = 0; c < W; c++) { const v = el('span', cls(a, b, c)); v.dataset.k = a * H * W + b * W + c; g.append(v); }
        slices.append(el('div', 'slice', el('span', 'cap', S('slice', a)), g));
      }
      formula.innerHTML = `<span class="k">${S('idx3')}</span><br>= <span class="s">${d} × ${H * W}</span> + <span class="s2">${h} × ${W}</span> + <span class="w">${w}</span> = <b>${d * H * W + h * W + w}</b>`;
      flat.innerHTML = '';
      for (let k = 0; k < D * H * W; k++) { const c = el('span', cls(Math.floor(k / (H * W)), Math.floor(k / W) % H, k % W), k); c.dataset.k = k; flat.append(c); }
      sliders.forEach((f) => f());
    }
    draw();
  }, () => ({ q: S('q3'), options: ['29', '113', '6'], answer: 1, why: S('w3'), hint: S('h3') }));
})();
