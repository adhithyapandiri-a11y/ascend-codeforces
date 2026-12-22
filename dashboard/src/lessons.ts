export const links: Record<string, string> = {
  "Python data structures":
    "https://docs.python.org/3/tutorial/datastructures.html",
  "Time complexity": "https://usaco.guide/bronze/time-comp",
  Simulation: "https://usaco.guide/bronze/simulation",
  "Complete search": "https://usaco.guide/bronze/intro-complete",
  "GCD and LCM": "https://cp-algorithms.com/algebra/euclid-algorithm.html",
  Divisors: "https://cp-algorithms.com/algebra/divisors.html",
  "Sieve of Eratosthenes":
    "https://cp-algorithms.com/algebra/sieve-of-eratosthenes.html",
  "Python collections": "https://docs.python.org/3/library/collections.html",
  Sorting: "https://usaco.guide/bronze/intro-sorting",
  "Sets and maps": "https://usaco.guide/bronze/intro-sets",
  "Greedy algorithms": "https://usaco.guide/bronze/intro-greedy",
  "Prefix sums": "https://usaco.guide/silver/prefix-sums",
  "Two pointers": "https://usaco.guide/silver/two-pointers",
  "Binary search": "https://usaco.guide/silver/binary-search-sorted-array",
  "Binary search on the answer": "https://usaco.guide/silver/binary-search",
  "Graph traversal": "https://usaco.guide/silver/graph-traversal",
  "Flood fill": "https://usaco.guide/silver/flood-fill",
  "Dynamic programming": "https://usaco.guide/gold/intro-dp",
  "CSES problem set": "https://cses.fi/problemset/",
  "CP Algorithms": "https://cp-algorithms.com/",
  "USACO Silver": "https://usaco.guide/silver",
  "Codeforces problemset": "https://codeforces.com/problemset/",
  "Python math": "https://docs.python.org/3/library/math.html",
  "Python heaps": "https://docs.python.org/3/library/heapq.html",
  "Python itertools": "https://docs.python.org/3/library/itertools.html",
  "Python integers":
    "https://docs.python.org/3/library/stdtypes.html#bitwise-operations-on-integer-types",
};
export const levels = [
  "Unexplored",
  "Learning",
  "Practicing",
  "Comfortable",
  "Mastered",
];
export const phases = [
  [
    "Python foundations",
    1,
    800,
    "Estimate the cost of a solution from its loops and constraints.",
  ],
  [
    "Logical thinking",
    4,
    800,
    "Solve 7 of 10 fresh 800s independently within 25 minutes each.",
  ],
  [
    "Math and number theory",
    4,
    900,
    "Replace a long simulation with an equation and justify it.",
  ],
  [
    "Arrays, strings and hashing",
    4,
    900,
    "Solve 5 of 10 fresh 900s and avoid repeated scans.",
  ],
  [
    "Greedy and constructive",
    4,
    1000,
    "Explain why a choice is safe. Break a wrong rule with a small test.",
  ],
  [
    "Searching and optimization",
    5,
    1100,
    "Solve 5 of 10 fresh 1000s without seeing tags.",
  ],
  [
    "Recursion and data structures",
    4,
    1100,
    "Choose a structure by what you need to insert, find or remove.",
  ],
  [
    "Graphs and trees",
    4,
    1200,
    "Traverse an unfamiliar grid and explain what visited means.",
  ],
  [
    "Dynamic programming",
    4,
    1200,
    "Define states, base cases and transitions for a new problem.",
  ],
  [
    "Advanced topics",
    0,
    1400,
    "Pick one specialization at a time. Revisit fundamentals as needed.",
  ],
] as const;
export type Topic = {
  phase: number;
  title: string;
  tags: string[];
  ref: string;
  body: string;
  code: string;
  quiz: string;
};
export const topics: Topic[] = [];
function add(
  phase: number,
  title: string,
  tags: string,
  ref: string,
  body: string,
  code: string,
  quiz: string,
) {
  topics.push({ phase, title, tags: tags.split("|"), ref, body, code, quiz });
}
add(
  0,
  "Time complexity",
  "implementation",
  "Time complexity",
  "Count how often the busiest operation runs. One scan of n items is O(n). Comparing every pair costs O(n²). At n = 100,000 that second approach can take billions of comparisons. Always check the sum of input sizes across test cases.",
  "a = [2, 5, 7, 8]\nprint(sum(x > 4 for x in a))",
  "Double the input. How does the work change for a single loop, nested loops and repeated halving?",
);
add(
  0,
  "Input, loops and test cases",
  "implementation",
  "Python data structures",
  "Read the statement’s input format line by line. Split a line into tokens, then convert each token to an integer. Initialize a new answer inside each test case.",
  "for _ in range(int(input())):\n    n = int(input())\n    a = list(map(int, input().split()))\n    print(min(a), max(a))",
  "Which values must reset between test cases?",
);
add(
  0,
  "Python collections",
  "implementation|strings",
  "Python data structures",
  "A list keeps order and duplicates. A set keeps distinct values. A dictionary relates a key to a value. Use a tuple for a fixed pair and enumerate to keep track of positions.",
  "a = [4, 4, 9]\nprint(len(set(a)))\nprint({x: i for i, x in enumerate(a)})",
  "Which position of 4 survives in the dictionary?",
);
add(
  0,
  "Space complexity",
  "implementation",
  "Time complexity",
  "Count extra values held at the same time. A running total uses constant extra space. A second list grows with the input. A slice of a list also allocates a copy.",
  "a = [3, 1, 7]\nprint(sum(x*x for x in a))",
  "What changes if you put square brackets around the expression passed to sum?",
);
add(
  1,
  "Simulation",
  "implementation",
  "Simulation",
  "Write down the state after one operation. Repeat exactly that update. If two changes happen simultaneously, read both from the original state before writing the next one.",
  'position = 0\nfor step in "RLLR":\n    position += 1 if step == "R" else -1',
  "What is the smallest state you need to remember?",
);
add(
  1,
  "Case analysis and boundaries",
  "implementation|math",
  "Simulation",
  "Partition the inputs into cases that cover every possibility exactly once. Test both sides of every boundary and equality itself.",
  "def sign(x):\n    return (x > 0) - (x < 0)",
  "Test −1, 0 and 1. Can two cases ever apply together?",
);
add(
  1,
  "Counting and patterns",
  "implementation|strings",
  "Simulation",
  "Create a tiny table of inputs and outputs. Look at differences, runs and repeating blocks. Check a proposed pattern on a longer example before proving it.",
  's = "aabbaa"\nprint(sum(x != y for x,y in zip(s,s[1:])))',
  "How do you recover the number of runs for a nonempty string?",
);
add(
  1,
  "Brute force and counterexamples",
  "brute force",
  "Complete search",
  "List every possible choice once. For unordered pairs, fix the first index and start the second just after it. A simple exhaustive solver is also useful for checking a faster idea on tiny cases.",
  "a = [2, 4, 7]\nfor i in range(len(a)):\n    for j in range(i+1,len(a)):\n        print(a[i],a[j])",
  "Why are there n(n−1)/2 pairs? What happens for one item?",
);
add(
  2,
  "Parity, division and digits",
  "math",
  "Python math",
  "The remainder modulo 2 tells you parity. For positive b, a // b rounds down. Negating both the dividend and result rounds up. Dividing by 10 removes the final digit of a positive integer.",
  "a, b = 17, 5\nprint(divmod(a,b), -(-a//b))\nprint(divmod(a,10))",
  "Try 0 and exact multiples. When does adding one to floor division fail?",
);
add(
  2,
  "Progressions and distances",
  "math",
  "Python math",
  "Pair the first and last terms of an arithmetic progression. Every pair sums to the same value. Multiply that sum by the term count before dividing by two. Absolute difference measures distance along a line.",
  "first, step, n = 3, 2, 6\nlast = first + (n-1)*step\nprint(n*(first+last)//2, abs(last-first))",
  "Does your formula still work for an odd number of terms?",
);
add(
  2,
  "GCD, LCM and divisibility",
  "math|number theory",
  "GCD and LCM",
  "The common divisors of a and b also divide the remainder a % b. Repeating this reduction until b is zero leaves the greatest common divisor. Use LCM to find the first shared positive multiple.",
  "from math import gcd, lcm\nprint(gcd(18,24), lcm(18,24))",
  "Explain why replacing 24 by 24 − 18 preserves all common divisors.",
);
add(
  2,
  "Primes, factors and sieves",
  "number theory|math",
  "Sieve of Eratosthenes",
  "A composite number has a factor no larger than its square root. Test divisors through that endpoint. Divide out each factor repeatedly to factorize. For many queries, use a sieve and mark multiples from p².",
  "from math import isqrt\ndef prime(n):\n    return n >= 2 and all(n%d for d in range(2,isqrt(n)+1))",
  "Why must you include the square root for 49?",
);
add(
  2,
  "Modulo and fast powers",
  "math|number theory",
  "CP Algorithms",
  "Reduce after each addition or multiplication to keep remainders small. To raise a number to a power quickly, square the base and halve the exponent repeatedly. Each odd bit contributes one factor.",
  "print(pow(3, 13, 100))",
  "Write 13 as a sum of powers of two. Which factors do you multiply?",
);
add(
  2,
  "Counting and invariants",
  "combinatorics|math",
  "Python math",
  "Choose a combination when order is irrelevant. An invariant stays fixed under every allowed operation. If n+1 items occupy n boxes, a collision is unavoidable. Apply that idea to remainders.",
  "from math import comb, perm\nprint(comb(5,2), perm(5,2))",
  "Why must two of six integers have the same remainder modulo five?",
);
add(
  3,
  "Arrays, slices and grids",
  "implementation|arrays",
  "Python data structures",
  "A subarray is contiguous. A subsequence may skip positions. Use separate row lists in a matrix so changing one cell cannot change the same column in every row.",
  "a = [2, 3, 4]\nprint(a[::-1], a[1:]+a[:1])\ngrid = [[0]*3 for _ in range(2)]",
  "What breaks if you write [[0]*3]*2 and set grid[0][0] to 1?",
);
add(
  3,
  "Strings and character counts",
  "strings",
  "Python collections",
  "To check a palindrome compare characters in reverse order. Anagrams preserve each character count. Lexicographic comparison depends on the first unequal character or on one string being a prefix.",
  'from collections import Counter\ns = "level"\nprint(s == s[::-1], Counter(s))',
  "Can two strings with equal sets of letters fail to be anagrams?",
);
add(
  3,
  "Sorting and custom keys",
  "sortings",
  "Sorting",
  "Sorting costs O(n log n) in the worst case for Python lists. A tuple key defines a first criterion and a tie breaker. Negating a numeric criterion sorts that value in reverse.",
  "items = [(1,5),(2,1),(1,7)]\nprint(sorted(items,key=lambda p:(p[0],-p[1])))",
  "Where do ties go? What if you need the original positions?",
);
add(
  3,
  "Hashing and frequency maps",
  "data structures|implementation",
  "Sets and maps",
  "Use a set for membership and a dictionary for frequencies. Both give average constant-time lookup. Query prior values before inserting the current one to avoid pairing a position with itself.",
  "from collections import defaultdict\nfreq = defaultdict(int)\nfor x in [4,4,2]:\n    freq[x] += 1",
  "How would you count equal pairs as each new element arrives?",
);
add(
  4,
  "Greedy choices",
  "greedy",
  "Greedy algorithms",
  "Try a local choice and explain why it never makes the remaining task harder. To buy the most items on a budget, replace a chosen expensive item with a cheaper available one. This preserves the count and frees money.",
  "budget = 7\nfor x in sorted([5,2,1]):\n    if x > budget: break\n    budget -= x",
  "Would this still maximize value if items had different rewards?",
);
add(
  4,
  "Intervals and exchange arguments",
  "sortings|greedy",
  "USACO Silver",
  "For maximum count of compatible intervals, choose the earliest finish. Replacing the first interval of an optimum with this one leaves at least as much room for the rest.",
  "end = -1\nfor a,b in sorted([(1,6),(2,3),(3,4)], key=lambda p:p[1]):\n    if a >= end: end = b",
  "Show why choosing the earliest start can fail. Are touching endpoints allowed?",
);
add(
  4,
  "Constructive algorithms",
  "constructive algorithms",
  "Codeforces problemset",
  "Identify impossible inputs before building an answer. Work backwards from the constraints. A permutation with no fixed point can be made by rotating every position once when n is at least two.",
  "n = 5\nprint(*range(2,n+1),1)",
  "Check uniqueness, bounds and every position. Why does n = 1 fail?",
);
add(
  5,
  "Prefix and suffix sums",
  "data structures|implementation",
  "Prefix sums",
  "Store the sum before each position, beginning with zero. The difference of two prefixes gives a half-open interval sum in constant time. Scan backwards to compute suffixes.",
  "from itertools import accumulate\np = list(accumulate([2,5,1], initial=0))\nprint(p[3]-p[1])",
  "Which indices represent the entire array?",
);
add(
  5,
  "Difference arrays",
  "data structures",
  "Prefix sums",
  "To add a value across [l,r), record its start at l and cancel it at r. A final running total reconstructs all overlapping updates. Reserve an extra cell for the final boundary.",
  "from itertools import accumulate\nd = [0]*6\nd[1] += 4\nd[4] -= 4\nprint(list(accumulate(d))[:-1])",
  "How many operations do n positions and q range updates take?",
);
add(
  5,
  "Two pointers",
  "two pointers",
  "Two pointers",
  "In a sorted array, the smallest plus largest value bounds the remaining options for either endpoint. If the sum is too small, the left endpoint cannot work with anything. Move it forward.",
  "a = [1,3,6,7]\ni,j = 0,len(a)-1\nwhile i < j and a[i]+a[j] != 9:\n    if a[i]+a[j] < 9: i += 1\n    else: j -= 1",
  "Why does each pointer travel at most n positions?",
);
add(
  5,
  "Sliding windows",
  "two pointers",
  "Two pointers",
  "For a fixed-size window, subtract the outgoing element and add the incoming one. For a variable window of nonnegative values, shrink the left edge while the sum exceeds a limit.",
  "a = [2,4,1,3]\ns = sum(a[:2])\nfor i in range(2,len(a)):\n    s += a[i]-a[i-2]",
  "Why can a negative number break the variable-window rule?",
);
add(
  5,
  "Binary search",
  "binary search",
  "Binary search",
  "Each comparison discards half the ordered candidates. Lower bound returns the first position at least x. Upper bound returns the first position greater than x. Their difference counts x.",
  "from bisect import bisect_left, bisect_right\na = [1,3,3,6]\nprint(bisect_left(a,3),bisect_right(a,3))",
  "Where do you insert a value larger than every element?",
);
add(
  5,
  "Binary search on the answer",
  "binary search",
  "Binary search on the answer",
  "Turn optimization into a yes or no question. Find the smallest nonnegative x with x² ≥ 30. Keep a failing lower boundary and a passing upper boundary. Stop when they are neighbors.",
  "lo,hi = 0,30\nwhile hi-lo > 1:\n    m = (lo+hi)//2\n    if m*m >= 30: hi = m\n    else: lo = m\nprint(hi)",
  "Prove that every value beyond a passing value also passes.",
);
add(
  6,
  "Recursion and backtracking",
  "brute force",
  "Python itertools",
  "Choose whether to include each item. At the end of a branch, return to the previous decision. Prune only when no extension can succeed. A full subset search has 2ⁿ leaves.",
  'def visit(s):\n    if len(s)==3: print(s); return\n    visit(s+"0")\n    visit(s+"1")\nvisit("")',
  "Draw the first two levels. Where does each recursive call stop?",
);
add(
  6,
  "Bits and XOR",
  "bitmasks",
  "Python integers",
  "A bitmask stores membership using powers of two. AND tests bits, OR sets them, XOR toggles them and AND with a complemented mask clears them. Equal numbers cancel under XOR.",
  "x = 5\nprint(bin(x), x & 1, x | 2, x ^ 1, x & ~(1<<2))",
  "How do you find the unique number when every other value occurs twice?",
);
add(
  6,
  "Stacks, queues and deques",
  "data structures",
  "Python collections",
  "A stack removes the newest entry. A queue removes the oldest. Use deque for efficient removal from either end. A monotonic stack discards dominated candidates as new values arrive.",
  "from collections import deque\nq = deque([2,4,1])\nprint(q.popleft(), q.pop())",
  "How would you store unmatched opening brackets?",
);
add(
  6,
  "Heaps and priority queues",
  "data structures|greedy",
  "Python heaps",
  "A min-heap keeps its smallest value at index zero. Insertion and removing the minimum take logarithmic time. The remaining elements need not be sorted.",
  "from heapq import heapify, heappop\na = [8,2,6,1]\nheapify(a)\nprint(heappop(a))",
  "How could you repeatedly retrieve the largest value instead?",
);
add(
  7,
  "Graph representation and DFS",
  "graphs|dfs and similar",
  "Graph traversal",
  "Represent each vertex by a list of neighbors. For an undirected edge, add both directions. A stack explores a branch deeply. Mark vertices on discovery to avoid cycles.",
  "g = [[1],[0,2],[1]]\nseen, stack = {0},[0]\nwhile stack:\n    for v in g[stack.pop()]:\n        if v not in seen:\n            seen.add(v); stack.append(v)",
  "How do you count connected components if a search misses vertices?",
);
add(
  7,
  "BFS and shortest paths",
  "graphs|shortest paths",
  "Graph traversal",
  "In an unweighted graph, process vertices in increasing distance from the start using a queue. The first discovery gives the shortest edge count. Save a parent to reconstruct the path.",
  "from collections import deque\ng = [[1],[2],[]]\nq,dist = deque([0]),{0:0}\nwhile q:\n    u = q.popleft()\n    for v in g[u]:\n        if v not in dist:\n            dist[v]=dist[u]+1; q.append(v)",
  "Why can different edge weights invalidate the first discovery?",
);
add(
  7,
  "Flood fill",
  "dfs and similar|graphs",
  "Flood fill",
  "Treat walkable cells as vertices. Generate neighbors when needed and reject out-of-bounds positions before indexing. Each new search from an unvisited floor tile counts one room.",
  "r,c = 1,2\nfor dr,dc in [(1,0),(-1,0),(0,1),(0,-1)]:\n    print(r+dr,c+dc)",
  "Would diagonal movement change the number of rooms? Try CSES Counting Rooms.",
);
add(
  7,
  "Rooted trees",
  "trees",
  "Graph traversal",
  "A tree has one simple path between each pair of nodes. Choose a root and track parent and depth. Process children before parents to add subtree sizes.",
  "parent = [-1,0,0,1]\nsize = [1]*4\nfor v in [3,2,1]:\n    size[parent[v]] += size[v]\nprint(size)",
  "Why must children contribute before a parent passes on its size?",
);
add(
  8,
  "States and transitions",
  "dp",
  "Dynamic programming",
  "Define dp[i] in one sentence. For stairs with jumps of one or two, the last jump comes from i−1 or i−2. Those disjoint cases add up. Cache recursive answers or fill the table from smaller states.",
  "dp = [1,1]\nfor i in range(2,7):\n    dp.append(dp[i-1]+dp[i-2])",
  "Why is there one way to climb zero steps?",
);
add(
  8,
  "Coins and knapsack",
  "dp",
  "Dynamic programming",
  "For each item update the best value at each capacity. Descending capacities prevent using the same item twice. Ascending capacities allow repeated use as in unlimited coin change.",
  "best = [0]*8\nfor w,v in [(3,5),(4,6)]:\n    for c in range(7,w-1,-1):\n        best[c]=max(best[c],best[c-w]+v)",
  "Which entry could accidentally reuse an item with ascending updates?",
);
add(
  8,
  "Grid paths",
  "dp",
  "Dynamic programming",
  "For right and down moves, paths to each cell end at its left or top neighbor first. Set blocked cells to zero. A single row can store the previous and current row during the scan.",
  "row = [1,0,0]\nfor _ in range(3):\n    for j in range(1,3): row[j] += row[j-1]\nprint(row[-1])",
  "Trace the table for a 3 by 3 grid with its center blocked.",
);
add(
  8,
  "Increasing subsequences",
  "dp",
  "Dynamic programming",
  "Let dp[i] count the longest strictly increasing subsequence ending at i. Extend the best earlier subsequence with a smaller final value. Each index can also start a new sequence.",
  "a = [3,1,2,5]\ndp = []\nfor i,x in enumerate(a):\n    dp.append(1+max((dp[j] for j in range(i) if a[j]<x),default=0))",
  "Why might the longest subsequence end before the last position?",
);
for (const [title, tag, body, quiz] of [
  [
    "Advanced number theory",
    "number theory",
    "Study modular inverses, factorial tables, Euler’s totient and the Chinese remainder theorem.",
    "When does a modular inverse exist?",
  ],
  [
    "Range queries and disjoint sets",
    "data structures",
    "Compare Fenwick trees, segment trees and sparse tables. Explore path compression and union by size for connectivity.",
    "Which structures support updates?",
  ],
  [
    "Weighted graphs",
    "graphs",
    "Compare Dijkstra, Bellman–Ford and Floyd–Warshall. Then study spanning trees, topological order and strongly connected components.",
    "How do negative edges affect your choice?",
  ],
  [
    "Tree algorithms",
    "trees",
    "Explore Euler tours, binary lifting, lowest common ancestors and tree DP.",
    "How can a subtree become a contiguous interval?",
  ],
  [
    "Advanced DP",
    "dp",
    "Build on state design with interval, digit, bitmask and tree DP.",
    "Which information about past choices can you discard?",
  ],
  [
    "String matching",
    "strings",
    "Compare prefix functions, KMP, Z-functions, tries, rolling hashes and suffix arrays.",
    "What information can be reused after a mismatch?",
  ],
  [
    "Geometry",
    "geometry",
    "Use signed cross products to test orientation before exploring intersections and convex hulls.",
    "What does a zero cross product imply?",
  ],
  [
    "Advanced techniques",
    "brute force",
    "Compare square root decomposition, Mo’s algorithm and meet in the middle.",
    "When can you reorder queries?",
  ],
  [
    "Game theory",
    "games",
    "Start with winning and losing states. Then explore Nim and the Sprague–Grundy theorem.",
    "Which moves lead to a losing position?",
  ],
])
  add(9, title, tag, "CP Algorithms", body, "", quiz);
