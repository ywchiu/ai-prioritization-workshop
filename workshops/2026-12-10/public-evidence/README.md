# 臺灣 22 項候選公開證據

[22 項候選的缺口總表](methodology-gap-summary.csv)｜[660 格背景資料與索資明細](methodology-background.csv)｜[候選基本資料](taiwan-candidates.csv)｜[動物疫情月資料](animal-surveillance.csv)。CSV 皆為 UTF-8 BOM，可用試算表開啟。資料查證日為 **2026-12-05**。候選編號沿用 9/10，能與原始工作表逐列對照。

課堂請下載並解壓 [離線實作包](../ohzdp-case.zip)，開啟 `public-evidence/review.html`。工作台沿用本頁的公開盤點快照，讓學員依候選及欄位編號查看資料、記下篩選與判答、匯出待補紀錄。維護者更新原表後可執行 `python3 public-evidence/build-review-data.py` 重建離線快照。

## 方法學背景欄位盤點

依疾管署《115 年建立我國人畜共通傳染病重要性排序試行計畫方法學》第 2–4 頁，逐一核對 22 個候選在步驟二的六個層面、30 個欄位。明細保留公開內容、適用地區、期間、來源及限制。每個尚未結案的欄位都有缺口原因、建議索資單位與應詢問的資料。總表按候選列出建議優先索取的病例、畜禽損失、動物事件、食安或跨部門紀錄。

| 查證狀態 | 格數 | 判讀 |
| --- | ---: | --- |
| 已核實 | 49 | 公開來源支持表內所列範圍。 |
| 有公開佐證，仍缺原定口徑 | 82 | 可引用的背景證據已登錄。期間、母體或涵蓋範圍仍待補。 |
| 未找到可採用的公開值 | 89 | 已查的公開來源缺少可採用的候選分項、分母或同期間統計。 |
| 需確認量測定義 | 63 | 先由工作小組確認統一的衡量方式及適用性。 |
| 由權責單位內部審查 | 377 | 涉及傳播特性、實際防治量能等審查事項，請疾管署預醫辦統籌並確認可公開摘要。 |

