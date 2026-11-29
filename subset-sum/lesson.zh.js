window.LESSON_ZH = {
  title: "子集合和（Subset Sum）：表格裡的是或否",
  topic: "動態規劃",
  blurb: "1、5、11、5 能不能分成和相等的兩堆？填一張是或否的背包表，再修好一個讓數字被用兩次的單列表格。",
  intro: "<code>1, 5, 11, 5</code> 能不能分成和相等的兩堆？總和是 22，所以問題是：有沒有子集合加起來是 <b>11</b>？試遍所有子集合，每多一個數字就加倍。只要令價值等於重量、格子只存<b>是或否</b>，背包表就能回答：<code>S[i][c]</code> 表示前 <code>i</code> 個數字中，有沒有一些加起來是 <code>c</code>。不拿 <code>x<sub>i</sub></code>（看上一格），或拿它（看上一列、往左 <code>x<sub>i</sub></code> 格）。",
  levels: [
    {
      title: "填是或否的表格",
      brief: "第 0 列表示沒有數字時只有和為 0 可以達到。「不拿」的情況已經寫好。請加上「拿」的情況：如果 <code>x</code> 放得進 <code>c</code>，而且上一列能達到 <code>c - x</code>，那 <code>c</code> 就能達到。逐步執行 <code>[1, 5, 11, 5]</code>、目標 11。",
      hints: [
        "拿 <code>x</code> 需要 <code>x &lt;= c</code> 以及 <code>S[i - 1][c - x]</code>。",
        "在 <code>if x &lt;= c</code> 裡寫 <code>S[i][c] = S[i][c] or S[i - 1][c - x]</code>。"
      ],
      reflect: "用一句話說明：這張表和 0-1 背包表有什麼關係？只是格子的型別不同嗎？"
    },
    {
      title: "找錯誤：一個數字被用了兩次",
      brief: "這個版本用<b>一列</b> <code>ok[c]</code> 省記憶體，回答能不能平分的問題。對 <code>[1, 5, 11, 5]</code> 它是對的，對 <code>[1, 2, 5]</code> 卻錯了：它說一半的 4 可以達到，用 1 + 1 + 2。容量<b>由小往大</b>數，會讓一個數字在同一輪重複使用剛設好的格子。請修正迴圈方向。",
      hints: [
        "當 <code>c</code> 往上數，<code>ok[c - x]</code> 可能已經用過 <code>x</code> 了。",
        "由大往小數：<code>for c in range(half, x - 1, -1)</code>。"
      ],
      reflect: "用一句話說明：為什麼由大往小數，能讓每個數字最多只用一次？"
    }
  ]
};
