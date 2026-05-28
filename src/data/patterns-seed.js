/**
 * Seed data — All 15 DSA patterns from the original reference
 */

export const CATEGORY_COLORS = {
  purple: '#8b7cf6',
  teal:   '#2dd4a8',
  coral:  '#f47660',
  amber:  '#f59e0b',
  blue:   '#3b82f6',
  pink:   '#ec4899',
};

export const CATEGORIES = [
  { id: 'all',    label: 'All' },
  { id: 'array',  label: 'Array' },
  { id: 'tree',   label: 'Tree/Graph' },
  { id: 'dp',     label: 'DP/Recur' },
  { id: 'struct', label: 'Structures' },
];

export const PATTERNS_SEED = [
  {
    slug: 'two-pointers',
    name: 'Two Pointers',
    category: 'array',
    color: CATEGORY_COLORS.purple,
    signals: [
      'Sorted array or string, find pairs/triplets summing to target',
      'Problem asks to compare elements from both ends',
      'Need to remove duplicates or partition in-place',
    ],
    problems: [
      { name: 'Two Sum II', difficulty: 'medium', leetcodeSlug: 'two-sum-ii-input-array-is-sorted', completed: false, notes: '' },
      { name: '3Sum', difficulty: 'medium', leetcodeSlug: '3sum', completed: false, notes: '' },
      { name: 'Container With Most Water', difficulty: 'medium', leetcodeSlug: 'container-with-most-water', completed: false, notes: '' },
      { name: 'Valid Palindrome', difficulty: 'easy', leetcodeSlug: 'valid-palindrome', completed: false, notes: '' },
    ],
    resources: [
      { title: 'Aditya Verma — Two Pointers', url: 'https://www.youtube.com/playlist?list=PL_z_8CaSLPWeM8BDJmIYDaoQ5zuwyxnfj', type: 'youtube' },
    ],
  },
  {
    slug: 'sliding-window',
    name: 'Sliding Window',
    category: 'array',
    color: CATEGORY_COLORS.purple,
    signals: [
      '"Contiguous subarray" or "substring" with a constraint',
      '"Maximum/minimum length window" satisfying a condition',
      'Fixed window size k — max sum, average, product',
    ],
    problems: [
      { name: 'Longest Substring Without Repeat', difficulty: 'medium', leetcodeSlug: 'longest-substring-without-repeating-characters', completed: false, notes: '' },
      { name: 'Minimum Window Substring', difficulty: 'hard', leetcodeSlug: 'minimum-window-substring', completed: false, notes: '' },
      { name: 'Best Time to Buy Stock', difficulty: 'easy', leetcodeSlug: 'best-time-to-buy-and-sell-stock', completed: false, notes: '' },
    ],
    resources: [
      { title: 'Aditya Verma — Sliding Window', url: 'https://www.youtube.com/playlist?list=PL_z_8CaSLPWeM8BDJmIYDaoQ5zuwyxnfj', type: 'youtube' },
    ],
  },
  {
    slug: 'sliding-window-strings',
    name: 'Sliding Window on Strings',
    category: 'array',
    color: CATEGORY_COLORS.purple,
    signals: [
      '"Find all anagrams", "permutation in string"',
      '"Longest substring with at most k distinct chars"',
      'Character frequency map + window shrink/grow',
    ],
    problems: [
      { name: 'Permutation in String', difficulty: 'medium', leetcodeSlug: 'permutation-in-string', completed: false, notes: '' },
      { name: 'Find All Anagrams', difficulty: 'medium', leetcodeSlug: 'find-all-anagrams-in-a-string', completed: false, notes: '' },
      { name: 'Longest Substring with K Distinct', difficulty: 'medium', leetcodeSlug: 'longest-substring-with-at-most-k-distinct-characters', completed: false, notes: '' },
    ],
    resources: [
      { title: 'Aditya Verma — Sliding Window', url: 'https://www.youtube.com/playlist?list=PL_z_8CaSLPWeM8BDJmIYDaoQ5zuwyxnfj', type: 'youtube' },
    ],
  },
  {
    slug: 'binary-search',
    name: 'Binary Search (Variants)',
    category: 'array',
    color: CATEGORY_COLORS.blue,
    signals: [
      'Array is sorted or has a monotonic property (not obviously sorted)',
      '"Find minimum/maximum value satisfying a condition"',
      '"Search in rotated array", answer space has a clear lower/upper bound',
    ],
    problems: [
      { name: 'Search Rotated Array', difficulty: 'medium', leetcodeSlug: 'search-in-rotated-sorted-array', completed: false, notes: '' },
      { name: 'Koko Eating Bananas', difficulty: 'medium', leetcodeSlug: 'koko-eating-bananas', completed: false, notes: '' },
      { name: 'Find Min in Rotated', difficulty: 'medium', leetcodeSlug: 'find-minimum-in-rotated-sorted-array', completed: false, notes: '' },
      { name: 'Median of Two Sorted Arrays', difficulty: 'hard', leetcodeSlug: 'median-of-two-sorted-arrays', completed: false, notes: '' },
    ],
    resources: [
      { title: 'Aditya Verma — Binary Search', url: 'https://www.youtube.com/playlist?list=PL_z_8CaSLPWeYfhtuKHj-9MpYb6XQJ_f2', type: 'youtube' },
    ],
  },
  {
    slug: 'tree-bfs-dfs',
    name: 'Tree BFS / DFS',
    category: 'tree',
    color: CATEGORY_COLORS.teal,
    signals: [
      'BFS: level-order traversal, shortest path in unweighted tree, level-by-level output',
      'DFS: path sum, max depth, tree validation, serialize/deserialize',
      'Any tree problem where you visit every node once',
    ],
    problems: [
      { name: 'Binary Tree Level Order', difficulty: 'medium', leetcodeSlug: 'binary-tree-level-order-traversal', completed: false, notes: '' },
      { name: 'Max Depth', difficulty: 'easy', leetcodeSlug: 'maximum-depth-of-binary-tree', completed: false, notes: '' },
      { name: 'Path Sum II', difficulty: 'medium', leetcodeSlug: 'path-sum-ii', completed: false, notes: '' },
      { name: 'Diameter of Binary Tree', difficulty: 'easy', leetcodeSlug: 'diameter-of-binary-tree', completed: false, notes: '' },
    ],
    resources: [
      { title: 'NeetCode — Trees', url: 'https://neetcode.io/roadmap', type: 'website' },
    ],
  },
  {
    slug: 'graph-traversal',
    name: 'Graph Traversal (BFS/DFS)',
    category: 'tree',
    color: CATEGORY_COLORS.teal,
    signals: [
      '"Number of islands", "connected components", "regions"',
      '"Shortest path" in unweighted graph → BFS',
      'Cycle detection, topological sort, reachability',
    ],
    problems: [
      { name: 'Number of Islands', difficulty: 'medium', leetcodeSlug: 'number-of-islands', completed: false, notes: '' },
      { name: 'Clone Graph', difficulty: 'medium', leetcodeSlug: 'clone-graph', completed: false, notes: '' },
      { name: 'Course Schedule', difficulty: 'medium', leetcodeSlug: 'course-schedule', completed: false, notes: '' },
      { name: 'Rotting Oranges', difficulty: 'medium', leetcodeSlug: 'rotting-oranges', completed: false, notes: '' },
    ],
    resources: [
      { title: 'William Fiset — Graph Theory', url: 'https://www.youtube.com/playlist?list=PLDV1Zeh2NRsDGO4--qE8yH72HFL1Km93P', type: 'youtube' },
    ],
  },
  {
    slug: 'dynamic-programming',
    name: 'Dynamic Programming',
    category: 'dp',
    color: CATEGORY_COLORS.amber,
    signals: [
      '"Number of ways to...", "minimum cost to...", "maximum profit..."',
      'Problem has overlapping subproblems and optimal substructure',
      'Choices at each step affect future choices (0/1 knapsack feel)',
    ],
    problems: [
      { name: 'Coin Change', difficulty: 'medium', leetcodeSlug: 'coin-change', completed: false, notes: '' },
      { name: 'Longest Common Subsequence', difficulty: 'medium', leetcodeSlug: 'longest-common-subsequence', completed: false, notes: '' },
      { name: 'House Robber', difficulty: 'medium', leetcodeSlug: 'house-robber', completed: false, notes: '' },
      { name: 'Partition Equal Subset Sum', difficulty: 'medium', leetcodeSlug: 'partition-equal-subset-sum', completed: false, notes: '' },
    ],
    resources: [
      { title: 'Aditya Verma — DP (Gold standard)', url: 'https://www.youtube.com/playlist?list=PL_z_8CaSLPWekqhdCPmFohncHwz8TY2Go', type: 'youtube' },
    ],
  },
  {
    slug: 'backtracking',
    name: 'Backtracking',
    category: 'dp',
    color: CATEGORY_COLORS.amber,
    signals: [
      '"Find ALL combinations/permutations/subsets"',
      'Constraint satisfaction — N-Queens, Sudoku solver',
      'DFS with undo — "explore a path, if invalid go back"',
    ],
    problems: [
      { name: 'Subsets', difficulty: 'medium', leetcodeSlug: 'subsets', completed: false, notes: '' },
      { name: 'Permutations', difficulty: 'medium', leetcodeSlug: 'permutations', completed: false, notes: '' },
      { name: 'Combination Sum', difficulty: 'medium', leetcodeSlug: 'combination-sum', completed: false, notes: '' },
      { name: 'Word Search', difficulty: 'medium', leetcodeSlug: 'word-search', completed: false, notes: '' },
    ],
    resources: [
      { title: 'Aditya Verma — Recursion & Backtracking', url: 'https://www.youtube.com/playlist?list=PL_z_8CaSLPWdbOTog8Jxk9XOjzUs3egMP', type: 'youtube' },
    ],
  },
  {
    slug: 'heap-top-k',
    name: 'Heap / Top-K Elements',
    category: 'struct',
    color: CATEGORY_COLORS.coral,
    signals: [
      '"Find Kth largest/smallest element"',
      '"Top K most frequent" — anything ranked by frequency',
      '"Merge K sorted arrays/lists", streaming data',
    ],
    problems: [
      { name: 'Kth Largest Element', difficulty: 'medium', leetcodeSlug: 'kth-largest-element-in-an-array', completed: false, notes: '' },
      { name: 'Top K Frequent Elements', difficulty: 'medium', leetcodeSlug: 'top-k-frequent-elements', completed: false, notes: '' },
      { name: 'Merge K Sorted Lists', difficulty: 'hard', leetcodeSlug: 'merge-k-sorted-lists', completed: false, notes: '' },
      { name: 'Task Scheduler', difficulty: 'medium', leetcodeSlug: 'task-scheduler', completed: false, notes: '' },
    ],
    resources: [
      { title: 'Aditya Verma — Heap', url: 'https://www.youtube.com/playlist?list=PL_z_8CaSLPWdtY9W22VjnPxG30CXNZpI9', type: 'youtube' },
    ],
  },
  {
    slug: 'monotonic-stack',
    name: 'Monotonic Stack',
    category: 'struct',
    color: CATEGORY_COLORS.coral,
    signals: [
      '"Next greater element", "previous smaller element"',
      '"Largest rectangle in histogram"',
      'Daily temperatures, span of stock prices, buildings with a view',
    ],
    problems: [
      { name: 'Daily Temperatures', difficulty: 'medium', leetcodeSlug: 'daily-temperatures', completed: false, notes: '' },
      { name: 'Largest Rectangle in Histogram', difficulty: 'hard', leetcodeSlug: 'largest-rectangle-in-histogram', completed: false, notes: '' },
      { name: 'Next Greater Element', difficulty: 'easy', leetcodeSlug: 'next-greater-element-i', completed: false, notes: '' },
      { name: 'Car Fleet', difficulty: 'medium', leetcodeSlug: 'car-fleet', completed: false, notes: '' },
    ],
    resources: [
      { title: 'Aditya Verma — Stack (Monotonic)', url: 'https://www.youtube.com/playlist?list=PL_z_8CaSLPWdeOezg68SKkeLN4-T_jNHd', type: 'youtube' },
    ],
  },
  {
    slug: 'union-find',
    name: 'Union Find (DSU)',
    category: 'tree',
    color: CATEGORY_COLORS.teal,
    signals: [
      'Dynamic connectivity — "are these two nodes connected?"',
      '"Number of connected components" with edges being added',
      "Detect cycle in undirected graph, Kruskal's MST",
    ],
    problems: [
      { name: 'Number of Connected Components', difficulty: 'medium', leetcodeSlug: 'number-of-connected-components-in-an-undirected-graph', completed: false, notes: '' },
      { name: 'Redundant Connection', difficulty: 'medium', leetcodeSlug: 'redundant-connection', completed: false, notes: '' },
      { name: 'Accounts Merge', difficulty: 'medium', leetcodeSlug: 'accounts-merge', completed: false, notes: '' },
      { name: 'Min Cost Connect All Points', difficulty: 'medium', leetcodeSlug: 'min-cost-to-connect-all-points', completed: false, notes: '' },
    ],
    resources: [
      { title: 'NeetCode — Graphs (Union Find section)', url: 'https://neetcode.io/roadmap', type: 'website' },
    ],
  },
  {
    slug: 'tries',
    name: 'Tries (Prefix Trees)',
    category: 'struct',
    color: CATEGORY_COLORS.pink,
    signals: [
      'Prefix search — autocomplete, IP routing, spell check',
      '"Search for words with wildcards", "starts with prefix"',
      '"Word search in a grid" where branching paths matter',
    ],
    problems: [
      { name: 'Implement Trie', difficulty: 'medium', leetcodeSlug: 'implement-trie-prefix-tree', completed: false, notes: '' },
      { name: 'Add and Search Words', difficulty: 'medium', leetcodeSlug: 'design-add-and-search-words-data-structure', completed: false, notes: '' },
      { name: 'Word Search II', difficulty: 'hard', leetcodeSlug: 'word-search-ii', completed: false, notes: '' },
    ],
    resources: [
      { title: 'NeetCode — Tries', url: 'https://neetcode.io/roadmap', type: 'website' },
    ],
  },
  {
    slug: 'intervals',
    name: 'Intervals',
    category: 'array',
    color: CATEGORY_COLORS.blue,
    signals: [
      '"Merge overlapping intervals", "insert an interval"',
      '"Meeting rooms" — minimum rooms needed for scheduling',
      '"Non-overlapping intervals" — minimum removals',
    ],
    problems: [
      { name: 'Merge Intervals', difficulty: 'medium', leetcodeSlug: 'merge-intervals', completed: false, notes: '' },
      { name: 'Insert Interval', difficulty: 'medium', leetcodeSlug: 'insert-interval', completed: false, notes: '' },
      { name: 'Meeting Rooms II', difficulty: 'medium', leetcodeSlug: 'meeting-rooms-ii', completed: false, notes: '' },
      { name: 'Non-Overlapping Intervals', difficulty: 'medium', leetcodeSlug: 'non-overlapping-intervals', completed: false, notes: '' },
    ],
    resources: [
      { title: 'NeetCode — Intervals', url: 'https://neetcode.io/roadmap', type: 'website' },
    ],
  },
  {
    slug: 'linked-list',
    name: 'Linked List In-place Ops',
    category: 'struct',
    color: CATEGORY_COLORS.pink,
    signals: [
      '"Reverse a linked list / sublist" — in-place without extra space',
      '"Detect cycle" — fast/slow pointer (Floyd\'s algorithm)',
      '"Find middle", "reorder list", "merge two sorted lists"',
    ],
    problems: [
      { name: 'Reverse Linked List', difficulty: 'easy', leetcodeSlug: 'reverse-linked-list', completed: false, notes: '' },
      { name: 'Linked List Cycle II', difficulty: 'medium', leetcodeSlug: 'linked-list-cycle-ii', completed: false, notes: '' },
      { name: 'Reorder List', difficulty: 'medium', leetcodeSlug: 'reorder-list', completed: false, notes: '' },
      { name: 'LRU Cache', difficulty: 'medium', leetcodeSlug: 'lru-cache', completed: false, notes: '' },
    ],
    resources: [
      { title: 'NeetCode — Linked Lists', url: 'https://neetcode.io/roadmap', type: 'website' },
    ],
  },
  {
    slug: 'bit-manipulation',
    name: 'Bit Manipulation',
    category: 'array',
    color: CATEGORY_COLORS.blue,
    signals: [
      '"Without arithmetic operators", XOR to find unique element',
      '"Counting bits", "power of 2", "missing number in range"',
      'Problem constraints involve bit positions (bitmask DP, subsets)',
    ],
    problems: [
      { name: 'Single Number', difficulty: 'easy', leetcodeSlug: 'single-number', completed: false, notes: '' },
      { name: 'Missing Number', difficulty: 'easy', leetcodeSlug: 'missing-number', completed: false, notes: '' },
      { name: 'Counting Bits', difficulty: 'easy', leetcodeSlug: 'counting-bits', completed: false, notes: '' },
      { name: 'Reverse Bits', difficulty: 'easy', leetcodeSlug: 'reverse-bits', completed: false, notes: '' },
    ],
    resources: [
      { title: 'NeetCode — Bit Manipulation', url: 'https://neetcode.io/roadmap', type: 'website' },
    ],
  },
];
