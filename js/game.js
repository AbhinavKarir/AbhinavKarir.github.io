// Draws the Missing Laptops game. The rules and scoring live in logic.js.
import { LOTS } from "./data.js";
import { ANSWERS, LABELS, findProblem, newGame, pick, next, isOver, score, resultLine } from "./logic.js";

const root = document.getElementById("game");
let state = newGame(LOTS);

// Small helper: make an element with text and attributes, safely (textContent, never raw HTML).
function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") e.className = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  for (const k of kids) e.append(k);
  return e;
}
const row = (k, v) => el("div", {}, el("dt", {}, k), el("dd", {}, v));

// The line at the top: one stop per batch, and the train sits at the batch you are on.
const TRAIN = document.querySelector(".line .tr svg");
let was = 0;
function trip() {
  const n = state.lots.length, at = Math.min(state.index, n - 1), t = TRAIN.cloneNode(true);
  const line = el("div", { class: "trip", "aria-hidden": "true" });
  state.lots.forEach((lot, i) => { const p = state.picks[i]; line.append(el("i", { class: p === undefined ? "" : p === findProblem(lot) ? "yes" : "no" })); });
  t.style.animation = "none";
  t.style.left = was / (n - 1) * 94 + "%";
  requestAnimationFrame(() => requestAnimationFrame(() => { t.style.left = at / (n - 1) * 94 + "%"; was = at; }));
  line.append(t);
  return line;
}

function update(newState, focusId) {
  state = newState;
  draw();
  if (focusId) document.getElementById(focusId)?.focus();
}

function drawBatch() {
  const lot = state.lots[state.index];
  const picked = state.picks[state.index];
  const truth = findProblem(lot);

  const sent = el("section", { class: "paper" }, el("h2", {}, "What the bank sent"),
    el("dl", {}, row("Batch", lot.id), row("Devices", lot.devices), row("Retired", lot.retired),
      row("Expected weight", lot.expectedKg + " kg"), row("Held customer data", lot.heldData ? "Yes" : "No")));

  const got = el("div", { class: "stack" });
  if (lot.receipts.length === 0) got.append(el("div", { class: "empty" }, "No vendor receipt on file for this batch."));
  for (const r of lot.receipts) {
    got.append(el("section", { class: "paper" }, el("h2", {}, "What the vendor received"),
      el("dl", {}, row("Batch", lot.id), row("Received", r.date), row("Weight", r.kg + " kg"),
        row("Destruction certificate", r.certificate === null ? "Not received" : r.certificate.includes(",") ? "Received " + r.certificate : r.certificate))));
  }

  const opts = el("div", { class: "opts", role: "group", "aria-label": "Your answer" });
  for (const key of ANSWERS) {
    const b = el("button", { type: "button", onclick: () => { window.sfx?.(key === truth ? "good" : "bad"); update(pick(state, key), "nextBtn"); } }, LABELS[key]);
    if (picked !== undefined) {
      b.disabled = true;
      if (key === truth) { b.classList.add("right"); b.prepend("\u2713 "); }
      else if (key === picked) { b.classList.add("wrong"); b.prepend("\u2717 "); }
    }
    opts.append(b);
  }

  const live = el("div"); // focus moves to the Next button, which reads the answer out
  if (picked !== undefined) {
    const last = state.index === state.lots.length - 1;
    live.append(el("div", { class: "fb" },
      el("p", { id: "why" }, el("strong", {}, picked === truth ? "Correct. " : `Not quite. The answer is \u201c${LABELS[truth]}\u201d. `), lot.why),
      el("button", { class: "btn solid", id: "nextBtn", type: "button", "aria-describedby": "why", onclick: () => update(next(state), isOver(next(state)) ? "endTitle" : "batchNo") },
        last ? "See your result" : "Next batch")));
  }

  root.replaceChildren(trip(),
    el("div", { class: "intro" }, el("p", {}, "A bank retired these devices. Does the vendor\u2019s receipt match what was sent?"),
      el("p", { id: "batchNo", tabindex: "-1" }, el("strong", {}, `Batch ${state.index + 1} of ${state.lots.length}`))),
    el("p", { class: "rule-line" }, "Expect one receipt, a weight within 5%, and a destruction certificate if the devices held data."),
    el("div", { class: "cards" }, sent, got),
    el("p", { class: "ask" }, "What do you see?"), opts, live);
}

function drawEnd() {
  window.sfx?.("unlock");
  root.replaceChildren(trip(), el("div", { class: "end" },
    el("h2", { id: "endTitle", tabindex: "-1" }, resultLine(score(state))),
    el("p", {}, "The Dollars & Devices dashboard runs these checks and more on 360 batches, gives every problem an owner, and tracks how long it has been open."),
    el("div", { class: "row" },
      el("a", { class: "btn solid", href: "https://dollars-and-devices-abhinav.streamlit.app/" }, "Open the dashboard"),
      el("button", { class: "btn", type: "button", onclick: () => { was = 0; update(newGame(LOTS), "batchNo"); } }, "Play again"),
      el("a", { class: "btn", href: "../index.html" }, "Back to the site"))));
}

function draw() { isOver(state) ? drawEnd() : drawBatch(); }
draw();
