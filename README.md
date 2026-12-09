# AI 輔助人畜共通傳染病重要性排序

## 2026 年 12 月 10 日｜第二次工作坊

這是 [9/10 第一次工作坊](workshops/2026-09-10/README.md)的接續：

- **上午**：回顧步驟一到四，再講步驟五「權重怎麼來」。
- **下午**：講步驟六「計分與排序」，用兩個完整案例從頭算到尾，最後介紹 AI Agent 怎麼協助更新背景資料。

每一步除了講方法本身，也會對照疾管署 11/30、12/9 兩場實際試行的做法，以及為什麼這樣調整。

### 從這裡開始

**[課堂操作手冊（classroom-guide.md）](workshops/2026-12-10/classroom-guide.md)**

這份手冊依上課順序，把每一段寫清楚：

- 要請大家討論什麼。
- 要貼給 ChatGPT 的提示詞和檔案。
- 拿到回答後要檢查什麼。
- 自己動手做的步驟。

開頭附有名詞小抄。

### 上課前準備

1. 準備筆電，可以上網。
2. 登入 ChatGPT（或單位核准的 AI 工具）。
3. 準備 Excel 或其他可以開 `.xlsx`、`.csv` 的軟體。
4. 下載[離線實作包](workshops/2026-12-10/ohzdp-case.zip)，**完整解壓縮**。

### 課程時間

| 時間 | 內容 | 手冊段落 |
| --- | --- | --- |
| 09:30–09:45 | 開場：為什麼要排序、方法學六個步驟、實際試行的進度 | 第 1 段 |
| 09:45–10:30 | 回顧步驟一到四：疾病清單、背景資料、篩選、題目設計 | 第 2–5 段 |
| 10:30–10:40 | 休息 | |
| 10:40–11:35 | 步驟五：用 AHP 決定權重，檢查一致性，合併多人意見 | 第 6 段 |
| 11:35–12:00 | 動手做：自己填一張比較票 | 第 6 段 |
| 12:00–14:00 | 午休 | |
| 14:00–14:55 | 步驟六：計分、標準化、除以最高分、缺資料怎麼辦 | 第 7 段 |
| 14:55–15:15 | 動手做：驗算分數、缺一格、改一票看名次 | 第 7 段 |
| 15:15–15:40 | 完整案例：原始論文 17 項重算、日本腦炎走完六步 | 第 8 段 |
| 15:40–15:50 | 休息 | |
| 15:50–16:15 | AI Agent：讓 AI 寫更新建議，由人決定要不要採用 | 第 9 段 |
| 16:15–16:30 | 排序之後怎麼用、方法的限制、討論 | 第 10 段 |

### 練習會用到的檔案

| 檔案 | 用在哪裡 |
| --- | --- |
| [離線實作包](workshops/2026-12-10/ohzdp-case.zip) | 全天練習，以下檔案都在裡面 |
| `public-evidence/taiwan-candidates.csv` | 步驟一：22 項候選疾病的公開資料 |
| `public-evidence/methodology-background.csv` | 步驟二：每項疾病 30 個背景欄位的查證結果 |
| `public-evidence/review.html` | 步驟二到四：用瀏覽器打開的查證畫面 |
| `scoring/10-cases-complete.xlsx` | 步驟五、六：填比較票、算權重、算分數（模擬資料） |
| `scoring/10-cases-one-missing.xlsx` | 步驟六：缺一格資料時，名次怎麼處理 |
| `agent/09-19-proposal.json` | AI Agent：一筆更新建議的參考答案 |
| [原始論文 17 項資料](materials/reference17/) | 完整案例一：檢查算法對不對 |
| [步驟三 22 案逐案審查](workshops/2026-12-10/step-3/README.md) | 步驟三：篩選理由怎麼寫 |

### 其他資料

- [AI Agent 的固定步驟與提示詞（SKILL.md）](workshops/2026-12-10/agent/SKILL.md)
- [查證畫面的詳細操作（lab.md）](workshops/2026-12-10/lab.md)
- [計分練習說明](workshops/2026-12-10/instructor-demo/scoring/README.md)
- [講師示範包](workshops/2026-12-10/instructor-demo.zip)
- [臺灣 22 項候選公開證據](workshops/2026-12-10/public-evidence/)｜[逐候選索資總表](workshops/2026-12-10/public-evidence/methodology-gap-summary.csv)
- [步驟三至六送審資料 v1.6](workshops/2026-12-10/review-package/)｜[防檢署填答問卷](workshops/2026-12-10/instructor-demo/aphia-questionnaire.md)
- [9/10 第一次工作坊：步驟一到四](workshops/2026-09-10/README.md)

### 使用資料的原則

- 只用公開資料。不要把個資、通報明細或機關內部資料上傳到 AI 工具。
- 每筆資料都保留來源、日期和適用地區，方便回頭查。
- 查不到就寫「待查」，不要填 0 或用猜的。
- AI 給的連結和數字，一定要打開原始資料確認。
- 課堂上的名單、題目、權重和名次都是練習結果，不代表機關核定的結果。

### 方法學出處

- 疾管署《115 年建立我國人畜共通傳染病重要性排序試行計畫方法學》。
- [美國 CDC One Health Zoonotic Disease Prioritization](https://www.cdc.gov/one-health/php/prioritization/index.html)
- [Rist, Arriola & Rubin, 2014, PLOS ONE 9(10), e109986](https://doi.org/10.1371/journal.pone.0109986)

---

## 之前的工作坊

- [2026/09/10 第一次工作坊：步驟一至四（建立清單、背景資料、篩選、題目設計）](workshops/2026-09-10/README.md)
