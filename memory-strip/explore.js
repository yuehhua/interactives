// Memory is a numbered strip of bytes: (1) variables claim runs of bytes, (2) a type is width plus meaning,
// (3) the RAM model reaches any address in one step.
(() => {
  const { S, el, html, hex, step, drag, scrub } = EX;
  const BASE = 0x1000;

  // ---------------------------------------------------------------- 1. bytes and addresses
  step(0, (box) => {
    const N = 32, TYPES = [['char', 1], ['int', 4], ['double', 8]], NAMES = ['x', 'y', 'z', 'w', 'v', 'u'];
    let vars = [{ name: 'x', type: 'int', size: 4, addr: BASE }], sel = 0, msg = '', preview = null;
    box.append(html('p', 'lead', S('bytesLead')));
    const tiles = el('div', 'tiles');
    for (const [t, n] of TYPES) {
      const tile = el('div', 'tile'); tile.dataset.type = t; tile.dataset.size = n;
      for (let k = 0; k < n; k++) tile.append(el('i'));
      tile.append(el('b', '', S('tile', t, n))); tiles.append(tile);
    }
    const r = el('button', 'btn', S('reset')); r.type = 'button'; r.onclick = () => { vars = []; sel = -1; msg = ''; draw(); };
    tiles.append(r); box.append(tiles);
    const chips = el('div', 'vars'), strip = el('div', 'bytes'), facts = el('div', 'facts'), note = el('p', 'stat');
    box.append(strip, chips, facts, note);
    const owner = (a, skip) => vars.findIndex((v, k) => k !== skip && a >= v.addr && a < v.addr + v.size);
    const fits = (addr, size, skip) => addr + size <= BASE + N && [...Array(size)].every((_, k) => owner(addr + k, skip) < 0);
    // Drag a type tile (declare) or a placed variable (move) onto a byte: it starts there.
    const where = (pl) => (pl.move !== undefined ? vars[pl.move] : pl);
    const opts = {
      label: (pl) => (pl.move !== undefined ? `${vars[pl.move].type} ${vars[pl.move].name}` : `${pl.type}`),
      hover: (c, pl) => { preview = c ? { addr: Number(c.dataset.a), size: where(pl).size, ok: fits(Number(c.dataset.a), where(pl).size, pl.move) } : null; draw(); },
      drop: (c, pl) => {
        const a = Number(c.dataset.a), w = where(pl);
        if (!fits(a, w.size, pl.move)) { msg = S('clash'); return draw(); }
        if (pl.move !== undefined) { w.addr = a; sel = pl.move; }
        else {
          const name = NAMES.find((n) => !vars.some((v) => v.name === n));
          if (!name) { msg = S('full'); return draw(); }
          vars.push({ name, type: pl.type, size: pl.size, addr: a }); sel = vars.length - 1;
        }
        msg = ''; draw();
      },
    };
    drag(tiles, '.tile', (t) => ({ type: t.dataset.type, size: Number(t.dataset.size) }), '.byte', opts);
    drag(strip, '.byte', (c) => { const k = owner(Number(c.dataset.a)); return k < 0 ? null : { move: k }; }, '.byte',
      { ...opts, tap: (c) => { const k = owner(Number(c.dataset.a)); if (k >= 0) { sel = k; draw(); } } });
    function draw() {
      chips.innerHTML = ''; strip.innerHTML = '';
      vars.forEach((v, i) => {
        const c = el('button', 'varchip' + (i === sel ? ' sel' : ''), `${v.type} ${v.name} @ ${hex(v.addr)}`); c.type = 'button';
        c.onclick = () => { sel = i; draw(); }; chips.append(c);
      });
      for (let a = BASE; a < BASE + N; a++) {
        const k = owner(a), pv = preview && a >= preview.addr && a < preview.addr + preview.size;
        const cell = el('div', 'byte' + (k >= 0 ? ' grab v' + k : '') + (k === sel ? ' pick' : '') + (pv ? (preview.ok ? ' okp' : ' clash') : ''),
          el('span', 'ad', hex(a).slice(-2)), el('span', 'v', k >= 0 && a === vars[k].addr ? vars[k].name : k >= 0 ? '·' : ''));
        cell.dataset.a = a; cell.title = hex(a); strip.append(cell);
      }
      const v = vars[sel];
      facts.innerHTML = v ? S('varFacts', `${v.type} ${v.name}`, hex(v.addr), hex(v.addr + v.size - 1), v.size) : S('empty');
      note.textContent = msg || `${hex(BASE)} … ${hex(BASE + N - 1)}`;
    }
    draw();
  }, () => ({ q: S('q1'), options: ['0x1009', '0x100C', '0x1010'], answer: 1, why: S('w1') }));

  // ---------------------------------------------------------------- 2. a type is width plus meaning: drag a lens over the bytes
  step(1, (box) => {
    const b = [0x41, 0x42, 0x43, 0x00, 0x00, 0x00, 0xA0, 0x40];
    const LENS = [['char', 1], ['int', 4], ['float', 4]];
    let lens = 1, at = 4;
    box.append(html('p', 'lead', S('typesLead')));
    const seg = el('div', 'seg'), row = el('div', 'xrow', el('label', '', S('lens') + ' '), seg);
    LENS.forEach(([t], i) => { const x = el('button', 'btn', t); x.type = 'button'; x.onclick = () => { lens = i; at = Math.min(at, b.length - LENS[i][1]); draw(); }; seg.append(x); });
    box.append(row, el('p', 'hint', S('dragLens')));
    const strip = el('div', 'bytes'), table = el('table', 'readas'), note = el('p', 'stat', S('endian'));
    box.append(strip, table, note);
    scrub(strip, '.byte', (c) => { const a = Number(c.dataset.i); at = Math.max(0, Math.min(a, b.length - LENS[lens][1])); draw(); });
    const read = (t, a) => {
      if (t === 'char') { const x = b[a]; return x >= 32 && x < 127 ? `'${String.fromCharCode(x)}'` : x === 0 ? "'\\0'" : '·'; }
      if (a + 4 > b.length) return '—';
      const dv = new DataView(new Uint8Array(b.slice(a, a + 4)).buffer);
      if (t === 'int') return dv.getInt32(0, true).toLocaleString('en-US');
      const f = dv.getFloat32(0, true); return Number.isFinite(f) ? String(Number(f.toPrecision(7))) : String(f);
    };
    function draw() {
      seg.querySelectorAll('.btn').forEach((x, i) => x.classList.toggle('sel', i === lens));
      strip.innerHTML = '';
      const w = LENS[lens][1];
      b.forEach((x, i) => {
        const c = el('div', 'byte' + (i >= at && i < at + w ? ' on pick' : ''), el('span', 'ad', hex(BASE + i).slice(-2)), el('span', 'v', x.toString(16).toUpperCase().padStart(2, '0')));
        c.dataset.i = i; strip.append(c);
      });
      table.innerHTML = '';
      table.append(el('tr', '', el('th', '', S('under', hex(BASE + at))), el('td', '', b.slice(at, at + w).map((x) => x.toString(16).toUpperCase().padStart(2, '0')).join(' '))));
      LENS.forEach(([t, n], i) => {
        const tr = el('tr', i === lens ? 'sel' : '', el('th', '', S('asType', t, n)), el('td', '', read(t, at)));
        table.append(tr);
      });
    }
    draw();
  }, () => ({ q: S('q2'), options: [S('q2a'), S('q2b'), S('q2c')], answer: 1, why: S('w2') }));

  // ---------------------------------------------------------------- 3. the RAM model: any address in one step
  step(2, (box) => {
    const M = 1000000;
    box.append(html('p', 'lead', S('ramLead')));
    const row = el('div', 'xrow'), lab = el('label', '', S('target') + ' ');
    const rng = el('input'); rng.type = 'range'; rng.min = 0; rng.max = M - 1; rng.value = 3;
    const num = el('input'); num.type = 'number'; num.min = 0; num.max = M - 1; num.value = 3; num.style.width = '8em';
    const rnd = el('button', 'btn', S('random')); rnd.type = 'button';
    lab.append(num); row.append(lab, rng, rnd); box.append(row);
    const ctr = el('div', 'counter'); box.append(ctr, el('p', 'stat', S('ramNote')));
    const set = (a) => { a = Math.max(0, Math.min(M - 1, Math.round(Number(a) || 0))); rng.value = a; num.value = a; draw(a); };
    rng.oninput = () => set(rng.value); num.oninput = () => set(num.value); rnd.onclick = () => set(Math.floor(Math.random() * M));
    function draw(a) {
      ctr.innerHTML = '';
      const bar = (cls, frac) => { const d = el('div', 'cbar' + cls); const f = el('div'); f.style.width = Math.max(0.4, 100 * frac) + '%'; d.append(f); return d; };
      ctr.append(el('span', '', S('jump')), bar('', 1 / M), el('b', '', S('steps', 1)));
      ctr.append(el('span', '', S('walk')), bar(' slow', a / M), el('b', '', S('steps', a)));
    }
    set(3);
  }, () => ({ q: S('q3'), options: [S('q3a'), S('q3b'), S('q3c')], answer: 0, why: S('w3'), hint: S('h3') }));
})();
