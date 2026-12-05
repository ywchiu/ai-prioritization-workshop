"use strict";

const model = workshopModel;
const data = caseData;
const $ = id => document.getElementById(id);
const copyVotes = () => data.voters.map(voter => ({ ...voter, values: [...voter.values] }));
const fmt = (value, digits = 3) => value === null ? "待查" : value.toFixed(digits);

let voters = copyVotes();
let group = null;
let activeEvidence = data.snapshot.evidence;
let approvedProposal = null;
let scoreResult = null;

function element(tag, content) {
  const node = document.createElement(tag);
  if (content instanceof Node) node.append(content);
  else node.textContent = content;
  return node;
}

function table(id, heading, columns, records, numeric = []) {
  const wrap = element("div", "");
  wrap.className = "table-wrap";
  wrap.tabIndex = 0;
  wrap.setAttribute("role", "region");
  wrap.setAttribute("aria-label", heading);
  const view = element("table", "");
  view.append(element("caption", heading));
  const head = view.createTHead().insertRow();
  const body = view.createTBody();
  columns.forEach((name, index) => {
    const cell = element("th", name);
    cell.scope = "col";
    if (numeric.includes(index)) cell.className = "numeric";
    head.append(cell);
  });
  records.forEach(record => {
    const row = body.insertRow();
    record.forEach((value, index) => {
      const cell = element(index ? "td" : "th", value);
      if (!index) cell.scope = "row";
      if (numeric.includes(index)) cell.className = "numeric";
      row.append(cell);
    });
  });
  wrap.append(view);
  $(id).replaceChildren(wrap);
}

function status(id, message, error = false) {
  $(id).textContent = message;
  $(id).classList.toggle("error", error);
}

function fillSelect(select, choices) {
  select.replaceChildren(...choices.map(([value, label]) => {
    const option = element("option", label);
    option.value = value;
    return option;
  }));
}

function showVoteControls() {
  const voter = voters[Number($("voter").value)];
  const choices = [[1, "1"]];
  for (let value = 2; value <= 9; value++) choices.push([value, String(value)]);
  for (let value = 2; value <= 9; value++) choices.push([-value, `1/${value}`]);
  const records = model.pairs.map(([i, j], index) => {
    const name = `${data.criteria[i].id} / ${data.criteria[j].id}`;
    const select = element("select", "");
    select.setAttribute("aria-label", name);
    fillSelect(select, choices);
    select.value = voter.values[index];
    select.addEventListener("change", () => {
      voter.values[index] = Number(select.value);
      group = null;
      $("weights-table").replaceChildren();
      status("weight-status", "表格已修改，請按「重新計算」。");
      showScores();
    });
    return [name, data.criteria[i].name, data.criteria[j].name, select];
  });
  table("vote-controls", "左側標準相對於右側標準的重要性", ["比較組", "左側", "右側", "比值"], records);
}

function showWeights() {
  try {
    const consistency = voters.map(voter => model.ahp(model.matrixFromVotes(voter.values)).cr);
    group = model.groupWeights(voters);
    status("weight-status", `個別 CR：${consistency.map(value => fmt(value)).join("、")}。群體 CR：${fmt(group.cr)}。`);
    table("weights-table", "群體權重與計分用順位權重", ["標準", "群體比例", "順位權重"],
      data.criteria.map((criterion, index) => [
        criterion.id, fmt(group.weights[index], 4), String(group.ranks[index])
      ]), [1, 2]);
  } catch (error) {
    group = null;
    $("weights-table").replaceChildren();
    const consistency = voters.map(voter => `${voter.id} ${fmt(model.ahp(model.matrixFromVotes(voter.values)).cr)}`);
    status("weight-status", `${error.message} 個別 CR：${consistency.join("、")}。`, true);
  }
  showScores();
}

function scenarioInputs() {
  const scenario = $("scenario").value;
  let ranks = [...group.ranks];
  let evidence = activeEvidence;
  if (scenario === "swap") [ranks[0], ranks[1]] = [ranks[1], ranks[0]];
  if (scenario === "pending") {
    const missing = evidence.Z02.slice();
    missing[4] = null;
    evidence = { ...evidence, Z02: missing };
  }
  return { scenario, ranks, evidence };
}

