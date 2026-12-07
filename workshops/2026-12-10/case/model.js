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
      return { ...group, matrix, votersCR, ranks: null };
    }
    const ranks = Array(5);
    order.forEach((entry, index) => { ranks[entry.index] = 5 - index; });
    return { ...group, matrix, votersCR, ranks };
  }

  return { pairs, matrixFromVotes, ahp, groupWeights };
})();

if (typeof module !== "undefined") module.exports = workshopModel;
