// Stack picture for the step-through, read from the function's own variables.
// Level 1 (is_balanced): the text with the current character, and the stack as an open-top tube
// that grows on push and shrinks on pop. Level 2 (browse): the back stack, the page on screen, the forward stack.
const STACK_VIZ = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const add = (parent, tag, attrs, text) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (text !== undefined) n.textContent = text;
    parent.append(n);
    return n;
  };
  const nm = (x) => (typeof x === 'string' ? x.replace(/^'(.*)'$/, '$1') : String(x));
  const items = (v) => (v && v.list ? v.list.map(nm) : v && v.sub ? v.sub.map(nm) : null);
  const field = (d, k) => { const e = d && d.dict && d.dict.find((p) => p[0] === k); return e ? e[1] : undefined; };
  const PAIR = { ')': '(', ']': '[', '}': '{' };

  // An open-top tube at x (left edge), bottom at y, holding xs bottom-to-top. Returns nothing.
  function tube(svg, x, y, w, depth, xs, old, title, zh) {
    const h = 26, top = y - depth * h - 8;
    add(svg, 'path', { d: `M${x} ${top} L${x} ${y} L${x + w} ${y} L${x + w} ${top}`, class: 'tube' });
    add(svg, 'text', { x: x + w / 2, y: y + 16, class: 'w' }, title);
    xs.forEach((v, k) => {
      const isTop = k === xs.length - 1, isNew = old && (k >= old.length || old[k] !== v);
      add(svg, 'rect', { x: x + 4, y: y - (k + 1) * h + 2, width: w - 8, height: h - 4, rx: 4, class: 'it' + (isNew ? ' new' : isTop ? ' top' : '') });
      add(svg, 'text', { x: x + w / 2, y: y - (k + 0.5) * h }, v);
    });
    if (xs.length) add(svg, 'text', { x: x + w + 6, y: y - (xs.length - 0.5) * h, class: 'w toptag' }, zh ? '← 頂端' : '← top');
    else add(svg, 'text', { x: x + w / 2, y: y - h / 2, class: 'w' }, zh ? '（空）' : '(empty)');
  }

  function brackets(st, prev, ctx) {
    const V = st.vars, zh = ctx.zh, text = V.text, stack = items(V.stack) || [];
    const old = prev && prev.fn === st.fn ? items(prev.vars.stack) : null;
    // Which character is being read: count arrivals at the loop body's first line.
    const first = ctx.snaps.find((s) => s.fn === st.fn && s.vars.ch !== undefined);
    let pos = -1;
    if (first) for (let j = 0; j <= ctx.i; j++) { const s = ctx.snaps[j]; if (s.fn === st.fn && s.line === first.line && s.vars.ch !== undefined) pos++; }
    let depth = 1;
    for (const s of ctx.snaps) { const xs = items(s.vars.stack); if (xs) depth = Math.max(depth, xs.length); }
    const W = 400, cw = Math.min(30, (W - 20) / Math.max(1, text.length)), y = 92 + depth * 26;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${y + 26}`); svg.setAttribute('class', 'gviz stk');
    [...text].forEach((c, k) => {
      const x = (W - cw * text.length) / 2 + k * cw;
      add(svg, 'rect', { x: x + 1, y: 6, width: cw - 2, height: 26, rx: 4, class: 'ch' + (k === pos ? ' cur' : k < pos ? ' done' : '') });
      add(svg, 'text', { x: x + cw / 2, y: 19 }, c);
    });
    tube(svg, 160, y, 80, depth, stack, old, 'stack', zh);
    if (old && old.length > stack.length) {   // just popped: show the opener that came off and the closer it must match
      const popped = old[old.length - 1], ok = PAIR[V.ch] === popped;
      add(svg, 'rect', { x: 270, y: y - old.length * 26 + 2, width: 30, height: 22, rx: 4, class: 'it ' + (ok ? 'top' : 'bad') });
      add(svg, 'text', { x: 285, y: y - old.length * 26 + 13 }, popped);
      add(svg, 'text', { x: 340, y: y - old.length * 26 + 13, class: 'w ' + (ok ? 'okt' : 'badt') }, `pop ${popped} ${ok ? '↔' : '≠'} ${V.ch}`);
    } else if (old && stack.length > old.length) {
      add(svg, 'text', { x: 110, y: y - (stack.length - 0.5) * 26, class: 'w pusht' }, `push ${stack[stack.length - 1]} →`);
    }
    const box = document.createElement('div'); box.append(svg); return box;
  }

  function history(st, prev, ctx) {
    const V = st.vars, zh = ctx.zh, state = V.state;
    const back = items(field(state, 'back')) || [], fwd = items(field(state, 'forward')) || [], cur = nm(field(state, 'current'));
    const ps = prev && prev.vars.state, oldB = ps ? items(field(ps, 'back')) : null, oldF = ps ? items(field(ps, 'forward')) : null;
    let depth = 2;
    for (const s of ctx.snaps) if (s.vars.state) depth = Math.max(depth, (items(field(s.vars.state, 'back')) || []).length, (items(field(s.vars.state, 'forward')) || []).length);
    const W = 400, y = 50 + depth * 26;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${y + 26}`); svg.setAttribute('class', 'gviz stk');
    const act = st.fn === 'visit' ? `visit ${nm(V.page)}` : st.fn === 'back' || st.fn === 'forward' ? st.fn : V.act ? nm(V.act) : '';
    if (act) add(svg, 'text', { x: W / 2, y: 12, class: 'w act' }, (zh ? '動作：' : 'action: ') + act);
    tube(svg, 30, y, 80, depth, back, oldB, zh ? '上一頁堆疊' : 'back stack', zh);
    tube(svg, 266, y, 80, depth, fwd, oldF, zh ? '下一頁堆疊' : 'forward stack', zh);
    const changed = ps && nm(field(ps, 'current')) !== cur;
    add(svg, 'rect', { x: 152, y: y - 70, width: 96, height: 60, rx: 6, class: 'win' + (changed ? ' chg' : '') });
    add(svg, 'line', { x1: 152, y1: y - 56, x2: 248, y2: y - 56, class: 'winbar' });
    add(svg, 'text', { x: 200, y: y - 33, class: 'page' }, cur);
    add(svg, 'text', { x: 200, y: y + 16, class: 'w' }, zh ? '目前頁面' : 'on screen');
    const box = document.createElement('div'); box.append(svg); return box;
  }

  return function draw(st, prev, ctx) {
    if (typeof st.vars.text === 'string' && st.vars.stack) return brackets(st, prev, ctx);
    if (st.vars.state && st.vars.state.dict) return history(st, prev, ctx);
    return null;
  };
})();

