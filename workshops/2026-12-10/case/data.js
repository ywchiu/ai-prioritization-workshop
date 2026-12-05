"use strict";

const caseData = {
  version: "2026-12-10.2",
  criteria: [
    { id: "C1", name: "紀錄涵蓋範圍", question: "教學紀錄涵蓋幾個行政區？", options: { "1": "1 區", "2": "2 區", "3": "3 區" } },
    { id: "C2", name: "證據複核需求", question: "有幾筆紀錄需要人工複核？", options: { "1": "0 筆", "2": "1 筆", "3": "2 筆以上" } },
    { id: "C3", name: "跨部門協調需求", question: "是否已記錄跨部門協調事項？", options: { "0": "否", "1": "是" } },
    { id: "C4", name: "更新頻率需求", question: "教學資料的預定更新週期為何？", options: { "1": "每年", "2": "每季", "3": "每月" } },
    { id: "C5", name: "雙部門資料就緒", question: "兩個示範部門是否都確認可提供本輪資料？", options: { "0": "否，已查證", "1": "是，已查證" } }
  ],
  candidates: [
    { id: "Z01", name: "演練項目 A", proposed: "共同資料字典", decision: "納入", reason: "兩個部門共用欄位" },
    { id: "Z02", name: "演練項目 B", proposed: "地方資料對照", decision: "納入", reason: "列入跨區討論" },
    { id: "Z03", name: "演練項目 C", proposed: "資料時間戳檢查", decision: "納入", reason: "需處理多版日期" },
    { id: "Z04", name: "演練項目 D", proposed: "來源追溯", decision: "納入", reason: "需建立證據連結" },
    { id: "Z05", name: "演練項目 E", proposed: "發布頻率盤點", decision: "納入", reason: "已記錄跨組需求" },
    { id: "Z06", name: "演練項目 F", proposed: "術語索引維護", decision: "排除", reason: "本輪範圍以資料流程為主" }
  ],
  snapshot: {
    id: "demo-source-20261130",
    published: "2026-11-30",
    checked: "2026-12-05",
    scope: "虛構三個行政區，課堂演練",
    evidence: {
      Z01: [3, 3, 1, 1, 1],
      Z02: [2, 3, 1, 3, 1],
      Z03: [3, 1, 1, 2, 0],
      Z04: [2, 2, 0, 3, 1],
      Z05: [1, 2, 1, 2, 0],
      Z06: [1, 1, 0, 1, 0]
    },
    sourceNotes: {
      Z01: "涵蓋 3 區。2 筆待複核。已登記協調。每年更新。兩部門均確認。",
      Z02: "涵蓋 2 區。2 筆待複核。已登記協調。每月更新。兩部門均確認。",
      Z03: "涵蓋 3 區。0 筆待複核。已登記協調。每季更新。已確認其中一部門本輪無法提供。",
      Z04: "涵蓋 2 區。1 筆待複核。已確認本輪無協調事項。每月更新。兩部門均確認。",
      Z05: "涵蓋 1 區。1 筆待複核。已登記協調。每季更新。已確認其中一部門本輪無法提供。",
      Z06: "涵蓋 1 區。0 筆待複核。已確認本輪無協調事項。每年更新。已確認其中一部門本輪無法提供。"
    }
  },
  voters: [
    { id: "R1", name: "示範組員 1", values: [2, 3, 5, 7, 2, 3, 5, 2, 3, 2] },
    { id: "R2", name: "示範組員 2", values: [3, 4, 5, 7, 2, 2, 3, 2, 3, 2] },
    { id: "R3", name: "示範組員 3", values: [2, 2, 4, 6, 2, 3, 4, 2, 3, 2] }
  ],
  proposals: [
    {
      id: "demo-update-20261208",
      candidate: "Z01", criterion: "C4", before: 1, after: 3,
      published: "2026-12-08", scope: "虛構三個行政區，課堂演練",
      excerpt: "Z01 的預定更新週期由每年一次改為每月一次。"
    },
    {
      id: "demo-update-scope",
      candidate: "Z04", criterion: "C1", before: 2, after: 3,
      published: "2026-12-08", scope: "虛構行政區甲，課堂演練",
      excerpt: "行政區甲新增第三個填報點。"
    },
    {
      id: "demo-update-missing",
      candidate: "Z02", criterion: "C5", before: 1, after: null,
      published: "2026-12-08", scope: "虛構三個行政區，課堂演練",
      excerpt: "本期摘要尚未附雙部門確認紀錄。"
    }
  ]
};

if (typeof module !== "undefined") module.exports = caseData;
