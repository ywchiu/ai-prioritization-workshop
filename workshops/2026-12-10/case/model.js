"use strict";

const workshopModel = (() => {
  const RI = 1.12;
  const tolerance = 1e-10;
  const pairs = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]];

  function average(values) {
    return values.reduce((total, value) => total + value, 0) / values.length;
  }

  function matrixFromVotes(values) {
    if (!Array.isArray(values) || values.length !== pairs.length ||
        !values.every(value => Number.isInteger(value) && Math.abs(value) >= 1 && Math.abs(value) <= 9)) {
      throw new Error("請填完十組比較，每組選 1 至 9 或對應的倒數。");
    }
    const matrix = Array.from({ length: 5 }, () => Array(5).fill(1));
    pairs.forEach(([row, col], index) => {
      const value = values[index] < 0 ? 1 / Math.abs(values[index]) : values[index];
      matrix[row][col] = value;
      matrix[col][row] = 1 / value;
    });
    return matrix;
  }

  function ahp(matrix) {
    const sums = matrix[0].map((_, col) => matrix.reduce((sum, row) => sum + row[col], 0));
    const weights = matrix.map(row => average(row.map((value, col) => value / sums[col])));
    const lambda = average(matrix.map((row, index) =>
      row.reduce((sum, value, col) => sum + value * weights[col], 0) / weights[index]));
    const ci = Math.max(0, (lambda - matrix.length) / (matrix.length - 1));
    return { sums, weights, lambda, ci, cr: ci / RI };
  }

  function groupWeights(voters) {
    if (!voters.length) throw new Error("至少需要一份比較表。");
    const matrices = voters.map(person => matrixFromVotes(person.values));
    const votersCR = matrices.map(matrix => ahp(matrix).cr);
    if (votersCR.some(cr => cr >= 0.1)) throw new Error("至少一份投票的 CR ≥ 0.10，請先回看比較。");
    const matrix = matrices[0].map((row, i) =>
      row.map((_, j) => Math.exp(average(matrices.map(member => Math.log(member[i][j]))))));
    const group = ahp(matrix);
    const order = group.weights.map((weight, index) => ({ weight, index }))
      .sort((a, b) => b.weight - a.weight);
    if (order.some((entry, index) => index && Math.abs(entry.weight - order[index - 1].weight) < tolerance)) {
      throw new Error("群體權重同順位，請記錄共識規則並處理後再計分。");
    }
    const ranks = Array(5);
    order.forEach((entry, index) => { ranks[entry.index] = 5 - index; });
    return { ...group, matrix, votersCR, ranks };
  }

  function optionScore(criterion, answer) {
    if (!Number.isInteger(answer) || !Object.hasOwn(criterion.options, answer)) {
      throw new Error(`${criterion.id} 的判答超出可用選項。`);
    }
    const options = Object.keys(criterion.options);
    return options.length === 2 ? answer : answer / options.length;
  }

  function score(data, evidence, ranks) {
    if (!ranks || [...ranks].sort().join(",") !== "1,2,3,4,5") {
      throw new Error("五個順位權重必須各用一次 1 至 5。");
    }
    const included = data.candidates.filter(item => item.decision === "納入");
    const rows = included.map(item => {
      const answers = evidence[item.id];
      if (!answers || answers.length !== data.criteria.length) throw new Error(`${item.id} 的判答表不完整。`);
      const points = data.criteria.map((criterion, index) =>
        answers[index] === null ? null : optionScore(criterion, answers[index]) * ranks[index]);
      const raw = points.includes(null) ? null : points.reduce((sum, value) => sum + value, 0);
      return { id: item.id, name: item.name, answers, points, raw, normalized: null, place: null };
    });
    if (rows.some(row => row.raw === null)) return { status: "pending", rows };
    const max = Math.max(...rows.map(row => row.raw));
    if (max <= 0) return { status: "no-positive-maximum", rows };
    rows.sort((a, b) => Math.abs(b.raw - a.raw) <= tolerance ? a.id.localeCompare(b.id) : b.raw - a.raw);
    rows.forEach((row, index) => {
      row.normalized = row.raw / max;
      row.place = index && Math.abs(row.raw - rows[index - 1].raw) <= tolerance ? rows[index - 1].place : index + 1;
    });
    return { status: "ranked", max, rows };
  }

  function reviewProposal(data, proposal, approve = false) {
    const index = data.criteria.findIndex(item => item.id === proposal.criterion);
    const original = data.snapshot.evidence[proposal.candidate];
    if (!original || index < 0) return { status: "unknown-field" };
    if (proposal.scope !== data.snapshot.scope) return { status: "scope-mismatch" };
    if (!proposal.id || !proposal.excerpt?.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(proposal.published) ||
        proposal.published <= data.snapshot.published) return { status: "invalid-source" };
    if (proposal.before !== original[index]) return { status: "stale-baseline" };
    if (proposal.after === null) return { status: "missing-evidence" };
    optionScore(data.criteria[index], proposal.after);
    if (proposal.after === original[index]) return { status: "unchanged" };
    if (!approve) return { status: "review-required" };
    const answers = original.slice();
    answers[index] = proposal.after;
    return { status: "approved-for-demo", evidence: { ...data.snapshot.evidence, [proposal.candidate]: answers } };
  }

  return { pairs, matrixFromVotes, ahp, groupWeights, score, reviewProposal };
})();

if (typeof module !== "undefined") module.exports = workshopModel;
