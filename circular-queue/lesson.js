// Circular-queue picture for the step-through, read from q = {data, head, size} (and tail when enqueue
// has computed it): the array drawn as a ring, head and tail marked, the waiting line front-to-back, and
// the tickets served so far. An index that runs off the end of the array is called out.
const QUEUE_VIZ = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const add = (parent, tag, attrs, text) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (text !== undefined) n.textContent = text;
    parent.append(n);
    return n;
  };
  const field = (d, k) => { const e = d && d.dict && d.dict.find((p) => p[0] === k); return e ? e[1] : undefined; };
  const P = (cx, cy, r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];

  return function draw(st, prev, ctx) {
    const q = st.vars.q, zh = ctx.zh;
    if (!q || !q.dict) return null;
    const data = (field(q, 'data') || {}).sub || [], head = field(q, 'head'), size = field(q, 'size'), n = data.length;
    if (!n || !Number.isInteger(head)) return null;
    const pq = prev && prev.vars.q, old = pq ? (field(pq, 'data') || {}).sub || [] : null;
    const tail = (head + size) % n;
    const inQ = (k) => ((k - head + n) % n) < size;
    const W = 400, H = 226, cx = 100, cy = 112, R = 72, r = 36, step = (2 * Math.PI) / n;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'gviz qring');
    for (let k = 0; k < n; k++) {
      const a0 = -Math.PI / 2 + k * step + 0.03, a1 = a0 + step - 0.06, big = step > Math.PI ? 1 : 0;
      const [x0, y0] = P(cx, cy, R, a0), [x1, y1] = P(cx, cy, R, a1), [x2, y2] = P(cx, cy, r, a1), [x3, y3] = P(cx, cy, r, a0);
      const chg = old && JSON.stringify(old[k]) !== JSON.stringify(data[k]);
      add(svg, 'path', { d: `M${x0} ${y0} A${R} ${R} 0 ${big} 1 ${x1} ${y1} L${x2} ${y2} A${r} ${r} 0 ${big} 0 ${x3} ${y3}Z`, class: 'slot' + (inQ(k) && head < n ? ' on' : '') + (chg ? ' chg' : '') });
      const am = a0 + (step - 0.06) / 2, [tx, ty] = P(cx, cy, (R + r) / 2, am), [ix, iy] = P(cx, cy, r - 10, am);
      add(svg, 'text', { x: tx, y: ty }, data[k] === null ? '' : String(data[k]));
      add(svg, 'text', { x: ix, y: iy, class: 'w idx' }, k);
    }
    const mark = (k, label, cls, rr) => { const am = -Math.PI / 2 + (k + 0.5) * step, [x, y] = P(cx, cy, rr, am); add(svg, 'text', { x, y, class: cls }, label); };
    if (head < n && head === tail) mark(head, 'head · tail', 'hd', R + 14);   // empty or full: both point at one slot
    else {
      if (head < n) mark(head, 'head', 'hd', R + 14); else add(svg, 'text', { x: cx, y: 12, class: 'badt' }, zh ? `head = ${head}：超出陣列尾端！` : `head = ${head}: past the end!`);
      mark(tail, 'tail', 'tl', R + 14);
    }
    if (Number.isInteger(st.vars.tail) && st.vars.tail >= n) add(svg, 'text', { x: cx, y: H - 6, class: 'badt' }, zh ? `tail = ${st.vars.tail}：超出陣列尾端！` : `tail = ${st.vars.tail}: past the end!`);
    // waiting line, front to back
    const X0 = 210;
    add(svg, 'text', { x: X0, y: 40, class: 'w lab' }, zh ? '排隊中（前 → 後）' : 'waiting (front → back)');
    for (let j = 0; j < size && head < n; j++) {
      const v = data[(head + j) % n];
      add(svg, 'rect', { x: X0 + j * 34, y: 52, width: 30, height: 26, rx: 4, class: 'tk' + (j === 0 ? ' front' : '') });
      add(svg, 'text', { x: X0 + j * 34 + 15, y: 65 }, v === null ? '?' : String(v));
    }
    if (!size) add(svg, 'text', { x: X0, y: 65, class: 'w lab' }, zh ? '（空）' : '(empty)');
    // served so far: the latest ticket_demo frame knows
    let served = null;
    for (let j = ctx.i; j >= 0 && !served; j--) { const s = ctx.snaps[j].vars.served; if (s && s.list) served = s.list; }
    add(svg, 'text', { x: X0, y: 112, class: 'w lab' }, zh ? '已服務' : 'served');
    (served || []).forEach((v, j) => {
      add(svg, 'rect', { x: X0 + j * 34, y: 124, width: 30, height: 26, rx: 4, class: 'tk done' });
      add(svg, 'text', { x: X0 + j * 34 + 15, y: 137 }, String(v));
    });
    add(svg, 'text', { x: X0, y: 178, class: 'w lab' }, `size = ${size} / ${n}`);
    const box = document.createElement('div'); box.append(svg); return box;
  };
})();