window.LESSON = {
  id: 'stack-matcher',
  title: 'Stacks: Matching Brackets and Back Buttons',
  topic: 'Stacks and queues',
  intro: `A <b>stack</b> is last-in, first-out: the browser's Back button, the undo history, and the check that
    every <code>(</code> is closed by the right <code>)</code> in the right order. Only the top is ever touched.`,
  levels: [
    {
      id: 'match',
      title: 'Match the brackets',
      entry: 'is_balanced',
      brief: `Fill in the two blanks: <b>push</b> every opener, and for every closer <b>pop</b> the stack and compare.
        Step through <code>"([{}])"</code> and watch the stack grow, then shrink.`,
      hints: ['Opener: <code>stack.append(ch)</code>.', 'Closer: if the stack is empty or <code>stack.pop() != PAIRS[ch]</code>, return False.'],
      starter: `PAIRS = {")": "(", "]": "[", "}": "{"}

def is_balanced(text):
    """True if every bracket is closed by its partner, in the right order."""
    stack = []
    for ch in text:
        if ch in "([{":
            pass   # TODO: remember the opener
        elif ch in PAIRS:
            pass   # TODO: the top of the stack must be this closer's partner; pop it, or return False
    return len(stack) == 0
`,
      reflect: 'In one sentence: why does a counter alone not work for "([)]" but a stack does?',
      demo: 'DEMO_ARGS = ("([{}])",)',
      viz: { pointers: [], lists: ['stack'], hide: ['stack'], draw: STACK_VIZ },
      tests: `
def _c(ns, s, want):
    got = need(ns, "is_balanced")(s)
    if got is not want:
        raise AssertionError(f"is_balanced({s!r}) returned {got}, expected {want}.")
def t_ok(ns): _c(ns, "([]{})", True)
def t_wrong(ns): _c(ns, "(]", False)
def t_open(ns): _c(ns, "(()", False)
def t_close_first(ns): _c(ns, ")(", False)
def t_empty(ns): _c(ns, "", True)
def t_text(ns): _c(ns, "if (a[i] > b) { f(x); }", True)
def t_interleave(ns): _c(ns, "([)]", False)
def t_perf(ns): _c(ns, "()" * 1500, True)

TESTS = [
    ("nested brackets match", "basic", t_ok),
    ("wrong partner", "basic", t_wrong),
    ("unclosed opener", "edge", t_open),
    ("closer before opener", "edge", t_close_first),
    ("empty text", "edge", t_empty),
    ("brackets inside ordinary code", "edge", t_text),
    ("interleaved pairs", "edge", t_interleave),
    ("3,000 characters in O(n) lines", "perf", t_perf, 40000),
]
`,
    },
    {
      id: 'history',
      title: 'Bug hunt: the Forward button that lies',
      entry: 'browse',
      brief: `A browser keeps two stacks: pages behind you and pages ahead. This one works until you go back and then
        visit a new page: <b>Forward</b> still jumps to the old page. Change <b>one line</b>
        (or add one). Step through <code>a, b, back, c, forward</code>.`,
      hints: ['After a fresh visit, can you still go forward to a page from a different timeline?', 'Clear <code>forward_stack</code> in <code>visit</code>.'],
      starter: `def visit(state, page):
    back_stack = state["back"]
    back_stack.append(state["current"])
    state["current"] = page

def back(state):
    back_stack, forward_stack = state["back"], state["forward"]
    if back_stack:
        forward_stack.append(state["current"])
        state["current"] = back_stack.pop()

def forward(state):
    back_stack, forward_stack = state["back"], state["forward"]
    if forward_stack:
        back_stack.append(state["current"])
        state["current"] = forward_stack.pop()

def browse(actions):
    """Run actions like "visit:a", "back", "forward"; return the current page."""
    state = {"back": [], "forward": [], "current": "home"}
    for act in actions:
        if act == "back":
            back(state)
        elif act == "forward":
            forward(state)
        else:
            visit(state, act.split(":")[1])
    return state["current"]
`,
      reflect: 'In one sentence: why is it correct to discard the forward stack when you visit something new?',
      demo: 'DEMO_ARGS = (["visit:a", "visit:b", "back", "visit:c", "forward"],)',
      viz: { pointers: [], lists: ['back_stack', 'forward_stack'], hide: ['state', 'back_stack', 'forward_stack'], draw: STACK_VIZ },
      tests: `
def _c(ns, acts, want):
    got = need(ns, "browse")(acts)
    if got != want:
        raise AssertionError(f"browse({acts}) ended on {got!r}, expected {want!r}.")
def t_walk(ns): _c(ns, ["visit:a", "visit:b", "visit:c"], "c")
def t_back(ns): _c(ns, ["visit:a", "visit:b", "back"], "a")
def t_fwd(ns): _c(ns, ["visit:a", "visit:b", "back", "forward"], "b")
def t_start(ns): _c(ns, ["back", "forward"], "home")
def t_branch(ns): _c(ns, ["visit:a", "visit:b", "back", "visit:c", "forward"], "c")
def t_branch_back(ns): _c(ns, ["visit:a", "visit:b", "back", "visit:c", "back", "forward"], "c")

TESTS = [
    ("visit moves forward in time", "basic", t_walk),
    ("back returns to the previous page", "basic", t_back),
    ("forward undoes back", "basic", t_fwd),
    ("back and forward at the start do nothing", "edge", t_start),
    ("a new visit clears the forward history", "edge", t_branch),
    ("back then forward after a new branch", "edge", t_branch_back),
]
`,
    },
  ],
};
