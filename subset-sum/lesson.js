const ssCommon = `
import random

def ref(nums, t):
    ok = [True] + [False] * t
    for x in nums:
        for c in range(t, x - 1, -1):
            ok[c] = ok[c] or ok[c - x]
    return ok[t]
`;
const ssReach = `
def _check(ns, nums, t):
    got = need(ns, "can_reach")(list(nums), t)
    want = ref(nums, t)
    if got is not want:
        raise AssertionError(f"{nums}, target {t}: returned {short(got)}; the answer is {want}.")

def t_eleven(ns): _check(ns, [1, 5, 11, 5], 11)
def t_all(ns):
    for t in range(0, 24):
        _check(ns, [1, 5, 11, 5], t)
def t_clrs(ns):
    for t in range(0, 20):
        _check(ns, [3, 34, 4, 12, 5, 2], t)
def t_random(ns):
    rng = random.Random(4)
    for _ in range(10):
        nums = [rng.randint(1, 15) for _ in range(rng.randint(1, 7))]
        _check(ns, nums, rng.randint(0, 40))
def t_empty(ns): _check(ns, [], 0)
def t_empty5(ns): _check(ns, [], 5)
def t_once(ns): _check(ns, [3], 6)
def t_perf(ns):
    rng = random.Random(9)
    _check(ns, [rng.randint(5, 60) for _ in range(40)], 700)

TESTS = [
    ("1, 5, 11, 5 reaches 11 (1 + 5 + 5)", "basic", t_eleven),
    ("1, 5, 11, 5: every target 0 to 23", "basic", t_all),
    ("3, 34, 4, 12, 5, 2: every target 0 to 19", "basic", t_clrs),
    ("10 random lists", "basic", t_random),
    ("no numbers reach 0 (the empty subset)", "edge", t_empty),
    ("no numbers cannot reach 5", "edge", t_empty5),
    ("one 3 cannot be used twice to reach 6", "edge", t_once),
    ("40 numbers, target 700, within budget", "perf", t_perf, 400000),
]
`;
const ssSplit = `
def _check(ns, nums):
    got = need(ns, "can_split")(list(nums))
    s = sum(nums)
    want = s % 2 == 0 and ref(nums, s // 2)
    if got is not want:
        raise AssertionError(f"{nums}: returned {short(got)}; the answer is {want}.")

def t_lc(ns): _check(ns, [1, 5, 11, 5])
def t_no(ns): _check(ns, [1, 2, 3, 5])
def t_odd(ns): _check(ns, [1, 2, 4])
def t_reuse(ns): _check(ns, [1, 2, 5])
def t_random(ns):
    rng = random.Random(12)
    for _ in range(15):
        _check(ns, [rng.randint(1, 12) for _ in range(rng.randint(1, 8))])
def t_one(ns): _check(ns, [4])
def t_pair(ns): _check(ns, [7, 7])
def t_perf(ns):
    rng = random.Random(2)
    _check(ns, [rng.randint(1, 50) for _ in range(40)])

TESTS = [
    ("1, 5, 11, 5 splits as 11 | 1 + 5 + 5", "basic", t_lc),
    ("1, 2, 3, 5 cannot split", "basic", t_no),
    ("1, 2, 5: half is 4, but 1 cannot be used four times", "basic", t_reuse),
    ("15 random lists", "basic", t_random),
    ("an odd total never splits", "edge", t_odd),
    ("a single number cannot split", "edge", t_one),
    ("two equal numbers split", "edge", t_pair),
    ("40 numbers within budget", "perf", t_perf, 400000),
]
`;
window.LESSON = {
  id: 'subset-sum',
  title: 'Subset Sum: Yes or No in a Table',
  topic: 'Dynamic programming',
  intro: `Can <code>1, 5, 11, 5</code> be split into two piles with equal sums? The total is 22, so the question is:
    does some subset add up to <b>11</b>? Trying every subset doubles with each number. The knapsack table answers it
    once we set value = weight and store only <b>yes or no</b>: <code>S[i][c]</code> says whether some of the first
    <code>i</code> numbers sum to <code>c</code>. Skip <code>x<sub>i</sub></code> (the cell above) or take it (the cell
    above, <code>x<sub>i</sub></code> to the left).`,
  levels: [
    {
      id: 'fill',
      title: 'Fill the yes/no table',
      entry: 'can_reach',
      brief: `Row 0 says only the sum 0 is reachable with no numbers. The "skip" case is written. Add the "take"
        case: if <code>x</code> fits in <code>c</code> and the row above could reach <code>c - x</code>, then
        <code>c</code> is reachable. Step through <code>[1, 5, 11, 5]</code> with target 11.`,
      hints: [
        'Taking <code>x</code> needs <code>x &lt;= c</code> and <code>S[i - 1][c - x]</code>.',
        '<code>S[i][c] = S[i][c] or S[i - 1][c - x]</code> inside an <code>if x &lt;= c</code>.',
      ],
      starter: `def can_reach(nums, target):
    """True if some subset of nums adds up to target."""
    n = len(nums)
    S = [[False] * (target + 1) for _ in range(n + 1)]
    S[0][0] = True
    for i in range(1, n + 1):
        x = nums[i - 1]
        for c in range(target + 1):
            S[i][c] = S[i - 1][c]           # skip x
            pass  # TODO: or take x, if it fits and the row above reaches c - x
    return S[n][target]
`,
      reflect: 'In one sentence: how is this table the 0-1 knapsack table with a different cell type?',
      demo: 'DEMO_ARGS = ([1, 5, 11, 5], 11)',
      viz: { pointers: ['i', 'c', 'x'], lists: ['S'] },
      tests: ssCommon + ssReach,
    },
    {
      id: 'split',
      title: 'Find the bug: a number used twice',
      entry: 'can_split',
      brief: `This version saves memory with <b>one row</b> <code>ok[c]</code> and answers the split question. It is
        right for <code>[1, 5, 11, 5]</code>, and wrong for <code>[1, 2, 5]</code>: it claims the half, 4, is reachable,
        as 1 + 1 + 2. Counting capacity <b>upward</b> lets a number reuse a cell it just set in the same pass. Fix the
        loop direction.`,
      hints: [
        'When <code>c</code> goes up, <code>ok[c - x]</code> may already include <code>x</code>.',
        'Count down: <code>for c in range(half, x - 1, -1)</code>.',
      ],
      starter: `def can_split(nums):
    """True if nums can be split into two piles with equal sums."""
    total = sum(nums)
    if total % 2 == 1:
        return False
    half = total // 2
    ok = [True] + [False] * half
    for x in nums:
        for c in range(x, half + 1):
            ok[c] = ok[c] or ok[c - x]
    return ok[half]
`,
      reflect: 'In one sentence: why does counting down keep each number to at most one use?',
      demo: 'DEMO_ARGS = ([1, 2, 5],)',
      viz: { pointers: ['x', 'c'], lists: ['ok'] },
      tests: ssCommon + ssSplit,
    },
  ],
};
