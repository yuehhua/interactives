window.MANIFEST = [
  {
    "id": "lookup-cost",
    "path": "lookup-cost/",
    "topic": "Introduction",
    "title": "Why Structure Matters: Finding the Charger",
    "blurb": "Count the steps of searching a loose bag versus a labelled one, and watch the gap grow with size.",
    "levelIds": [
      "scan",
      "index",
      "payoff"
    ],
    "kind": "explorer"
  },
  {
    "id": "memory-strip",
    "path": "memory-strip/",
    "topic": "Memory model",
    "title": "Memory Is a Numbered Strip of Bytes",
    "blurb": "Memory is one long strip of numbered bytes: declare variables and watch them claim bytes, read the same bytes as different types, and jump to any address in one step.",
    "levelIds": [
      "bytes",
      "types",
      "ram"
    ],
    "kind": "explorer"
  },
  {
    "id": "address-formula",
    "path": "address-formula/",
    "topic": "Memory model",
    "title": "Position by Formula: Why a[i] Is One Step",
    "blurb": "Why reading a[i] costs one step: compute any element's address from base + i x size, then find seats in a 2-D cinema and voxels in a 3-D CT scan by skipping whole rows and slices.",
    "levelIds": [
      "one-d",
      "two-d",
      "three-d"
    ],
    "kind": "explorer"
  },
  {
    "id": "array-doubling",
    "path": "array-doubling/",
    "topic": "Memory model",
    "title": "Growing an Array: Doubling and Amortized O(1)",
    "blurb": "A full array must be copied to grow. Push items under grow-by-one and grow-by-doubling, watch the copies pile up, and see why doubling makes the average push O(1).",
    "levelIds": [
      "push",
      "total",
      "amortized"
    ],
    "kind": "explorer"
  },
  {
    "id": "dynamic-array",
    "path": "dynamic-array/",
    "topic": "Arrays and memory",
    "title": "Arrays: Index Formulas and Growing",
    "blurb": "Compute a cinema seat's memory address, then fix an array that grows one slot at a time.",
    "levelIds": [
      "address",
      "growth"
    ]
  },
  {
    "id": "stack-matcher",
    "path": "stack-matcher/",
    "topic": "Stacks and queues",
    "title": "Stacks: Matching Brackets and Back Buttons",
    "blurb": "Match brackets with a stack, then fix a browser whose Forward button points at the wrong timeline.",
    "levelIds": [
      "match",
      "history"
    ]
  },
  {
    "id": "circular-queue",
    "path": "circular-queue/",
    "topic": "Stacks and queues",
    "title": "Queues: The Circular Ticket Buffer",
    "blurb": "Serve waiting-room tickets first-come, first-served from a fixed array that wraps around.",
    "levelIds": [
      "enqueue",
      "dequeue"
    ]
  },
  {
    "id": "linked-list",
    "path": "linked-list/",
    "topic": "Linked lists",
    "title": "Linked Lists: The Ward-Round List",
    "blurb": "Keep a ward-round list with nodes and pointers, then reverse it with the three-pointer dance.",
    "levelIds": [
      "edit",
      "reverse"
    ]
  },
  {
    "id": "binary-search",
    "path": "binary-search/",
    "topic": "Searching",
    "title": "Binary Search: Guess the Number",
    "blurb": "Guess the number in 7 tries: write binary search, fix its infinite loop, find the first match.",
    "levelIds": [
      "fill",
      "stuck",
      "first"
    ]
  },
  {
    "id": "bst",
    "path": "bst/",
    "topic": "Trees and search trees",
    "title": "Binary Search Trees: Grow and Walk",
    "blurb": "Grow a binary search tree one key at a time, then walk it three ways.",
    "levelIds": [
      "insert",
      "walk"
    ]
  },
  {
    "id": "trie",
    "path": "trie/",
    "topic": "Trees and search trees",
    "title": "Tries: Autocomplete for Gene Names",
    "blurb": "Autocomplete gene and drug names: store words in a trie and list everything under a prefix.",
    "levelIds": [
      "insert",
      "autocomplete"
    ]
  },
  {
    "id": "bubble-sort",
    "path": "bubble-sort/",
    "topic": "Elementary sorting",
    "title": "Bubble Sort: Swap Neighbours",
    "blurb": "Swap neighbours until sorted, then make the best case linear with an early exit.",
    "levelIds": [
      "fill",
      "early-exit"
    ]
  },
  {
    "id": "insertion-sort",
    "path": "insertion-sort/",
    "topic": "Elementary sorting",
    "title": "Insertion Sort: Sort Like Playing Cards",
    "blurb": "Insert each card into the sorted part, then fix a version that breaks ties the wrong way.",
    "levelIds": [
      "fill",
      "stable"
    ]
  },
  {
    "id": "selection-sort",
    "path": "selection-sort/",
    "topic": "Elementary sorting",
    "title": "Selection Sort: Pick the Minimum",
    "blurb": "Repeatedly select the minimum, then hunt down an off-by-one that skips the last item.",
    "levelIds": [
      "fill",
      "range"
    ]
  },
  {
    "id": "merge-sort",
    "path": "merge-sort/",
    "topic": "Divide-and-conquer sorting",
    "title": "Merge Sort: Divide, Then Merge",
    "blurb": "Write the merge step that does all the work, then fix a merge that breaks ties the wrong way.",
    "levelIds": [
      "fill",
      "stable"
    ]
  },
  {
    "id": "quicksort",
    "path": "quicksort/",
    "topic": "Divide-and-conquer sorting",
    "title": "Quicksort: Partition and Conquer",
    "blurb": "Write the in-place partition, then survive already-sorted input with a random pivot.",
    "levelIds": [
      "fill",
      "random-pivot"
    ]
  },
  {
    "id": "heaps",
    "path": "heaps/",
    "topic": "Priority queues",
    "title": "Heaps: Sift Up, Sift Down",
    "blurb": "Build the two moves that make a priority queue work, then rescue an extract-max stuck in an infinite loop.",
    "levelIds": [
      "insert",
      "extract"
    ]
  },
  {
    "id": "heap-sort",
    "path": "heap-sort/",
    "topic": "Priority queues",
    "title": "Heap Sort and the Top-k Monitor",
    "blurb": "Sort by building a max-heap and extracting it, then keep only the top k of an endless stream.",
    "levelIds": [
      "sort",
      "topk"
    ]
  },
  {
    "id": "counting-sort",
    "path": "counting-sort/",
    "topic": "Linear-time sorting",
    "title": "Counting Sort at Scale",
    "blurb": "Sort 200 sequencing quality scores without comparing them, then hunt down a stability bug.",
    "levelIds": [
      "fill",
      "stable"
    ]
  },
  {
    "id": "radix-sort",
    "path": "radix-sort/",
    "topic": "Linear-time sorting",
    "title": "Radix Sort: Digit by Digit",
    "blurb": "Sort patient chart IDs one digit at a time, then discover why every pass must be stable.",
    "levelIds": [
      "fill",
      "stable"
    ]
  },
  {
    "id": "bucket-sort",
    "path": "bucket-sort/",
    "topic": "Linear-time sorting",
    "title": "Bucket Sort: Filing into Drawers",
    "blurb": "File lab values into drawers, then fix what happens when the data is not evenly spread.",
    "levelIds": [
      "fill",
      "skew"
    ]
  },
  {
    "id": "coin-change-greedy",
    "path": "coin-change-greedy/",
    "topic": "Greedy algorithms",
    "title": "Coin Change: Take the Biggest Coin",
    "blurb": "Pay with the biggest coin that fits, catch a smallest-first bug, then find a coin system where greedy is not safe.",
    "levelIds": [
      "fill",
      "wrong-order",
      "counterexample"
    ]
  },
  {
    "id": "activity-selection",
    "path": "activity-selection/",
    "topic": "Greedy algorithms",
    "title": "Activity Selection: The Greedy Choice",
    "blurb": "Schedule the most meeting-room requests, then expose a tempting greedy rule that is wrong.",
    "levelIds": [
      "fill",
      "wrong-rule"
    ]
  },
  {
    "id": "fractional-knapsack",
    "path": "fractional-knapsack/",
    "topic": "Greedy algorithms",
    "title": "Fractional Knapsack: Best Value per Kilogram",
    "blurb": "Fill a pack by value per kilogram, catch the most-valuable-first trap, then see why 0/1 items break the rule.",
    "levelIds": [
      "fill",
      "wrong-rule",
      "zero-one"
    ]
  },
  {
    "id": "offline-caching",
    "path": "offline-caching/",
    "topic": "Greedy algorithms",
    "title": "Offline Caching: Evict the Page Needed Last",
    "blurb": "Count cache misses for LRU, then evict the page needed furthest in the future and fix a min-versus-max bug.",
    "levelIds": [
      "lru",
      "furthest",
      "wrong-rule"
    ]
  },
  {
    "id": "route-dp",
    "path": "route-dp/",
    "topic": "Dynamic programming",
    "title": "Cheapest Route",
    "blurb": "Cheapest-road-first costs 12 on a small map; the cheapest route costs 7. Fill a table that solves each stop once and recover the route.",
    "levelIds": [
      "greedy",
      "fill",
      "route",
      "general"
    ]
  },
  {
    "id": "rod-cutting",
    "path": "rod-cutting/",
    "topic": "Dynamic programming",
    "title": "Rod Cutting: From Exponential to a Table",
    "blurb": "Cut a steel rod for maximum revenue: write the exponential recursion, fix a memo that never remembers, then fill the table smallest first.",
    "levelIds": [
      "naive",
      "memo",
      "bottom-up"
    ]
  },
  {
    "id": "knapsack-dp",
    "path": "knapsack-dp/",
    "topic": "Dynamic programming",
    "title": "0-1 Knapsack: The Moving Truck",
    "blurb": "Pack a moving truck with 200 kg of room: fill the take-or-leave table, trace back which items go, and see why greedy by ratio gets $640 instead of $880.",
    "levelIds": [
      "cell",
      "traceback",
      "greedy"
    ]
  },
  {
    "id": "coin-change-dp",
    "path": "coin-change-dp/",
    "topic": "Dynamic programming",
    "title": "Coin Change: The Table That Pays $6 with Two Coins",
    "blurb": "Greedy pays $6 with three coins of 1, 3, 4; the table pays it with two. Fill one cell per amount, trace back the coins, then replace the greedy cashier.",
    "levelIds": [
      "fill",
      "coins",
      "greedy"
    ]
  },
  {
    "id": "subset-sum",
    "path": "subset-sum/",
    "topic": "Dynamic programming",
    "title": "Subset Sum: Yes or No in a Table",
    "blurb": "Can 1, 5, 11, 5 split into two equal piles? Fill a yes/no knapsack table, then fix a one-row version that uses a number twice.",
    "levelIds": [
      "fill",
      "split"
    ]
  },
  {
    "id": "target-sum",
    "path": "target-sum/",
    "topic": "Dynamic programming",
    "title": "Target Sum: Counting Instead of Yes/No",
    "blurb": "How many ways do signs on five 1s make 3? Turn signs into a subset, then count with the subset-sum table, + in place of or.",
    "levelIds": [
      "count",
      "signs"
    ]
  },
  {
    "id": "lcs",
    "path": "lcs/",
    "topic": "Dynamic programming",
    "title": "Longest Common Subsequence: Fill the Table",
    "blurb": "Fill the common-subsequence table for two strings, walk back to print the shared letters, then fix a mismatch rule that forgets a neighbour.",
    "levelIds": [
      "fill",
      "trace",
      "wrong-mismatch"
    ]
  },
  {
    "id": "edit-distance",
    "path": "edit-distance/",
    "topic": "Dynamic programming",
    "title": "Edit Distance: How Far Apart Are Two Strings?",
    "blurb": "Count the fewest inserts, deletes and substitutions between two strings, fix a match that is not free, then memoise a recursion that would outlive the universe.",
    "levelIds": [
      "fill",
      "free-match",
      "memo"
    ]
  },
  {
    "id": "global-alignment",
    "path": "global-alignment/",
    "topic": "Dynamic programming",
    "title": "Global Alignment: Score Instead of Count",
    "blurb": "Score columns +1, -1, -2: fill the alignment table, trace back the two gapped rows, then fix base cases that make end gaps free.",
    "levelIds": [
      "fill",
      "trace",
      "free-ends"
    ]
  },
  {
    "id": "bfs",
    "path": "bfs/",
    "topic": "Graphs",
    "title": "Breadth-First Search: Who Is Exposed on Day k?",
    "blurb": "Walk a ward's contact graph with a queue to find who is exposed on day k, fix a bug that overwrites distances, then recover the chain of transmission.",
    "levelIds": [
      "fill",
      "visited",
      "path"
    ]
  },
  {
    "id": "dfs",
    "path": "dfs/",
    "topic": "Graphs",
    "title": "Depth-First Search: Where Does the Chain Go?",
    "blurb": "Dive down a contact chain with discovery and finish stamps, fix a clock that forgets to tick, then spot a cycle by meeting a gray vertex.",
    "levelIds": [
      "fill",
      "clock",
      "cycle"
    ]
  },
  {
    "id": "topological-sort",
    "path": "topological-sort/",
    "topic": "Graphs",
    "title": "Topological Sort: In What Order May the Team Act?",
    "blurb": "Order an incident-response plan with Kahn's algorithm, detect the deadlock a cycle creates, and fix a task that starts too early.",
    "levelIds": [
      "fill",
      "cycle",
      "duplicates"
    ]
  },
  {
    "id": "dijkstra",
    "path": "dijkstra/",
    "topic": "Shortest paths",
    "title": "Dijkstra: The Fastest Route to Ward 7",
    "blurb": "Get the crash cart to ward 7: write relaxation with a heap, return the route, then catch the covered walkway that silently makes Dijkstra answer 6 instead of 3.",
    "levelIds": [
      "relax",
      "path",
      "walkway"
    ]
  },
  {
    "id": "bellman-ford",
    "path": "bellman-ford/",
    "topic": "Shortest paths",
    "title": "Bellman-Ford: When a Shortcut Saves Time",
    "blurb": "Relax every corridor |V|-1 times, detect a loop that saves four minutes per lap, and fix a detector that cries wolf on tight corridors.",
    "levelIds": [
      "passes",
      "cycle",
      "false-alarm"
    ]
  }
];