function showScores() {
  if (!group) {
    scoreResult = null;
    $("download").disabled = true;
    $("score-table").replaceChildren();
    status("score-status", "完成權重計算後可查看分數。", true);
    return;
  }
  const { ranks, evidence } = scenarioInputs();
  scoreResult = model.score(data, evidence, ranks);
  $("download").disabled = false;
  const snapshotId = approvedProposal?.id ?? data.snapshot.id;
  const final = scoreResult.status === "ranked";
  const msg = final ? `本輪最大原始分 ${fmt(scoreResult.max)}。` : "目前有判答待查。共同分母與名次暫停發布。";
  status("score-status", `快照 ${snapshotId}。順位權重 ${ranks.join("、")}。 ${msg}`, !final);
  const rows = scoreResult.rows.map(row => [
    row.id, ...row.points.map(value => fmt(value, 2)), fmt(row.raw),
    final ? fmt(row.normalized) : "—", final ? String(row.place) : "—"
  ]);
  table("score-table", "各題貢獻與排序（畫面四捨五入）", ["項目", "C1", "C2", "C3", "C4", "C5", "原始分", "正規化", "名次"], rows, [1, 2, 3, 4, 5, 6, 7, 8]);
}

const reviewMessages = {
  "review-required": "可進入人工複核。確認摘錄與題目選項吻合後，再核准演練。",
  "scope-mismatch": "保留舊版。來源範圍不同，且填報點數無法回答涵蓋行政區數。",
  "missing-evidence": "保留舊版。這份提案只顯示證據缺口，請記入待查。",
  "approved-for-demo": "已套用演練變更，步驟六已重算。可下載本次紀錄或恢復舊版。"
};

function showProposal(note) {
  const proposal = data.proposals[Number($("proposal").value)];
  const result = model.reviewProposal(data, proposal);
  $("approve").disabled = result.status !== "review-required" || approvedProposal?.id === proposal.id;
  $("revert").disabled = approvedProposal === null;
  table("proposal-table", "提案差異", ["項目", "舊選項", "提議選項", "發布日期", "來源範圍", "摘錄"], [
    [`${proposal.candidate} / ${proposal.criterion}`, String(proposal.before), proposal.after === null ? "待查" : String(proposal.after),
      proposal.published, proposal.scope, proposal.excerpt]
  ]);
  status("proposal-status", note ?? reviewMessages[result.status] ?? "請檢核來源格式與基準版本。", result.status !== "review-required");
}

function downloadRun() {
  const { scenario, ranks, evidence } = scenarioInputs();
  const run = {
    lessonVersion: data.version,
    inputSnapshot: data.snapshot.id,
    sourceScope: data.snapshot.scope,
    voterInputs: voters,
    individualCR: group.votersCR,
    groupCR: group.cr,
    groupWeights: group.weights,
    scenario,
    scoringRankWeights: ranks,
    inputEvidence: evidence,
    approvedDemoUpdate: approvedProposal,
    results: scoreResult
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(run, null, 2)], { type: "application/json" }));
  const link = element("a", "");
  link.href = url;
  link.download = `ohzdp-${data.version}-${scenario}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

$("version").textContent = data.version;
table("input-table", "候選、公開演練紀錄與示範審查結論", ["編號", "工作項目", "來源摘錄", "結論及理由"],
  data.candidates.map(item => [
    item.id, item.proposed, data.snapshot.sourceNotes[item.id], `${item.decision}。 ${item.reason}。`
  ]));
table("question-table", "同一題適用於所有納入項目", ["標準", "題目", "選項編碼"],
  data.criteria.map(criterion => [
    `${criterion.id} ${criterion.name}`, criterion.question,
    Object.entries(criterion.options).map(([code, label]) => `${code} ${label}`).join(" ／ ")
  ]));
fillSelect($("voter"), voters.map((voter, index) => [index, voter.name]));
fillSelect($("proposal"), data.proposals.map((proposal, index) => [
  index, `${proposal.candidate} ${proposal.criterion}　${proposal.id}`
]));

$("voter").addEventListener("change", showVoteControls);
$("compute").addEventListener("click", showWeights);
$("scenario").addEventListener("change", showScores);
$("proposal").addEventListener("change", () => showProposal());
$("contradiction").addEventListener("click", () => {
  const index = Number($("voter").value);
  voters[index].values[0] = 9;
  voters[index].values[1] = -9;
  voters[index].values[4] = 9;
  showVoteControls();
  showWeights();
});
$("reset").addEventListener("click", () => {
  voters = copyVotes();
  activeEvidence = data.snapshot.evidence;
  approvedProposal = null;
  $("scenario").value = "baseline";
  showVoteControls();
  showWeights();
  showProposal();
});
$("approve").addEventListener("click", () => {
  const proposal = data.proposals[Number($("proposal").value)];
  const result = model.reviewProposal(data, proposal, true);
  if (result.status !== "approved-for-demo") return;
  approvedProposal = proposal;
  activeEvidence = result.evidence;
  $("scenario").value = "baseline";
  showScores();
  showProposal(reviewMessages[result.status]);
});
$("revert").addEventListener("click", () => {
  approvedProposal = null;
  activeEvidence = data.snapshot.evidence;
  $("scenario").value = "baseline";
  showScores();
  showProposal("已恢復舊版快照，步驟六已重算。");
});
$("download").addEventListener("click", downloadRun);

showVoteControls();
showWeights();
showProposal();
