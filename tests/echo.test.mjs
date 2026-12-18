import { test } from "node:test";
import assert from "node:assert/strict";
import { BUDGET, FIXES, toggle, spent, project, outcome } from "../js/echo-logic.js";

const pickAll = (ids) => ids.reduce((p, id) => toggle(p, id), []);

test("a balanced plan rescues Echo", () => {
  const r = outcome(pickAll(["engine", "recon", "refunds", "hours", "reviews"]));
  assert.equal(r.spent, 47);
  assert.deepEqual(r.meters, { payments: 30, anger: 40, burnout: 35 });
  assert.equal(r.rescued, true);
});
test("ignoring the team fails even when payments are fixed", () => {
  const r = outcome(pickAll(["engine", "audit", "recon", "refunds"]));
  assert.equal(r.passed.payments, true);
  assert.equal(r.passed.burnout, false);
  assert.equal(r.rescued, false);
});
test("a fix that would break the budget is not added", () => {
  const p = pickAll(["engine", "audit", "recon", "features"]);
  assert.deepEqual(p, ["engine", "audit", "recon"]);
  assert.ok(spent(p) <= BUDGET);
});
test("picking a fix again removes it", () => {
  assert.deepEqual(toggle(["engine"], "engine"), []);
});
test("meters never go below 0 or above 100", () => {
  for (const v of Object.values(project(FIXES.map((f) => f.id)))) assert.ok(v >= 0 && v <= 100);
});
test("at least one plan within budget can win", () => {
  const ids = FIXES.map((f) => f.id);
  let wins = 0;
  for (let mask = 0; mask < 1 << ids.length; mask++) {
    const p = ids.filter((_, i) => mask & (1 << i));
    if (spent(p) <= BUDGET && outcome(p).rescued) wins++;
  }
  assert.ok(wins > 0);
});