window.LESSON = {
  id: 'circular-queue',
  title: 'Queues: The Circular Ticket Buffer',
  topic: 'Stacks and queues',
  intro: `A hospital hands out waiting-room tickets first-come, first-served. A fixed array can hold the queue if
    <code>head</code> and <code>tail</code> are allowed to <b>wrap around</b> the end like a clock: when the array
    is not full, there is always a free slot somewhere.`,
  levels: [
    {
      id: 'enqueue',
      title: 'Wrap the tail around',
      entry: 'ticket_demo',
      brief: `<code>dequeue</code> is given. Fill in the one blank in <code>enqueue</code>: the <b>tail slot</b>
        wraps around the array with a modulo. Step through the demo <code>eeedeeddd</code> (e = take a ticket, d = serve one).`,
      hints: ['Tail slot = <code>(head + size) % len(data)</code>.'],
      starter: `def make_queue(cap):
    return {"data": [None] * cap, "head": 0, "size": 0}

def enqueue(q, x):
    """Add x at the tail. Return False if the queue is full."""
    data, head = q["data"], q["head"]
    if q["size"] == len(data):
        return False
    tail = head + q["size"]     # TODO: wrap around the end of the array
    data[tail] = x
    q["size"] += 1
    return True

def dequeue(q):
    """Remove and return the front item, or None if empty."""
    data = q["data"]
    if q["size"] == 0:
        return None
    x = data[q["head"]]
    q["head"] = (q["head"] + 1) % len(data)
    q["size"] -= 1
    return x

def ticket_demo(cap, ops):
    """e = take the next ticket number, d = serve one. Return what was served."""
    q, nxt, served = make_queue(cap), 1, []
    for op in ops:
        if op == "e":
            if enqueue(q, nxt):
                nxt += 1
        else:
            served.append(dequeue(q))
    return served
`,
      reflect: 'In one sentence: why can the queue be "full" even though slots at the start of the array are free, unless you wrap around?',
      demo: 'DEMO_ARGS = (3, "eeedeeddd")',
      viz: { pointers: ['head', 'tail'], lists: ['data'], hide: ['q', 'data', 'served'], draw: QUEUE_VIZ },
      tests: `
def t_fifo(ns):
    q = need(ns, "make_queue")(4); e = need(ns, "enqueue"); d = need(ns, "dequeue")
    for x in (1, 2, 3):
        e(q, x)
    got = [d(q), d(q), d(q)]
    if got != [1, 2, 3]:
        raise AssertionError(f"Dequeued {got}, expected [1, 2, 3].")
def t_full(ns):
    q = need(ns, "make_queue")(2); e = need(ns, "enqueue")
    r = [e(q, 1), e(q, 2), e(q, 3)]
    if r != [True, True, False]:
        raise AssertionError(f"enqueue results were {r}, expected [True, True, False].")
def t_empty(ns):
    if need(ns, "dequeue")(need(ns, "make_queue")(3)) is not None:
        raise AssertionError("Dequeue on an empty queue should return None.")
def t_wrap(ns):
    got = need(ns, "ticket_demo")(3, "eeedeeddd")
    if got != [1, 2, 3, 4]:
        raise AssertionError(f"ticket_demo(3, 'eeedeeddd') returned {got}, expected [1, 2, 3, 4].")
def t_long(ns):
    got = need(ns, "ticket_demo")(3, "ed" * 50)
    if got != list(range(1, 51)):
        raise AssertionError("Serving one ticket at a time forever should give 1, 2, 3, ...")

TESTS = [
    ("first in, first out", "basic", t_fifo),
    ("full queue refuses a ticket", "basic", t_full),
    ("empty queue returns None", "edge", t_empty),
    ("wrap-around keeps order (eeedeeddd)", "edge", t_wrap),
    ("100 operations on 3 slots", "edge", t_long, 20000),
]
`,
    },
    {
      id: 'dequeue',
      title: 'Bug hunt: the head that runs off the end',
      entry: 'ticket_demo',
      brief: `The queue works for a while and then crashes with an <b>IndexError</b>: <code>enqueue</code> wraps, but
        <code>dequeue</code> advances the head without wrapping. Change <b>one line</b>.`,
      hints: ['Compare how the two functions move their index.', 'Head advance: <code>(head + 1) % len(data)</code>.'],
      starter: `def make_queue(cap):
    return {"data": [None] * cap, "head": 0, "size": 0}

def enqueue(q, x):
    data, head = q["data"], q["head"]
    if q["size"] == len(data):
        return False
    tail = (head + q["size"]) % len(data)
    data[tail] = x
    q["size"] += 1
    return True

def dequeue(q):
    data = q["data"]
    if q["size"] == 0:
        return None
    x = data[q["head"]]
    q["head"] += 1                       # <- something is off here
    q["size"] -= 1
    return x

def ticket_demo(cap, ops):
    q, nxt, served = make_queue(cap), 1, []
    for op in ops:
        if op == "e":
            if enqueue(q, nxt):
                nxt += 1
        else:
            served.append(dequeue(q))
    return served
`,
      reflect: 'In one sentence: which two indices must wrap, and why does the size count make full vs. empty unambiguous?',
      demo: 'DEMO_ARGS = (3, "eeedeeddd")',
      viz: { pointers: ['head', 'tail'], lists: ['data'], hide: ['q', 'data', 'served'], draw: QUEUE_VIZ },
      tests: `
def _c(ns, cap, ops, want):
    got = need(ns, "ticket_demo")(cap, ops)
    if got != want:
        raise AssertionError(f"ticket_demo({cap}, {ops!r}) returned {got}, expected {want}.")
def t_short(ns): _c(ns, 4, "eeedd", [1, 2])
def t_wrap(ns): _c(ns, 3, "eeedeeddd", [1, 2, 3, 4])
def t_long(ns): _c(ns, 3, "ed" * 50, list(range(1, 51)))
def t_empty(ns): _c(ns, 2, "dd", [None, None])

TESTS = [
    ("a short run without wrapping", "basic", t_short),
    ("the empty queue serves nobody", "basic", t_empty),
    ("wrap-around (eeedeeddd)", "edge", t_wrap),
    ("100 operations on 3 slots", "edge", t_long, 20000),
]
`,
    },
  ],
};
