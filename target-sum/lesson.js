const tsCommon = `
import random
from itertools import product

def ref_count(nums, t):
    ways = [1] + [0] * t
    for x in nums:
        for c in range(t, x - 1, -1):
            ways[c] += ways[c - x]
    return ways[t]

def ref_signs(nums, target):
    s = sum(nums)
    if abs(target) > s or (s + target) % 2:
        return 0
    return ref_count(nums, (s + target) // 2)
`;
const tsCount = `
def _check(ns, nums, t):
    got = need(ns, "count_subsets")(list(nums), t)
    want = ref_count(nums, t)
    if got != want:
        raise AssertionError(f"{nums}, sum {t}: returned {short(got)}; there are {want} subsets.")

def t_ones(ns): _check(ns, [1, 1, 1, 1, 1], 4)
def t_all(ns):
    for t in range(0, 12):
        _check(ns, [1, 2, 3, 4], t)
def t_random(ns):
    rng = random.Random(5)
    for _ in range(10):
        _check(ns, [rng.randint(1, 9) for _ in range(rng.randint(1, 8))], rng.randint(0, 25))
def t_empty(ns): _check(ns, [], 0)
def t_zeros(ns): _check(ns, [0, 0, 2], 2)
def t_none(ns): _check(ns, [4, 6], 5)
def t_perf(ns):
    rng = random.Random(3)
    _check(ns, [rng.randint(1, 30) for _ in range(40)], 500)

TESTS = [
    ("five 1s: 5 subsets sum to 4", "basic", t_ones),
    ("1, 2, 3, 4: every sum 0 to 11", "basic", t_all),
    ("10 random lists", "basic", t_random),
    ("no numbers: one subset (the empty one) sums to 0", "edge", t_empty),
    ("zeros double the count: 0, 0, 2 has 4 subsets summing to 2", "edge", t_zeros),
    ("no subset sums to 5", "edge", t_none),
    ("40 numbers, sum 500, within budget", "perf", t_perf, 400000),
]
`;
const tsSigns = `
def brute(nums, target):
    return sum(1 for signs in product([1, -1], repeat=len(nums)) if sum(s * x for s, x in zip(signs, nums)) == target)

def _check(ns, nums, target):
    got = need(ns, "target_sum")(list(nums), target)
    want = ref_signs(nums, target)
    if got != want:
        raise AssertionError(f"{nums}, target {target}: returned {short(got)}; there are {want} sign choices.")

def t_lc(ns): _check(ns, [1, 1, 1, 1, 1], 3)
def t_brute(ns):
    rng = random.Random(7)
    for _ in range(10):
        nums = [rng.randint(0, 6) for _ in range(rng.randint(1, 8))]
        target = rng.randint(-10, 10)
        if brute(nums, target) != ref_signs(nums, target):
            raise AssertionError("reference mismatch")
        _check(ns, nums, target)
def t_neg(ns): _check(ns, [1, 2, 3], -2)
def t_parity(ns): _check(ns, [1, 1, 1], 2)
def t_far(ns): _check(ns, [1, 2], 10)
def t_farneg(ns): _check(ns, [1, 2], -10)
def t_one(ns): _check(ns, [1], 1)
def t_perf(ns):
    rng = random.Random(8)
    _check(ns, [rng.randint(1, 30) for _ in range(40)], 40)

TESTS = [
    ("five 1s, target 3: 5 ways", "basic", t_lc),
    ("10 random lists match trying every sign", "basic", t_brute),
    ("a negative target", "basic", t_neg),
    ("total and target of different parity: 0 ways", "edge", t_parity),
    ("target beyond the total: 0 ways", "edge", t_far),
    ("target below minus the total: 0 ways", "edge", t_farneg),
    ("a single 1 makes +1 one way", "edge", t_one),
    ("40 numbers (2^40 sign choices) within budget", "perf", t_perf, 400000),
]
`;
window.LESSON = {
  id: 'target-sum',
  title: 'Target Sum: Counting Instead of Yes/No',
  topic: 'Dynamic programming',
  intro: `Put <b>+</b> or <b>&minus;</b> in front of each of five 1s. How many ways give <b>3</b>? Call the plus
    group <i>P</i> and the minus group <i>N</i>: <i>P</i> &minus; <i>N</i> = 3 and <i>P</i> + <i>N</i> = 5, so
    <i>P</i> = 4. The question becomes: how many subsets sum to 4? That is the subset-sum table with <b>+</b> where it
    had <b>or</b>: <code>ways[i][c] = ways[i-1][c] + ways[i-1][c - x]</code>. Answer: 5.`,
  levels: [
    {
      id: 'count',
      title: 'Count the subsets',
      entry: 'count_subsets',
      brief: `<code>ways[i][c]</code> counts the subsets of the first <code>i</code> numbers that sum to
        <code>c</code>; <code>ways[0][0] = 1</code> (the empty subset). The "skip" count is written. Add the "take"
        count when <code>x</code> fits. Step through five 1s with sum 4 and watch Pascal's triangle appear.`,
      hints: [
        'The subsets that take <code>x</code> are the subsets of the earlier numbers that sum to <code>c - x</code>.',
        '<code>ways[i][c] += ways[i - 1][c - x]</code> inside an <code>if x &lt;= c</code>.',
      ],
      starter: `def count_subsets(nums, t):
    """How many subsets of nums (by position) add up to t."""
    n = len(nums)
    ways = [[0] * (t + 1) for _ in range(n + 1)]
    ways[0][0] = 1
    for i in range(1, n + 1):
        x = nums[i - 1]
        for c in range(t + 1):
            ways[i][c] = ways[i - 1][c]          # subsets that skip x
            pass  # TODO: add the subsets that take x, if it fits
    return ways[n][t]
`,
      reflect: 'In one sentence: why is "or" replaced by "+" when the question changes from "can we" to "how many"?',
      demo: 'DEMO_ARGS = ([1, 1, 1, 1, 1], 4)',
      viz: { pointers: ['i', 'c', 'x'], lists: ['ways'] },
      tests: tsCommon + tsCount,
    },
    {
      id: 'signs',
      title: 'From signs to a subset',
      entry: 'target_sum',
      brief: `Now the real question: how many ways to put signs on <code>nums</code> so the total is
        <code>target</code>? Turn it into a subset count: the plus group must sum to
        <code>P = (total + target) / 2</code>. Two cases have no answer at all: the target is beyond
        <code>&plusmn;total</code>, or <code>total + target</code> is odd. Fill in the conversion.`,
      hints: [
        'Guard first: <code>if abs(target) &gt; total or (total + target) % 2 == 1: return 0</code>.',
        'Then <code>P = (total + target) // 2</code> and return <code>count(P)</code>.',
      ],
      starter: `def target_sum(nums, target):
    """Number of ways to put + or - before each number so they add up to target."""
    def count(t):
        ways = [1] + [0] * t
        for x in nums:
            for c in range(t, x - 1, -1):
                ways[c] += ways[c - x]
        return ways[t]

    total = sum(nums)
    return 0  # TODO: return 0 if no plus group works; otherwise count the subsets summing to P
`,
      reflect: 'In one sentence: why is (total + target) / 2 the sum of the plus group?',
      demo: 'DEMO_ARGS = ([1, 1, 1, 1, 1], 3)',
      viz: { pointers: ['total', 't', 'x', 'c'], lists: ['ways'] },
      tests: tsCommon + tsSigns,
    },
  ],
};
