# AI 輔助人畜共通傳染病重要性排序

## 2026/12/10 全天課程

專案目標是完成我國人畜共通傳染病重要性排序，交付可追溯、可重算的證據與結果。12/10 用臺灣 22 個候選驗證整套操作，並安排正式名單複核、跨機關索資、問卷與結果核定。

- [12/10 課程入口與議程](workshops/2026-12-10/)
- [臺灣 22 個候選公開證據與 660 筆背景盤點](workshops/2026-12-10/public-evidence/)
- [PowerPoint 投影片](workshops/2026-12-10/slides.pptx)｜[PDF 投影片](workshops/2026-12-10/slides.pdf)｜[離線實作包](workshops/2026-12-10/ohzdp-case.zip)
- [講師示範包](workshops/2026-12-10/instructor-demo.zip)｜[專案執行與交付](workshops/2026-12-10/instructor-demo/project-delivery.md)｜[防檢署填答問卷](workshops/2026-12-10/instructor-demo/aphia-questionnaire.md)
- [步驟三送審草案、22 案理由及防檢署承辦檔](workshops/2026-12-10/step-3/)
- [步驟三至六｜兩署統一送審入口 v1.6](workshops/2026-12-10/review-package/)｜[同 10 案計分、正規化與停排示範](workshops/2026-12-10/instructor-demo/scoring/README.md)

## 2026/09/10 工作坊

這份教材帶你使用 AI 整理疾病資料、建立候選清單，並設計評選標準與問題，為後續的重要性排序做準備。

本次工作坊約 3 小時，涵蓋步驟一至四。跟著講師示範後，請親自操作並保存成果。AI 協助整理與檢查，資料是否採用與疾病是否納入，仍由人員確認。


## 上課前準備

1. 準備筆電，確認可以連上網路。
2. 登入可使用的 ChatGPT 或 Gemini 帳號，也可依講師示範使用 Claude。
3. 在電腦建立「工作坊練習」資料夾，保存每一步的成果。

基本練習透過瀏覽器操作，不需要先學會寫程式。

第一次下載或保存 CSV，請先看[四步實作共通操作](materials/labs/README.md)，包含 GitHub 下載、中文亂碼、AI 未提供下載檔時的處理，以及各步驟如何交接。

## 跟著投影片找教材

| 投影片頁碼 | 內容 | 照著做 |
| :--- | :--- | :--- |
| 第 1 至 5 頁 | 課程封面與講師介紹 | 跟著講師說明即可 |
| 第 6 頁 | 教材連結 | 開啟本 GitHub 教材首頁 |
| 第 7 頁 | 方法學的六個步驟 | 了解完整流程，本次練習涵蓋步驟一至四 |
| 第 8 至 23 頁 | 步驟一：建立疾病清單 | **[實作手冊](materials/labs/step1_lab_tw.md)** |
| 第 24 至 40 頁 | 步驟二：蒐集疾病背景資訊 | **[實作手冊](materials/labs/step2_lab_tw.md)** |
| 第 41 至 55 頁 | 步驟三：篩選並確認疾病清單 | **[實作手冊](materials/labs/step3_lab_tw.md)** |
| 第 56 至 73 頁 | 步驟四：設計評選標準與對應問題 | **[實作手冊](materials/labs/step4_lab_tw.md)** |
| 第 74 至 75 頁 | 問答與結束 | 整理成果與待確認問題 |

練習會用到：[臺灣候選疾病練習資料](materials/case_data/candidates_tw_2026.md)。這份資料包含課程候選疾病及待查欄位，使用前請閱讀「資料來源與查證狀態」。

方法學依據與完整解說在投影片本身；本教材庫只放**照著做**的部分。三小時內以完成四個步驟的練習為主。權重計算、正式排序與完整專案管理，預計在後續工作坊延伸。

## 動手操作

| 步驟 | 實作手冊 | 空白範本 | 成果檔名 | 投影片驗收頁 |
| :--- | :--- | :--- | :--- | :--- |
| 一　建立疾病清單 | **[step1_lab_tw.md](materials/labs/step1_lab_tw.md)** | [下載](materials/labs/templates/01_candidates_tw.csv) | `01_candidates_tw.csv` | 第 22 頁 |
| 二　蒐集疾病背景資訊 | **[step2_lab_tw.md](materials/labs/step2_lab_tw.md)** | [下載](materials/labs/templates/02_background_tw.csv) | `02_background_tw.csv` | 第 39 頁 |
| 三　篩選並確認疾病清單 | **[step3_lab_tw.md](materials/labs/step3_lab_tw.md)** | [下載](materials/labs/templates/03_review_22_to_10.csv) | `03_review_22_to_10.csv` | 第 53 頁 |
| 四　設計標準與問題 | **[step4_lab_tw.md](materials/labs/step4_lab_tw.md)** | [下載](materials/labs/templates/04_questions.csv) | `04_questions.csv` | 第 72 頁 |

CSV 是表格檔案，可以用 Excel 開啟。**空白範本提供欄位標題與必要的預填結構**，欄位規格與手冊一致，疾病資料要自己填；
成果檔名是練習時要產出的東西，**不是已填好的答案下載連結**。

步驟二的範本已預先列出六個層面 30 個欄位（一個欄位一列），其中「雙部門監測量能」需要別的單位配合，所以不實作。

**手冊裡「AI 會回你什麼」那一段是示範節錄，不是真實對話紀錄**；你跑出來的內容一定不一樣，但緊接著的「你一定要改的地方」列的問題幾乎每次都會出現，逐項對照即可。

## 想驗算算法：原文 17 項資料集

[`materials/reference17/`](materials/reference17/) 收錄 Rist et al. 2014（PLoS ONE 9(10):e109986）OHZDP 原始試行的
候選清單、判答、題目、權重與計分結果，用途只有一個：**檢查你的計分與 AHP 寫得對不對**（能否重現炭疽病 1.000、狂犬病 0.767）。

那是 2014 年於虛構國家試行的資料，**與本課程的 22 項臺灣清單是不同的資料集，兩份結果不得混用、不得交叉引述**。
細節見 [`materials/reference17/README.md`](materials/reference17/README.md)。

## 使用資料時請注意

以下是本次公開資料練習的使用原則，請搭配各步驟的驗收頁閱讀。

* 本次只使用公開資料，不上傳個資、未公開通報明細或機關內部資料。
* 每筆資料保留來源連結、資料日期與適用地區，方便回頭查證。
* 查不到就標示「待查」，不要用零或猜測值代替。
* AI 提供的連結與引用也要打開確認。
* 課程清單與評選問題都是練習成果，不代表機關核定結果。
* 第 70 頁提到 C5 量能資料需補齊。本次只練習題目設計與缺口標示，不要求學員在課前取得或上傳內部資料，也不以 C5 計分。量能資料須在正式排序前，由承辦人依授權程序確認。
