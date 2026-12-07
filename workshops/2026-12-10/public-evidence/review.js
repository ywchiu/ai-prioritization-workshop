"use strict";

const byId = id => document.getElementById(id);
const snapshot = publicEvidenceSnapshot;
const screening = new Map();
const answers = new Map();
const requiredFields = new Set(["19"]);
const adopt = "採用現有公開證據";
const internal = "轉權責單位內部審查";
const adoptionRequired = "只有「已核實」且有公開值的資料可採用。";

function canAdoptEvidence([status, value]) {
  return status === "已核實" && value.trim() !== "";
}

const scopeChecks = ["scope-candidate", "scope-period", "scope-unit"];

function scopeIssue(row, question) {
  if (!canAdoptEvidence(row)) return adoptionRequired;
  if (!question.trim()) return "請先填題目，再對照本列來源。";
  const years = value => value.match(/(?<!\d)(?:19|20)\d{2}(?!\d)/g) ?? [];
  const evidenceYears = [...new Set(years(row[3]))];
  const askedYears = [...new Set(years(question))];
  if (evidenceYears.length === 1 && askedYears.some(year => year !== evidenceYears[0])) {
    return "題目指定的年份超出本列證據期間。請更正題目或選待索資。";
  }
  if (!scopeChecks.every(id => byId(id).checked)) return "核對候選及對象、期間與地區、定義與單位後，才可採用。";
  return "";
}

function updateAdoption(row) {
  const allowed = canAdoptEvidence(row);
  byId("scope-checks").disabled = !allowed;
  byId("scope-checks").hidden = !allowed;
  const issue = scopeIssue(row, byId("question").value);
  const list = byId("disposition");
  const option = [...list.options].find(option => option.value === adopt);
  option.disabled = Boolean(issue);
  if (option.disabled && list.value === adopt) list.value = "";
  byId("adoption-hint").textContent = allowed
    ? (issue || "已核對口徑。請留下本題採用理由。")
    : "「採用現有公開證據」已停用。現有佐證仍可查閱，待補的判答值留空。";
}

function node(tag, value) {
  const element = document.createElement(tag);
  element.textContent = value;
  return element;
}

function addOption(select, value, label) {
  const option = node("option", label);
  option.value = value;
  select.add(option);
}

function selection() {
  const id = byId("candidate").value;
  const field = byId("field").value;
  return { id, field, key: id + "/" + field, row: snapshot.candidates[id].fields[field] };
}

function recordRow(list, label, value) {
  list.append(node("dt", label), node("dd", value || "—"));
}

function showCandidate() {
  const id = byId("candidate").value;
  const saved = screening.get(id);
  byId("decision").value = saved?.decision ?? "";
  byId("screenReason").value = saved?.reason ?? "";
  const candidate = snapshot.candidates[id];
  const reviewed = [...answers.values()].filter(item => item.candidateId === id).length;
  const counts = Object.entries(candidate.counts).map(([label, count]) => label + " " + count);
  byId("coverage").textContent = counts.join(" ／ ") + "。本組已記錄 " + reviewed + " 個欄位。";
  showField();
}

function showField() {
  const { id, field, key, row } = selection();
  const [status, value, scope, period, source, limit, owner, request] = row;
  const list = byId("record");
  list.replaceChildren();
  recordRow(list, "盤點狀態", status);
  recordRow(list, "公開查證結果", value);
  recordRow(list, "適用地區與期間", [scope, period].filter(Boolean).join(" ／ "));
  const links = node("dd", "");
  for (const [index, ref] of source.split("｜").filter(Boolean).entries()) {
    if (index) links.append("　");
    if (ref.startsWith("https://") || /^[a-z][a-z-]*\.csv$/.test(ref)) {
      const link = node("a", ref.endsWith(".csv") ? ref : "開啟來源 " + (index + 1));
      link.href = ref;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      links.append(link);
    } else {
      links.append(ref);
    }
  }
  if (!links.childNodes.length) links.textContent = "—";
  list.append(node("dt", "來源"), links);
  recordRow(list, "缺口原因／限制", limit);
  recordRow(list, "建議索資窗口", owner);
  recordRow(list, "索資項目", request);
  byId("answer-target").textContent = id + "　" + snapshot.candidates[id].name + "／" + field;
  const saved = answers.get(key);
  byId("question").value = saved?.question ?? "";
  byId("disposition").value = saved?.disposition ?? "";
  byId("answerReason").value = saved?.reason ?? "";
  byId("owner").value = saved?.owner ?? owner;
  for (const code of scopeChecks) byId(code).checked = saved?.scopeConfirmed === true;
  for (const option of byId("disposition").options) {
    if (option.value && option.value !== adopt) {
      option.disabled = status === "由權責單位內部審查" && option.value !== internal;
    }
  }
  updateAdoption(row);
  showStatus("已開啟 " + key + "「" + snapshot.fields[field][1] + "」。");
}

