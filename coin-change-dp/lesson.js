// Table-of-coins picture for the step-through, read from the function's own variables:
// C (fewest coins per amount), coins, a (the cell being filled), d (the coin tried last),
// last and used (trace back). Under each filled cell sit the actual coins that make it.
const DPCOIN_VIZ = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const add = (parent, tag, attrs, text) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (text !== undefined) n.textContent = text;
    parent.append(n);
    return n;
  };
  const coin = (svg, x, y, v, cls) => {
    add(svg, 'circle', { cx: x, cy: y, r: 11, class: 'cn ' + (cls || '') });
    add(svg, 'text', { x, y, class: 'cnt' }, v);
  };
  const ints = (val) => (val && val.list ? val.list : null);

  return function draw(st, prev, ctx) {
    const V = st.vars, zh = ctx && ctx.zh;
    const coins = (ints(V.coins) || []).filter(Number.isInteger);
    const C = ints(V.C);
    if (!coins.length) return null;

    if (!C) {   // the greedy cashier (level 3 starter): the coins it has taken so far, rebuilt from amount shrinking
      const taken = [];
      for (let j = 1; j <= ctx.i; j++) {
        const a = ctx.snaps[j - 1].vars, b = ctx.snaps[j].vars;
        if (ctx.snaps[j].fn === st.fn && Number.isInteger(a.amount) && Number.isInteger(b.amount) && b.amount < a.amount) taken.push(a.amount - b.amount);
      }
      const svg = document.createElementNS(NS, 'svg'), W = 400, H = 96;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'gviz dpcoin');
      add(svg, 'text', { x: 4, y: 22, class: 'w lab' }, zh ? '硬幣' : 'coins');
      coins.slice().sort((x, y) => y - x).forEach((v, k) => coin(svg, 70 + k * 30, 22, v, v === V.d ? 'cur' : ''));
      add(svg, 'text', { x: 4, y: 62, class: 'w lab' }, zh ? '已付' : 'paid');
      taken.forEach((v, k) => coin(svg, 70 + k * 26, 62, v));
      if (Number.isInteger(V.amount)) add(svg, 'text', { x: 80 + Math.max(taken.length, 1) * 26, y: 62, class: 'w lab' }, zh ? `還差 ${V.amount}` : `${V.amount} left`);
      const box = document.createElement('div'); box.append(svg);
      return box;
    }

    const n = C.length, fin = (x) => Number.isInteger(x);
    const last = ints(V.last);
    const stack = (a) => {           // the coins behind C[a]: follow last[] if we have it, else any d with C[a-d] + 1 == C[a]
      const out = [];
      while (a > 0 && fin(C[a]) && out.length < 12) {
        let d = last && Number.isInteger(last[a]) && last[a] > 0 ? last[a] : coins.find((c) => c <= a && fin(C[a - c]) && C[a - c] + 1 === C[a]);
        if (!d) break;
        out.push(d); a -= d;
      }
      return out;
    };
    const walking = V.used && V.used.list;
    const a = Number.isInteger(V.a) ? V.a : null;
    const d = !walking && Number.isInteger(V.d) && a !== null && V.d <= a ? V.d : null;
    const stacks = C.map((_, k) => (k === 0 ? [] : stack(k)));
    const tall = Math.max(1, ...stacks.map((x) => x.length));
    const colW = Math.min(52, 372 / n), x0 = 24, top = 34, cellH = 26;
    const W = 400, H = top + cellH + 16 + tall * 24 + (walking ? 44 : 16);
    const X = (k) => x0 + k * colW + colW / 2;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'gviz dpcoin');
    const old = prev && ints(prev.vars.C);

    if (d !== null) {                // arrow: from cell a - d, pay one more coin d, land on cell a
      const xs = X(a - d), xe = X(a), lift = 10 + Math.min(18, d * 4);
      add(svg, 'path', { d: `M${xs} ${top - 2} C${xs} ${top - lift - 8}, ${xe} ${top - lift - 8}, ${xe} ${top - 4}`, class: 'jump' });
      add(svg, 'text', { x: (xs + xe) / 2, y: top - lift - 10, class: 'w jumpt' }, `+${d}`);
    }
    C.forEach((x, k) => {
      const cls = k === a ? 'cur' : d !== null && k === a - d ? 'src' : '';
      const changed = old && JSON.stringify(old[k]) !== JSON.stringify(x);
      add(svg, 'rect', { x: x0 + k * colW + 2, y: top, width: colW - 4, height: cellH, rx: 4, class: 'tcell ' + cls + (changed ? ' chg' : '') });
      add(svg, 'text', { x: X(k), y: top + cellH / 2 }, x === 'inf' ? '∞' : String(x));
      add(svg, 'text', { x: X(k), y: top + cellH + 9, class: 'w' }, k);
      stacks[k].forEach((v, j) => coin(svg, X(k), top + cellH + 30 + j * 24, v, k === a ? 'cur' : ''));
    });
    add(svg, 'text', { x: 2, y: top + cellH / 2, class: 'w lab' }, 'C');
    if (walking) {
      const yU = H - 18;
      add(svg, 'text', { x: 2, y: yU, class: 'w lab' }, 'used');
      V.used.list.forEach((v, j) => coin(svg, x0 + 20 + j * 26, yU, v, 'paid'));
    }
    const box = document.createElement('div'); box.append(svg);
    const lg = document.createElement('p'); lg.className = 'glegend';
    lg.textContent = walking
      ? (zh ? '黃框：a · 每格下方：組成 C[a] 的硬幣（依 last） · 下排：used' : 'yellow: a · under each cell: the coins behind C[a] (from last) · bottom: used')
      : (zh ? '黃框：a · 弧線：從 C[a − d] 再付一枚 d · 每格下方：組成 C[a] 的硬幣' : 'yellow: a · arc: from C[a − d], pay one more coin d · under each cell: the coins behind C[a]');
    box.append(lg);
    return box;
  };
})();
const ccCommon = `
import random
INF = float("inf")

def ref(coins, a):
    C = [0] + [INF] * a
    for x in range(1, a + 1):
        for d in coins:
            if d <= x:
                C[x] = min(C[x], C[x - d] + 1)
    return C[a] if C[a] < INF else -1
`;
const ccCount = (entry) => `
def _check(ns, coins, a):
    got = need(ns, "${entry}")(list(coins), a)
    want = ref(coins, a)
    if got != want:
        raise AssertionError(f"coins {coins}, amount {a}: returned {short(got)}; the fewest is {want}" + (" (-1 means it cannot be paid)." if want == -1 else "."))

def t_six(ns): _check(ns, [1, 3, 4], 6)
def t_all(ns):
    for a in range(0, 13):
        _check(ns, [1, 3, 4], a)
def t_us(ns): _check(ns, [1, 5, 10, 25], 63)
def t_random(ns):
    rng = random.Random(6)
    for _ in range(10):
        coins = sorted(rng.sample(range(1, 20), rng.randint(2, 4)))
        _check(ns, coins, rng.randint(0, 60))
def t_zero(ns): _check(ns, [2, 5], 0)
def t_none(ns): _check(ns, [2], 3)
def t_hole(ns): _check(ns, [5, 7], 11)
def t_ten(ns): _check(ns, [5, 7], 10)
def t_perf(ns): _check(ns, [3, 7, 11, 19, 23, 31, 37, 41], 3000)

TESTS = [
    ("coins 1, 3, 4: pay 6 with 2 coins (3 + 3)", "basic", t_six),
    ("coins 1, 3, 4: every amount 0 to 12", "basic", t_all),
    ("US coins: 63 cents takes 6", "basic", t_us),
    ("10 random coin systems", "basic", t_random),
    ("amount 0 needs no coins", "edge", t_zero),
    ("only 2-coins cannot pay 3: return -1", "edge", t_none),
    ("coins 5 and 7 cannot pay 11", "edge", t_hole),
    ("coins 5 and 7 pay 10 as 5 + 5", "edge", t_ten),
    ("8 coins, amount 3000, within budget", "perf", t_perf, 300000),
]
`;
const ccWhich = `
def _check(ns, coins, a):
    got = need(ns, "which_coins")(list(coins), a)
    want = ref(coins, a)
    if not isinstance(got, list):
        raise AssertionError(f"Return a list of coins, not {short(got)}.")
    if any(c not in coins for c in got):
        raise AssertionError(f"coins {coins}, amount {a}: your list {short(got)} uses a coin that does not exist.")
    if sum(got) != a:
        raise AssertionError(f"coins {coins}, amount {a}: your coins {short(got)} add up to {sum(got)}, not {a}.")
    if len(got) != want:
        raise AssertionError(f"coins {coins}, amount {a}: you used {len(got)} coins; the fewest is {want}.")

def t_six(ns): _check(ns, [1, 3, 4], 6)
def t_all(ns):
    for a in range(0, 13):
        _check(ns, [1, 3, 4], a)
def t_us(ns): _check(ns, [1, 5, 10, 25], 63)
def t_random(ns):
    rng = random.Random(8)
    for _ in range(10):
        coins = [1] + sorted(rng.sample(range(2, 20), rng.randint(1, 3)))
        _check(ns, coins, rng.randint(0, 60))
def t_zero(ns): _check(ns, [2, 5], 0)
def t_one(ns): _check(ns, [7], 7)

TESTS = [
    ("coins 1, 3, 4: pay 6 as [3, 3]", "basic", t_six),
    ("coins 1, 3, 4: every amount 0 to 12", "basic", t_all),
    ("US coins: 63 cents", "basic", t_us),
    ("10 random coin systems", "basic", t_random),
    ("amount 0 is the empty list", "edge", t_zero),
    ("a single coin that fits exactly", "edge", t_one),
]
`;
window.LESSON = {
  id: 'coin-change-dp',
  title: 'Coin Change: The Table That Pays $6 with Two Coins',
  topic: 'Dynamic programming',
  intro: `Coins of $1, $3 and $4; pay <b>$6</b>. Greedy grabs the largest coin first, 4 + 1 + 1, three coins. The best
    is 3 + 3, two coins. One table cell per amount fixes it: <code>C[a]</code> is the fewest coins for amount
    <code>a</code>. The last coin is some <code>d</code>, and the rest is the best way to pay <code>a - d</code>, so
    <code>C[a] = 1 + min C[a - d]</code> over the coins that fit. Fill it from 0 upward.`,
  levels: [
    {
      id: 'fill',
      title: 'Fill the table',
      entry: 'min_coins',
      brief: `<code>C[0] = 0</code>; every other amount starts at infinity ("not payable yet"). For each amount
        <code>a</code> and each coin <code>d</code> that fits, paying <code>d</code> last costs
        <code>C[a - d] + 1</code> coins: keep the smaller. Return <code>-1</code> when the amount cannot be paid.
        Step through coins 1, 3, 4 and watch <code>C</code> become <code>[0, 1, 2, 1, 1, 2, 2]</code>.`,
      hints: [
        'Inside the loop: <code>C[a] = min(C[a], C[a - d] + 1)</code>.',
        'An infinite <code>C[a - d]</code> stays infinite after adding 1, so unpayable amounts stay unpayable on their own.',
      ],
      starter: `def min_coins(coins, amount):
    """Fewest coins that add up to amount, or -1 if no combination does."""
    INF = float("inf")
    C = [0] + [INF] * amount
    for a in range(1, amount + 1):
        for d in coins:
            if d <= a:
                pass  # TODO: paying coin d last costs C[a - d] + 1 coins: keep it if it is fewer
    return C[amount] if C[amount] < INF else -1
`,
      reflect: 'In one sentence: why is it safe to read C[a - d] while filling C[a]?',
      demo: 'DEMO_ARGS = ([1, 3, 4], 6)',
      viz: { pointers: ['a', 'd'], lists: ['C'], hide: ['coins', 'C'], draw: DPCOIN_VIZ },
      tests: ccCommon + ccCount('min_coins'),
    },
    {
      id: 'coins',
      title: 'Which coins? Trace back',
      entry: 'which_coins',
      brief: `The cashier needs the coins, not the count. While filling, the table also remembers
        <code>last[a]</code>: the coin paid last on the best way to reach <code>a</code>. Walk back from the amount:
        take <code>last[a]</code>, subtract it, repeat until 0.`,
      hints: [
        'Loop <code>while a &gt; 0</code>: append <code>last[a]</code>, then <code>a -= last[a]</code>.',
        'Copy <code>amount</code> into <code>a</code> first; the walk is already started for you.',
      ],
      starter: `def which_coins(coins, amount):
    """A list of the fewest coins adding up to amount (amount is always payable here)."""
    INF = float("inf")
    C = [0] + [INF] * amount
    last = [0] * (amount + 1)
    for a in range(1, amount + 1):
        for d in coins:
            if d <= a and C[a - d] + 1 < C[a]:
                C[a] = C[a - d] + 1
                last[a] = d
    used = []
    a = amount
    pass  # TODO: walk back: while a > 0, record last[a] and step down by it
    return used
`,
      reflect: 'In one sentence: why does one remembered coin per amount recover a whole optimal list?',
      demo: 'DEMO_ARGS = ([1, 3, 4], 6)',
      viz: { pointers: ['a'], lists: ['last'], hide: ['coins', 'C', 'used'], draw: DPCOIN_VIZ },
      tests: ccCommon + ccWhich,
    },
    {
      id: 'greedy',
      title: 'Replace the greedy cashier',
      entry: 'fewest',
      brief: `This cashier takes the <b>largest coin that fits</b>, again and again. It is right for US coins and wrong
        for 1, 3, 4 (it pays 6 with three coins), and it gives up on coins 5 and 7 for 10, although 5 + 5 works. Replace it
        with the table, returning <code>-1</code> when the amount cannot be paid.`,
      hints: [
        'The table from level 1 is the whole answer: <code>C = [0] + [INF] * amount</code>, two loops, one <code>min</code>.',
        'Greedy fails because the largest coin is not always part of an optimal answer: the greedy-choice property is false here.',
      ],
      starter: `def fewest(coins, amount):
    """Fewest coins for amount, or -1. Right now this is the greedy cashier."""
    count = 0
    for d in sorted(coins, reverse=True):
        while d <= amount:
            amount -= d
            count += 1
    return count if amount == 0 else -1
`,
      reflect: 'In one sentence: which of the two greedy properties holds for coin change, and which one fails for coins 1, 3, 4?',
      demo: 'DEMO_ARGS = ([1, 3, 4], 6)',
      viz: { pointers: ['amount', 'count', 'd'], lists: [], hide: ['coins', 'C'], draw: DPCOIN_VIZ },
      tests: ccCommon + ccCount('fewest'),
    },
  ],
};
