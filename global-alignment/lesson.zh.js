window.LESSON_ZH = {
  title: "全域比對（Global Alignment）：計分而不是計數",
  topic: "動態規劃",
  blurb: "相符 +1、不相符 -1、間隙 -2：填好比對分數表，回溯出兩列對齊的字串，再修好一個讓兩端間隙免費的基本情況。",
  intro: "編輯距離說兩個字串<i>差多少</i>；<b>比對 alignment</b> 說<i>差在哪裡</i>：把兩個字串排成一欄一欄，允許間隙但同一欄不能兩個都是間隙，再替每一欄計分：相符 <b>+1</b>、不相符 <b>&minus;1</b>、間隙 <b>&minus;2</b>。<b>全域比對 global alignment</b> 是從頭到尾對齊、分數最高的方法。表格就是 LCS 的表格，只換了格子公式：<code>S[i][j] = max(S[i-1][j-1] + &sigma;, S[i-1][j] - 2, S[i][j-1] - 2)</code>。",
  levels: [
    {
      title: "填分數表",
      brief: "基本列和基本欄已經填好：把前綴對到空字串，每個字母要一個間隙，所以 <code>S[0][j] = -2j</code>、<code>S[i][0] = -2i</code>。請填入格子：取對角（把兩個字母配對，<code>+1</code> 或 <code>-1</code>）、上方（<code>x</code> 的字母對間隙）、左方（<code>y</code> 的字母對間隙）中最好的。<code>GATTACA</code> 對 <code>GACTTGCA</code> 的分數是 <b>+3</b>。",
      hints: [
        "<code>sig = 1 if x[i - 1] == y[j - 1] else -1</code>；注意字串索引從 0 開始。",
        "<code>S[i][j] = max(S[i - 1][j - 1] + sig, S[i - 1][j] - 2, S[i][j - 1] - 2)</code>"
      ],
      reflect: "用一句話說明：和 LCS 的表格相比，哪兩件事改了？哪些沒變？"
    },
    {
      title: "回溯出比對",
      brief: "分數看不出每一欄。從角落往回走，倒著組出兩列。在 <code>(i, j)</code>，找出是哪個鄰格產生了 <code>S[i][j]</code>：<b>對角</b>寫 <code>x[i-1]</code> 對 <code>y[j-1]</code>；<b>上方</b>寫 <code>x[i-1]</code> 對 <code>-</code>；<b>左方</b>寫 <code>-</code> 對 <code>y[j-1]</code>。對角的情況已經寫好，請加上另外兩種。",
      hints: [
        "上方：當 <code>i &gt; 0</code> 且 <code>S[i][j] == S[i - 1][j] - 2</code>：加入 <code>x[i - 1]</code> 和 <code>\"-\"</code>，再 <code>i -= 1</code>。",
        "否則一定是左方：加入 <code>\"-\"</code> 和 <code>y[j - 1]</code>，再 <code>j -= 1</code>。"
      ],
      reflect: "用一句話說明：為什麼即使沿著表格的邊緣，這段回溯也一定會走到 (0, 0)？"
    },
    {
      title: "找錯誤：兩端的免費間隙",
      brief: "這個計分程式的基本情況是從 LCS 表格抄來的：第 0 列和第 0 欄全是 <b>0</b>。格子公式是對的，但 <code>A</code> 對 <code>AAAA</code> 得到 <b>+1</b> 而不是 <b>&minus;5</b>：多出來的三個字母在開頭免費溜過去了。<i>全域</i>比對中每一欄都要算分，兩端的也一樣。請修好基本情況。",
      hints: [
        "把 <code>y</code> 的前 <code>j</code> 個字母對到空字串，需要 <code>j</code> 個間隙。",
        "<code>S[0][j] = -2 * j</code> 以及 <code>S[i][0] = -2 * i</code>。"
      ],
      reflect: "用一句話說明：如果兩端的間隙是免費的，這張表回答的會是哪一種問題？"
    }
  ]
};
