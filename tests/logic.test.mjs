import { test } from "node:test";
import assert from "node:assert/strict";
import { LOTS } from "../js/data.js";
import { findProblem, newGame, pick, next, score, resultLine } from "../js/logic.js";

const lot = (kg, heldData = true, certificate = "Jan 1, 2026") =>
  ({ expectedKg: 100, heldData, receipts: [{ kg, certificate }] });

test("each batch has the expected problem", () => {
  assert.deepEqual(LOTS.map(findProblem), ["ok", "none", "ok", "weight", "twice", "cert", "ok", "none"]);
});
test("exactly 5% off counts as fine", () => {
  assert.equal(findProblem(lot(105)), "ok");
  assert.equal(findProblem(lot(105.1)), "weight");
});
test("no certificate is fine when no data was held", () => {
  assert.equal(findProblem(lot(100, false, "Not required")), "ok");
});
test("a second click on the same batch is ignored", () => {
  assert.deepEqual(pick(pick(newGame(LOTS), "none"), "ok").picks, ["none"]);
});
test("next does nothing before an answer", () => {
  assert.equal(next(newGame(LOTS)).index, 0);
});
const play = (answers) => answers.reduce((s, a) => next(pick(s, a)), newGame(LOTS));
const right = LOTS.map(findProblem);
test("a perfect game finds all 5", () => {
  assert.deepEqual(score(play(right)), { found: 5, falseAlarms: 0, total: 5 });
});
test("a wrong flag on a fine batch is a false alarm", () => {
  assert.equal(score(play(["weight", ...right.slice(1)])).falseAlarms, 1);
});
test("result lines read naturally", () => {
  assert.equal(resultLine({ found: 4, falseAlarms: 1, total: 5 }), "You found 4 of 5 problems and raised 1 false alarm.");
  assert.equal(resultLine({ found: 5, falseAlarms: 0, total: 5 }), "You found 5 of 5 problems and raised 0 false alarms.");
});
