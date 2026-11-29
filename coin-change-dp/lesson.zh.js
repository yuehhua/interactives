window.LESSON_ZH = {
  title: "換硬幣（Coin Change）：用兩枚硬幣付 6 元的表格",
  topic: "動態規劃",
  blurb: "貪婪用三枚硬幣付 6 元，表格只要兩枚：一個金額一格由小到大填，回溯找出用了哪些硬幣，再換掉貪婪的收銀員。",
  intro: "硬幣有 1、3、4 元，要付 <b>6 元</b>。貪婪先拿最大的硬幣：4 + 1 + 1，三枚。最好的是 3 + 3，兩枚。每個金額一格的表格就能解決：<code>C[a]</code> 是湊出金額 <code>a</code> 的最少枚數。最後一枚是某個 <code>d</code>，其餘就是付 <code>a - d</code> 的最佳方法，所以 <code>C[a] = 1 + min C[a - d]</code>，取遍放得進的硬幣。從 0 開始往上填。",
  levels: [
    {
      title: "填表",
      brief: "<code>C[0] = 0</code>；其他金額一開始都是無限大（「還付不出來」）。對每個金額 <code>a</code> 和每個放得進的硬幣 <code>d</code>，最後付 <code>d</code> 要花 <code>C[a - d] + 1</code> 枚：保留較少的。付不出來時回傳 <code>-1</code>。逐步執行硬幣 1、3、4，看 <code>C</code> 變成 <code>[0, 1, 2, 1, 1, 2, 2]</code>。",
      hints: [
        "迴圈內：<code>C[a] = min(C[a], C[a - d] + 1)</code>。",
        "無限大的 <code>C[a - d]</code> 加 1 還是無限大，所以付不出來的金額自然保持付不出來。"
      ],
      reflect: "用一句話說明：為什麼填 C[a] 的時候，讀 C[a - d] 是安全的？"
    },
    {
      title: "用了哪些硬幣？回溯",
      brief: "收銀員要的是硬幣，不是枚數。填表時，表格也記下 <code>last[a]</code>：湊出 <code>a</code> 的最佳方法中最後付的那枚硬幣。從金額往回走：拿 <code>last[a]</code>，減掉它，重複到 0 為止。",
      hints: [
        "迴圈 <code>while a &gt; 0</code>：加入 <code>last[a]</code>，再 <code>a -= last[a]</code>。",
        "先把 <code>amount</code> 複製到 <code>a</code>；這一步已經幫你寫好了。"
      ],
      reflect: "用一句話說明：為什麼每個金額只記一枚硬幣，就能還原整份最佳清單？"
    },
    {
      title: "換掉貪婪的收銀員",
      brief: "這個收銀員一再拿<b>放得進的最大硬幣</b>。對美國硬幣它是對的，對 1、3、4 元卻是錯的（付 6 元用了三枚），而且硬幣 5 和 7 要付 10 元時它直接放棄，雖然 5 + 5 就可以。請換成表格，付不出來時回傳 <code>-1</code>。",
      hints: [
        "第 1 關的表格就是整個答案：<code>C = [0] + [INF] * amount</code>、兩層迴圈、一個 <code>min</code>。",
        "貪婪失敗是因為最大的硬幣不一定在最佳解裡：這裡貪婪選擇性質不成立。"
      ],
      reflect: "用一句話說明：換硬幣問題的兩個貪婪性質中，哪一個成立？硬幣 1、3、4 時哪一個不成立？"
    }
  ]
};