function showStatus(message, error = false) {
  byId("status").textContent = message;
  byId("status").classList.toggle("error", error);
}

function sortedAnswers() {
  return [...answers.values()].sort((a, b) => a.key.localeCompare(b.key));
}

function jumpTo(id, field) {
  byId("candidate").value = id;
  byId("field").value = field;
  showCandidate();
  byId("field").focus();
}

function rankingCheck(weights) {
  const fieldIds = [...requiredFields].sort();
  const rows = [...byId("candidate").options].flatMap(({ value: candidateId }) => fieldIds.map(fieldId => {
    const decision = screening.get(candidateId)?.decision;
    const answer = answers.get(candidateId + "/" + fieldId);
    const row = { candidateId, fieldId, answerValue: null, blocking: true };
    if (!decision) return { ...row, status: "尚未篩選" };
    if (decision.startsWith("排除")) {
      return { ...row, status: "有篩選理由，排除於本輪", blocking: false };
    }
    if (decision.startsWith("暫緩")) return { ...row, status: "候選範圍待確認" };
    if (!answer) return { ...row, status: "共同必查欄位尚未判答" };
    if (answer.answerValue === null) {
      return { ...row, status: answer.disposition, reason: answer.reason, owner: answer.owner };
    }
    return { ...row, status: "已記錄判答，待核對共同口徑",
      answerValue: answer.answerValue, blocking: false };
  }));
  const blockingRows = rows.filter(row => row.blocking);
  const needsReview = new Set(blockingRows.map(row => row.candidateId)).size;
  const blockingCells = blockingRows.length;
  const blockers = [];
  if (!fieldIds.length) blockers.push("請至少設定一個共同必查欄位");
  if (!weights.rankWeights) blockers.push(weights.proportions ? "準則權重同順位，順位權重待議" : "本輪 AHP 權重尚未完成");
  if (needsReview) blockers.push(needsReview + " 個候選的範圍或必要判答待處理（" + blockingCells + " 格）");
  if (fieldIds.length && !needsReview && !rows.some(row => row.answerValue !== null)) {
    blockers.push("本輪無納入候選");
  }
  return {
    fieldIds, needsReview, blockingCells, blockers, weightStatus: weights.rankWeights ? "已計算" : "待完成",
    status: blockers.length ? "暫停排序" : "課堂紀錄齊備，送工作小組複核",
    commonDenominator: null, ranks: null, rows
  };
}

function showRequiredFields() {
  const list = byId("required-fields");
  list.replaceChildren();
  for (const field of [...requiredFields].sort()) {
    const entry = node("li", field + " " + snapshot.fields[field][1] + " ");
    const button = node("button", "移除 " + field);
    button.type = "button";
    button.className = "secondary";
    button.addEventListener("click", () => {
      requiredFields.delete(field);
      showRequiredFields();
      showRankingCheck();
      byId("required-field").focus();
    });
    entry.append(button);
    list.append(entry);
  }
}

function showRankingCheck() {
  const check = rankingCheck(readWeights());
  const messages = [check.status, ...check.blockers];
  if (check.weightStatus === "已計算") messages.push("AHP 權重已計算");
  byId("ranking-status").textContent = messages.join("。") + "。";
  const list = byId("ranking-rows");
  list.replaceChildren();
  for (const row of check.rows) {
    const button = node("button", [row.candidateId + "/" + row.fieldId, row.status, row.owner]
      .filter(Boolean).join(" ／ "));
    button.type = "button";
    button.className = "secondary";
    button.addEventListener("click", () => jumpTo(row.candidateId, row.fieldId));
    const entry = node("li", "");
    entry.append(button);
    list.append(entry);
  }
}

function showQueue() {
  const pending = sortedAnswers().filter(item =>
    item.disposition !== adopt && !screening.get(item.candidateId).decision.startsWith("排除"));
  const element = byId("queue");
  if (!pending.length) {
    element.replaceChildren(node("p", "本組目前沒有新增的待補紀錄。"));
    return;
  }
  const list = node("ol", "");
  for (const item of pending) {
    const label = [item.key, item.disposition, item.owner, item.reason].join(" ／ ");
    const button = node("button", label);
    button.type = "button";
    button.className = "secondary";
    button.addEventListener("click", () => jumpTo(item.candidateId, item.fieldId));
    const entry = node("li", "");
    entry.append(button);
    list.append(entry);
  }
  element.replaceChildren(node("p", "待補 " + pending.length + " 筆"), list);
}

