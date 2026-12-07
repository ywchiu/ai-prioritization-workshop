"use strict";

function initEvidenceWeights(onChange) {
  const model = workshopModel;
  const get = id => document.getElementById(id);
  const ballots = Array.from({ length: 3 }, () => Array(model.pairs.length).fill(null));
  const voterCount = get("voter-count");
  const voter = get("voter");
  const controls = get("vote-controls");
  const status = get("weight-status");
  const summary = get("weights-table");
  let group = null;
  let individualCR = [];
  let activeBallots = 1;

  function updateStatus(text, error = false) {
    status.textContent = text;
    status.classList.toggle("error", error);
  }

  function invalidate() {
    group = null;
    individualCR = [];
    summary.replaceChildren();
    updateStatus("票表尚未計算。請填完本組各份比較，再計算群體權重。");
    onChange();
  }

  function showBallot() {
    while (voter.options.length > activeBallots) voter.remove(voter.options.length - 1);
    for (let i = voter.options.length; i < activeBallots; i++) voter.add(new Option("第 " + (i + 1) + " 票", i));
    const values = ballots[Number(voter.value)];
    controls.replaceChildren();
    for (const [index, [i, j]] of model.pairs.entries()) {
      const left = evidenceCriteria[i];
      const right = evidenceCriteria[j];
      const select = document.createElement("select");
      select.id = "comparison-" + index;
      select.add(new Option("請選擇", ""));
      for (let n = 9; n >= 2; n--) select.add(new Option("1/" + n, -n));
      for (let n = 1; n <= 9; n++) select.add(new Option(String(n), n));
      select.value = values[index] ?? "";
      select.addEventListener("change", () => {
        values[index] = select.value ? Number(select.value) : null;
        invalidate();
      });
      const label = document.createElement("label");
      label.className = "form-label";
      label.htmlFor = select.id;
      label.textContent = left.id + " " + left.name + "／" + right.id + " " + right.name;
      controls.append(label, select);
    }
  }

  function inputs() {
    return ballots.slice(0, activeBallots).map((values, index) => ({ id: "R" + (index + 1), values: [...values] }));
  }

  get("compute").addEventListener("click", () => {
    const votes = inputs();
    const unfinished = votes.filter(vote => vote.values.includes(null));
    if (unfinished.length) {
      updateStatus("尚有比較未填：" + unfinished.map(vote => vote.id).join("、") + "。", true);
      return;
    }
    individualCR = votes.map(vote => model.ahp(model.matrixFromVotes(vote.values)).cr);
    const consistency = individualCR.map((value, i) => "R" + (i + 1) + " " + value.toFixed(3)).join("、");
    try {
      group = model.groupWeights(votes);
      const entries = evidenceCriteria.map(({ id, name }, i) => {
        const item = document.createElement("li");
        item.textContent = id + " " + name + " ／ " + group.weights[i].toFixed(4) + (group.ranks ? " ／ 順位權重 " + group.ranks[i] : "");
        return item;
      });
      summary.replaceChildren(...entries);
      updateStatus("個別 CR " + consistency + "。群體 CR " + group.cr.toFixed(3) + "。" + (group.ranks ? "" : "準則同順位，請記錄共識後再計分。"));
    } catch (error) {
      updateStatus(error.message + " 個別 CR " + consistency + "。", true);
    }
    onChange();
  });

  voterCount.addEventListener("change", () => {
    activeBallots = Number(voterCount.value);
    if (Number(voter.value) >= activeBallots) voter.value = "0";
    showBallot();
    invalidate();
  });
  voter.addEventListener("change", showBallot);
  showBallot();
  updateStatus("票表尚未計算。請先填寫比較。");
  return () => ({
    scope: "課堂證據採用準則",
    criteria: evidenceCriteria,
    voterInputs: inputs(),
    individualCR,
    groupCR: group?.cr ?? null,
    proportions: group?.weights ?? null,
    rankWeights: group?.ranks ?? null
  });
}
