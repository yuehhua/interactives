const gaCommon = `
import random

def ref(x, y):
    m, n = len(x), len(y)
    s = [[0] * (n + 1) for _ in range(m + 1)]
    for j in range(n + 1):
        s[0][j] = -2 * j
    for i in range(1, m + 1):
        s[i][0] = -2 * i
        for j in range(1, n + 1):
            sig = 1 if x[i - 1] == y[j - 1] else -1
            s[i][j] = max(s[i - 1][j - 1] + sig, s[i - 1][j] - 2, s[i][j - 1] - 2)
    return s[m][n]

def rstr(rng, n):
    return "".join(rng.choice("ACGT") for _ in range(n))

PAIRS = [("GATTACA", "GACTTGCA"), ("KITTEN", "SITTING"), ("ACGT", "TGCA"), ("A", "AAAA"), ("GAT", "GAT")]
`;
const gaScore = (entry) => `
def _check(ns, x, y):
    got = need(ns, "${entry}")(x, y)
    want = ref(x, y)
    if got != want:
        raise AssertionError(f"{x!r} vs {y!r}: returned {short(got)}; the best score is {want}.")

def t_lecture(ns): _check(ns, "GATTACA", "GACTTGCA")
def t_pairs(ns):
    for x, y in PAIRS:
        _check(ns, x, y)
def t_random(ns):
    rng = random.Random(3)
    for _ in range(10):
        _check(ns, rstr(rng, rng.randint(1, 9)), rstr(rng, rng.randint(1, 9)))
def t_empty(ns): _check(ns, "", "")
def t_one_empty(ns): _check(ns, "ACG", "")
def t_short(ns): _check(ns, "A", "AAAA")
def t_perf(ns):
    rng = random.Random(1)
    _check(ns, rstr(rng, 120), rstr(rng, 120))

TESTS = [
    ("GATTACA vs GACTTGCA scores +3", "basic", t_lecture),
    ("five fixed pairs", "basic", t_pairs),
    ("10 random DNA pairs", "basic", t_random),
    ("two empty strings score 0", "edge", t_empty),
    ("against an empty string: one gap per letter", "edge", t_one_empty),
    ("A vs AAAA: one match and three gaps = -5", "edge", t_short),
    ("two 120-letter strings within budget", "perf", t_perf, 400000),
]
`;
const gaTrace = `
def col(a, b):
    if a == "-" and b == "-":
        raise AssertionError("A column has two gaps; that is never allowed.")
    if a == "-" or b == "-":
        return -2
    return 1 if a == b else -1

def _check(ns, x, y):
    got = need(ns, "align")(x, y)
    if not (isinstance(got, (tuple, list)) and len(got) == 2 and all(isinstance(r, str) for r in got)):
        raise AssertionError(f"Return a pair of strings (top, bottom), not {short(got)}.")
    top, bot = got
    if len(top) != len(bot):
        raise AssertionError(f"{x!r} vs {y!r}: the rows {top!r} and {bot!r} have different lengths.")
    if top.replace("-", "") != x or bot.replace("-", "") != y:
        raise AssertionError(f"{x!r} vs {y!r}: without the gaps your rows read {top.replace('-', '')!r} and {bot.replace('-', '')!r}.")
    score = sum(col(a, b) for a, b in zip(top, bot))
    want = ref(x, y)
    if score != want:
        raise AssertionError(f"{x!r} vs {y!r}: your alignment {top!r} / {bot!r} scores {score}; the best is {want}.")

def t_lecture(ns): _check(ns, "GATTACA", "GACTTGCA")
def t_pairs(ns):
    for x, y in PAIRS:
        _check(ns, x, y)
def t_random(ns):
    rng = random.Random(6)
    for _ in range(10):
        _check(ns, rstr(rng, rng.randint(1, 9)), rstr(rng, rng.randint(1, 9)))
def t_empty(ns): _check(ns, "", "")
def t_one_empty(ns): _check(ns, "", "TAG")
def t_other_empty(ns): _check(ns, "TAG", "")

TESTS = [
    ("GATTACA vs GACTTGCA: a +3 alignment", "basic", t_lecture),
    ("five fixed pairs", "basic", t_pairs),
    ("10 random DNA pairs", "basic", t_random),
    ("two empty strings", "edge", t_empty),
    ("empty top row: all gaps on top", "edge", t_one_empty),
    ("empty bottom row: all gaps below", "edge", t_other_empty),
]
`;
window.LESSON = {
  id: 'global-alignment',
  title: 'Global Alignment: Score Instead of Count',
  topic: 'Dynamic programming',
  intro: `Edit distance says <i>how different</i> two strings are. An <b>alignment</b> says <i>where</i>: slide both
    strings into columns, with gaps allowed but never two in one column, and score each column: match
    <b>+1</b>, mismatch <b>&minus;1</b>, gap <b>&minus;2</b>. A <b>global alignment</b> is the highest-scoring way to
    line them up end to end. The table is the LCS table with a new cell formula:
    <code>S[i][j] = max(S[i-1][j-1] + &sigma;, S[i-1][j] - 2, S[i][j-1] - 2)</code>.`,
  levels: [
    {
      id: 'fill',
      title: 'Fill the score table',
      entry: 'align_score',
      brief: `The base row and column are filled: aligning a prefix against nothing costs one gap per letter, so
        <code>S[0][j] = -2j</code> and <code>S[i][0] = -2i</code>. Fill in the cell: the best of the diagonal (pair
        the two letters, <code>+1</code> or <code>-1</code>), up (letter of <code>x</code> against a gap) and left
        (letter of <code>y</code> against a gap). <code>GATTACA</code> against <code>GACTTGCA</code> scores
        <b>+3</b>.`,
      hints: [
        '<code>sig = 1 if x[i - 1] == y[j - 1] else -1</code>; note the 0-based string index.',
        '<code>S[i][j] = max(S[i - 1][j - 1] + sig, S[i - 1][j] - 2, S[i][j - 1] - 2)</code>',
      ],
      starter: `def align_score(x, y):
    """Best global alignment score: match +1, mismatch -1, gap -2."""
    m, n = len(x), len(y)
    S = [[0] * (n + 1) for _ in range(m + 1)]
    for j in range(n + 1):
        S[0][j] = -2 * j
    for i in range(1, m + 1):
        S[i][0] = -2 * i
        for j in range(1, n + 1):
            pass  # TODO: the best of diagonal (+1 match / -1 mismatch), up - 2 and left - 2
    return S[m][n]
`,
      reflect: 'In one sentence: compared with the LCS table, which two things changed and which stayed the same?',
      demo: 'DEMO_ARGS = ("GATTACA", "GACTTGCA")',
      viz: { pointers: ['i', 'j'], lists: ['S'] },
      tests: gaCommon + gaScore('align_score'),
    },
    {
      id: 'trace',
      title: 'Trace back the alignment',
      entry: 'align',
      brief: `The score does not show the columns. Walk back from the corner, building the two rows backwards. At
        <code>(i, j)</code>, find which neighbor produced <code>S[i][j]</code>: <b>diagonal</b> writes
        <code>x[i-1]</code> over <code>y[j-1]</code>; <b>up</b> writes <code>x[i-1]</code> over <code>-</code>;
        <b>left</b> writes <code>-</code> over <code>y[j-1]</code>. The diagonal case is done; add the other two.`,
      hints: [
        'Up: when <code>i &gt; 0</code> and <code>S[i][j] == S[i - 1][j] - 2</code>: append <code>x[i - 1]</code> and <code>"-"</code>, then <code>i -= 1</code>.',
        'Otherwise it must be left: append <code>"-"</code> and <code>y[j - 1]</code>, then <code>j -= 1</code>.',
      ],
      starter: `def align(x, y):
    """Return (top, bottom): x and y with '-' gaps, in an alignment of the best score."""
    m, n = len(x), len(y)
    S = [[0] * (n + 1) for _ in range(m + 1)]
    for j in range(n + 1):
        S[0][j] = -2 * j
    for i in range(1, m + 1):
        S[i][0] = -2 * i
        for j in range(1, n + 1):
            sig = 1 if x[i - 1] == y[j - 1] else -1
            S[i][j] = max(S[i - 1][j - 1] + sig, S[i - 1][j] - 2, S[i][j - 1] - 2)
    top, bot = [], []
    i, j = m, n
    while i > 0 or j > 0:
        if i > 0 and j > 0 and S[i][j] == S[i - 1][j - 1] + (1 if x[i - 1] == y[j - 1] else -1):
            top.append(x[i - 1]); bot.append(y[j - 1])
            i -= 1; j -= 1
        else:
            break  # TODO: up (x letter over a gap) or left (a gap over the y letter)
    return "".join(reversed(top)), "".join(reversed(bot))
`,
      reflect: 'In one sentence: why does the walk always reach (0, 0), even along the edges of the table?',
      demo: 'DEMO_ARGS = ("GATTACA", "GACTTGCA")',
      viz: { pointers: ['i', 'j'], lists: ['top', 'bot'] },
      tests: gaCommon + gaTrace,
    },
    {
      id: 'free-ends',
      title: 'Find the bug: free gaps at the ends',
      entry: 'align_score',
      brief: `This scorer copied its base cases from the LCS table: row 0 and column 0 are all <b>0</b>. The cell
        formula is right, yet <code>A</code> against <code>AAAA</code> scores <b>+1</b> instead of <b>&minus;5</b>:
        the three extra letters slip past the start for free. In a <i>global</i> alignment every column counts, the
        ones at the ends too. Fix the base cases.`,
      hints: [
        'Aligning the first <code>j</code> letters of <code>y</code> against nothing needs <code>j</code> gaps.',
        '<code>S[0][j] = -2 * j</code> and <code>S[i][0] = -2 * i</code>.',
      ],
      starter: `def align_score(x, y):
    """Best global alignment score: match +1, mismatch -1, gap -2."""
    m, n = len(x), len(y)
    S = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            sig = 1 if x[i - 1] == y[j - 1] else -1
            S[i][j] = max(S[i - 1][j - 1] + sig, S[i - 1][j] - 2, S[i][j - 1] - 2)
    return S[m][n]
`,
      reflect: 'In one sentence: what kind of question would a table with free gaps at the ends answer instead?',
      demo: 'DEMO_ARGS = ("A", "AAAA")',
      viz: { pointers: ['i', 'j'], lists: ['S'] },
      tests: gaCommon + gaScore('align_score'),
    },
  ],
};