- **人類年度統計**　2024 年引用疾管署年報表五。2025 年粗估確定病例率以確定病例數除以 23,349,676 名戶籍年中人口，再乘 10 萬。分子含境外移入。另列 2025 年境外移入報表可直接對應的 7 項。全部通報件數及候選分項依明細向疾管署疫情中心及疾病權責組索取。 [傳染病統計暨監視年報](https://www.cdc.gov.tw/Uploads/infectionreport/5f6d88aa-760c-4f04-ba10-688c5479b2c1.pdf)　[戶籍年中人口](https://www.ris.gov.tw/documents/data/5/2/DemographicQuarterly_Spring2026.pdf#page=47)　[境外移入報表](https://www.cdc.gov.tw/Uploads/files/64fe19e6-a3ad-48d6-8f2a-bf41cd54388e.pdf)
- **動物生產及食安**　牛結核病取得 2024 年官方處置頭數。食藥署的病原性大腸桿菌 2024 年列 24 件、2025 年列 3 件，兩年皆為上位分類。真實候選的產量或價值損失向農業部統計處、畜牧司及防檢署索取，候選別食安事件數向食藥署食品組索取。 [農業統計年報](https://agrstat.moa.gov.tw/moasdweb/book/Book_File.ashx?chapter_id=1427_11_2#page=8)　[2024 食安統計](https://www.fda.gov.tw/tc/includes/GetFile.ashx?id=f638906793326636642&type=4#page=2)　[2025 食安統計](https://www.fda.gov.tw/tc/includes/GetFile.ashx?id=f639117646086696727&type=4#page=2)
- **氣候與經濟負擔**　能核對的災後資料保留為 2025 年歷史事件。氣候變遷敏感度須有長期基準及一致指標。經濟總負擔須由疾管署預醫辦會同衛福部及農業部統計單位確認健康負擔的估價、農業損失的基準年及去重規則。 [疾管署災後公告](https://www.cdc.gov.tw/Bulletin/Detail/Glewzp7iAWOFegBMTZ2CGQ?typeid=9)　[中央氣象署觀測資料](https://climate.cwa.gov.tw/MeasuringObservation)
- **社會關注**　查核 2025-01-01 至 2026-12-05 疾管署新聞稿 427 個標題。統一全半形、英文大小寫及空格後，依候選名稱或同義詞比對。同一候選的同一原稿只計一次。候選 03 須於標題明列 H5N1 或 H7N9，泛稱禽流感的命中另列。這個數字反映官方發稿，大眾媒體及其他機關發稿待另取得。 [新聞稿目錄](https://www.cdc.gov.tw/Bulletin/List/MmgtpeidAR5Ooai4-fgHzQ)　[逐筆命中紀錄](cdc-news-title-matches.csv)

| 已核對的欄位 | 覆蓋範圍 |
| --- | --- |
| 臺灣人類法定分類與通報時限 | 22 項完成名稱及分類對照。其中 2 項以官方上位名稱查詢，已加註適用範圍。 |
| 臺灣動物法定分類 | 22 項逐一查表，10 項可對到列名或相關條目，12 項在該版附件未見對應列名。 |
| WOAH 陸生名單 | 22 項逐一查表，10 項可對到列名或相關條目，12 項在所核版本第 1.3 章未見對應列名。 |
| 臺灣人類確定病例 | 確認 22 個官方查詢入口。2025 全年與 2026 年累計各有 20 項可直接採用、1 項可跨來源核對、1 項仍缺相同期間與範圍的公開數字。 |
| 臺灣動物疫情 | 核對防檢署 2025 年 1 月至 2026 年 10 月的 22 份月報，擷取 5 項有對應列名的全國小計與逐月狀態，另補狂犬病專區及禽流感公告。 |

## 統計口徑

- NIDSS 固定採用疾病頁「確定病例」的全國統計表，逐一讀取「2025 年（去年總數）」與「2026 年（今年累計數）」兩列。2026 年累計取 12 月 5 日 07:19 的頁面快照。一般項目依發病日，合計本土及境外移入。請用年或年月重新查詢歷年資料，疾管署說明週數可能跨年。CSV 原表欄保留摘錄值，供日後比對修訂。 [NIDSS 年度統計說明](https://nidss.cdc.gov.tw/Home/FAQContent)
- **03 新型 A 型流感**　候選限定 H5N1／H7N9。2025 全年新型 A 型流感全類別為 0。2026 年快照全類別為 1，疾管署已確認為 H7N7。兩期亞型欄填交叉核對推得的 0，NIDSS 原表欄保留全類別的 0 與 1。 [NIDSS](https://nidss.cdc.gov.tw/nndss/disease?id=NFluA)　[疾管署 2026 年 4 月 3 日發布](https://www.cdc.gov.tw/Category/ListContent/YOV9UFS6G0mxK6hM1NARmg?uaid=oWFPJ8DnGZKl-Ygm43iPQQ)
- **12 牛結核病**　NIDSS 頁是本國籍人類結核病總表，依建檔日統計。疾管署另有 2008–2020 年專題監測，在 24,717 例篩驗對象中辨識出 251 例。近年同範圍的人類年病例數欄保持空白，請由資料權責組確認可供使用的分項統計。 [NIDSS](https://nidss.cdc.gov.tw/nndss/disease?id=010)　[疾管署專題監測](https://www.cdc.gov.tw/EpidemicTheme/Detail/zKNFqsVWxUoUqE6fyhmBNA?archiveId=ER8bu_1rJLgVB_X_-zeOlg)
- 數字 0 需有表內紀錄或可重做的交叉核對。空白需讀同列的採用狀態與說明。確定病例欄可用於讀表及範圍審查。若題目要求所有通報件數、發生率或僅本土病例，應另取相同定義的資料。

## 防檢署動物疫情

- 月報摘錄日本腦炎、牛結核病、鉤端螺旋體病、Q 熱與弓蟲病五項，期間依每份 PDF 的確診日期。對照各縣市欄驗算全國小計，CSV 保留全國數字。某月未見列名時保留空白。2025 年 11 月月報的牛結核病分類與農業部法規附件不同，月報採用數字，法定分類採農業部附件。 [防檢署國內動物疫情目錄](https://www.aphia.gov.tw/ws.php?id=4332)　[2025 年 11 月月報](https://www.aphia.gov.tw/ws.php?id=23388)
- 牛結核病 2025 年 12 個月全國小計相加為 363，2026 年 1–10 月相加為 290。月份以原報表的確診日期為準，數值照原表小計。人類牛型結核病另查疾管署。 [2026 年 10 月月報](https://www.aphia.gov.tw/ws.php?id=23988)
- 狂犬病和高病原性家禽流行性感冒另由防檢署專區及公告發布。表中保留動物陽性件數及禽場案例數各自的期間與口徑。禽場案例涵蓋公告中的一波疫情。其餘候選於這批月報未見對應數字，保留資料缺口。 [狂犬病監測結果](https://www.aphia.gov.tw/ws.php?id=10980)　[防檢署禽流感公告](https://www.aphia.gov.tw/theme_data.php?id=21538&theme=NewInfoListWS)

## 分類與名單版本

- 人類名稱與分級取自疾管署傳染病介紹，通報時限依 2026 年 4 月 2 日版報告時限表第 1–2 頁。 [疾管署傳染病介紹](https://www.cdc.gov.tw/Disease/)　[傳染病或疑似傳染病報告時限表](https://www.cdc.gov.tw/En/File/Get/Kr81vvRsJv6TALQHoI9Bpg)
- 臺灣動物分類查核農業部《動物傳染病分類表》2012 年 2 月 10 日修正附件。附表未見對應列名的註記僅及於該附件。 [農業部法規及附件](https://law.moa.gov.tw/LawContent.aspx?id=GL000290)
- WOAH 以 2024 年第 32 版第 1.3 章為底本，核對 2025 年決議及 2026 年採納的第 1.3 章修正文本。立百項目依修正後的 1.3.1 列名，禽流感、結核菌群及布氏桿菌相關條目保留範圍差異。未見列名的註記限於陸生名單的對照。 [2024 年法典](https://rr-europe.woah.org/app/uploads/2024/08/en_csatvol1_2024.pdf#page=26)　[2025 年第 25 號決議](https://www.woah.org/en/document/92gs-res-25-tech-terrestrial-code/)　[2026 年修正文本附件 6](https://www.woah.org/app/uploads/2026/04/gs93-2026-wd-tech-05-code-commission-en.pdf#page=10)　[2026 年決議](https://www.woah.org/app/uploads/2026/06/sg93-final-resolutions-en.pdf#page=81)

## 正式計分的資料交接

正式判答採用前，由工作小組核對題目的期間、地區、適用母體及證據來源。經工作小組確認納入名單及逐題證據後，再進行正式投票與計分。