byId("snapshot").textContent = "公開證據快照 " + snapshot.asOf + "。按候選編號與欄位編號追溯原始資料。";
for (const [id, candidate] of Object.entries(snapshot.candidates).sort(([a], [b]) => a.localeCompare(b))) {
  addOption(byId("candidate"), id, id + "　" + candidate.name);
}
for (const [id, [domain, label]] of Object.entries(snapshot.fields).sort(([a], [b]) => a.localeCompare(b))) {
  addOption(byId("field"), id, id + "　" + domain + "／" + label);
  addOption(byId("required-field"), id, id + "　" + domain + "／" + label);
}
byId("candidate").value = "01";
byId("field").value = "03";
byId("required-field").value = "19";
byId("version").textContent = workshopVersion;
const readWeights = initEvidenceWeights(showRankingCheck);
byId("candidate").addEventListener("change", showCandidate);
byId("field").addEventListener("change", showField);
byId("question").addEventListener("input", () => {
  for (const code of scopeChecks) byId(code).checked = false;
  updateAdoption(selection().row);
});
for (const code of scopeChecks) byId(code).addEventListener("change", () => updateAdoption(selection().row));
byId("add-required").addEventListener("click", () => {
  requiredFields.add(byId("required-field").value);
  showRequiredFields();
  showRankingCheck();
});

byId("screen").addEventListener("submit", event => {
  event.preventDefault();
  const { id, field } = selection();
  const reason = byId("screenReason").value.trim();
  if (!reason) return showStatus("請填寫篩選理由。", true);
  screening.set(id, { candidateId: id, fieldId: field, decision: byId("decision").value, reason });
  showQueue();
  showRankingCheck();
  showStatus("已儲存候選 " + id + " 的篩選紀錄。");
});

byId("answer").addEventListener("submit", event => {
  event.preventDefault();
  const { id, field, key, row } = selection();
  if (!screening.has(id)) return showStatus("請先儲存候選 " + id + " 的篩選紀錄。", true);
  if (screening.get(id).decision.startsWith("排除")) {
    return showStatus("此候選已排除於本輪教學題目。重做篩選後可建立判答。", true);
  }
  const question = byId("question").value.trim();
  const reason = byId("answerReason").value.trim();
  const owner = byId("owner").value.trim();
  const disposition = byId("disposition").value;
  if (disposition === adopt) {
    const issue = scopeIssue(row, question);
    if (issue) {
      updateAdoption(row);
      return showStatus(issue, true);
    }
  }
  if (!question || !reason || (disposition !== adopt && !owner)) {
    return showStatus("請填題目、理由及待補資料的窗口。", true);
  }
  answers.set(key, {
    key, candidateId: id, fieldId: field, question, disposition, reason, owner,
    limits: row[5], source: row[4], evidenceStatus: row[0], evidencePeriod: row[3], evidenceScope: row[2],
    scopeConfirmed: disposition === adopt,
    answerValue: disposition === adopt ? row[1] : null
  });
  showCandidate();
  showQueue();
  showRankingCheck();
  showStatus("已儲存 " + key + " 的判答。");
});

byId("download-review").addEventListener("click", () => {
  const reviewer = byId("reviewer").value.trim();
  const status = byId("download-status");
  if (!reviewer || !screening.size) {
    status.textContent = "請填寫複核者角色或小組，並至少儲存一筆篩選紀錄。";
    return;
  }
  const ahp = readWeights();
  const receipt = {
    workshopVersion, evidenceDate: snapshot.asOf, reviewer,
    exportedAt: new Date().toISOString(),
    screening: [...screening.values()].sort((a, b) => a.candidateId.localeCompare(b.candidateId)),
    answers: sortedAnswers().map(answer => ({
      ...answer, active: !screening.get(answer.candidateId).decision.startsWith("排除")
    })),
    ahp,
    rankingCheck: rankingCheck(ahp)
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(receipt, null, 2)], { type: "application/json" }));
  const link = node("a", "");
  link.href = url;
  link.download = "ohzdp-public-evidence-review.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status.textContent = "已匯出查證紀錄。";
});

showCandidate();
showQueue();
showRequiredFields();
showRankingCheck();
