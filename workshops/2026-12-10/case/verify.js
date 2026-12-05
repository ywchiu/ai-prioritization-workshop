"use strict";

const assert = require("node:assert/strict");
const data = require("./data.js");
const model = require("./model.js");

const group = model.groupWeights(data.voters);
assert.deepEqual(group.ranks, [5, 4, 3, 2, 1]);
assert.equal(group.cr.toFixed(6), "0.010106");
assert.deepEqual(group.weights.map(value => value.toFixed(4)), ["0.4489", "0.2413", "0.1580", "0.0949", "0.0568"]);
assert.ok(Math.abs(group.weights.reduce((sum, value) => sum + value, 0) - 1) < 1e-12);
assert.equal(model.ahp(model.matrixFromVotes(Array(10).fill(1))).cr, 0);
assert.throws(() => model.groupWeights([{ values: Array(10).fill(1) }]), /同順位/);
assert.throws(() => model.matrixFromVotes([1]), /十組/);

const contradictory = structuredClone(data.voters);
contradictory[0].values[0] = 9;
contradictory[0].values[1] = -9;
contradictory[0].values[4] = 9;
assert.throws(() => model.groupWeights(contradictory), /CR ≥ 0.10/);

const baseline = model.score(data, data.snapshot.evidence, group.ranks);
assert.equal(baseline.status, "ranked");
assert.equal(baseline.rows.length, 5);
assert.deepEqual(baseline.rows.map(item => item.normalized.toFixed(3)), ["1.000", "0.976", "0.780", "0.659", "0.634"]);
assert.equal(baseline.rows[0].raw.toFixed(3), "13.667");
assert.equal(baseline.rows[2].points[4], 0);
assert.deepEqual(model.score(data, data.snapshot.evidence, [4, 5, 3, 2, 1]).rows.map(row => row.place), [1, 1, 3, 4, 4]);

const pending = structuredClone(data.snapshot.evidence);
pending.Z02[4] = null;
const blocked = model.score(data, pending, group.ranks);
assert.equal(blocked.status, "pending");
assert.ok(blocked.rows.every(row => row.place === null && row.normalized === null));
assert.equal(blocked.rows.find(row => row.id === "Z02").raw, null);

assert.deepEqual(data.proposals.map(proposal => model.reviewProposal(data, proposal).status),
  ["review-required", "scope-mismatch", "missing-evidence"]);
assert.equal(model.reviewProposal(data, { ...data.proposals[0], before: 2 }, true).status, "stale-baseline");
assert.equal(model.reviewProposal(data, { ...data.proposals[0], after: 1 }, true).status, "unchanged");
const approved = model.reviewProposal(data, data.proposals[0], true);
assert.equal(approved.status, "approved-for-demo");
assert.equal(model.score(data, approved.evidence, group.ranks).max, 15);
assert.equal(data.snapshot.evidence.Z01[3], 1);
assert.deepEqual(model.score(data, data.snapshot.evidence, group.ranks), baseline);
console.log("通過：AHP、CR、並列、缺值、提案複核、基準重算");
