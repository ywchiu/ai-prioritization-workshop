"use strict";

const assert = require("node:assert/strict");
const model = require("./model.js");

// Exercise the arithmetic with numeric unit-test inputs.
const values = [2, 4, 6, 8, 2, 3, 4, 2, 2, 2];
const matrix = model.matrixFromVotes(values);
assert.equal(matrix[1][0], 1 / matrix[0][1]);
assert.throws(() => model.matrixFromVotes(Array(10).fill(null)), /十組/);
const contradictory = [9, -9, 6, 8, 9, 3, 4, 2, 2, 2];
assert.throws(() => model.groupWeights([{ values: contradictory }]), /CR/);
const reversed = [...values];
reversed[1] = -2;
assert.equal(model.matrixFromVotes(reversed)[0][2], 0.5);
const group = model.groupWeights([{ values }, { values }, { values }]);
assert.deepEqual(group.ranks, [5, 4, 3, 2, 1]);
assert.ok(Math.abs(group.weights.reduce((a, b) => a + b, 0) - 1) < 1e-12);
assert.ok(group.votersCR.every(value => value < 0.10));
console.log("通過：互反比值、個人 CR、群體正規化、順位、缺票與並列");

const tied = model.groupWeights([{ values: Array(model.pairs.length).fill(1) }]);
assert.equal(tied.ranks, null);
assert.deepEqual(tied.weights, Array(5).fill(0.2));
assert.equal(tied.cr, 0);
