window.LESSON_ZH = {
  title: "目標和（Target Sum）：從是或否變成計數",
  topic: "動態規劃",
  blurb: "在五個 1 前面放正負號，有幾種方法加起來是 3？把符號轉換成子集合，再把子集合和表格的「或」換成「加」。",
  intro: "在五個 1 前面各放 <b>+</b> 或 <b>&minus;</b>，有幾種方法加起來是 <b>3</b>？令正號組為 <i>P</i>、負號組為 <i>N</i>：<i>P</i> &minus; <i>N</i> = 3 且 <i>P</i> + <i>N</i> = 5，所以 <i>P</i> = 4。問題變成：有幾個子集合的和是 4？這就是子集合和的表格，只是把<b>或</b>換成 <b>+</b>：<code>ways[i][c] = ways[i-1][c] + ways[i-1][c - x]</code>。答案是 5。",
  levels: [
    {
      title: "數子集合",
      brief: "<code>ways[i][c]</code> 計算前 <code>i</code> 個數字中，和為 <code>c</code> 的子集合有幾個；<code>ways[0][0] = 1</code>（空集合）。「不拿」的個數已經寫好。請在 <code>x</code> 放得進時加上「拿」的個數。逐步執行五個 1、和為 4，看巴斯卡三角形出現。",
      hints: [
        "拿 <code>x</code> 的子集合，就是前面的數字中和為 <code>c - x</code> 的子集合。",
        "在 <code>if x &lt;= c</code> 裡寫 <code>ways[i][c] += ways[i - 1][c - x]</code>。"
      ],
      reflect: "用一句話說明：問題從「能不能」變成「有幾種」時，為什麼「或」要換成「+」？"
    },
    {
      title: "從正負號到子集合",
      brief: "真正的問題：替 <code>nums</code> 放正負號，使總和是 <code>target</code>，有幾種方法？把它轉成子集合計數：正號組的和必須是 <code>P = (total + target) / 2</code>。有兩種情況完全無解：目標超出 <code>&plusmn;total</code>，或 <code>total + target</code> 是奇數。請填入這個轉換。",
      hints: [
        "先檢查：<code>if abs(target) &gt; total or (total + target) % 2 == 1: return 0</code>。",
        "然後 <code>P = (total + target) // 2</code>，回傳 <code>count(P)</code>。"
      ],
      reflect: "用一句話說明：為什麼 (total + target) / 2 就是正號組的和？"
    }
  ]
};
