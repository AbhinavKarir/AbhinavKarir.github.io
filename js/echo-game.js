// Draws the Rescue Echo game. The rules live in echo-logic.js.
import { BUDGET, GOAL, METERS, FIXES, toggle, spent, project, outcome } from "./echo-logic.js";

const root = document.getElementById("game");
let picks = [];
let done = false;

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
const sign = (n) => (n > 0 ? "+" + n : "\u2212" + Math.abs(n));
const effects = (fx) => Object.entries(fx).map(([k, v]) => `${METERS[k]} ${sign(v)}`).join(", ");

function meter(key, value) {
  const good = value <= GOAL;
  return el("div", { class: "meter" },
    el("div", { class: "row" }, el("span", {}, METERS[key]),
      el("strong", { class: good ? "ok" : "bad" }, `${value} ${good ? "\u2713" : "\u2717"}`)),
    el("div", { class: "track", role: "img", "aria-label": `${METERS[key]} ${value} out of 100, goal ${GOAL} or less` },
      el("div", { class: "fill", style: `width:${value}%;background:${good ? "var(--g)" : "var(--p)"}` }),
      el("span", { class: "line" })));
}

function drawPlan(focusId) {
  const used = spent(picks), m = project(picks);
  const list = el("div", { class: "fixes", role: "group", "aria-label": "Fixes you can fund" });
  for (const f of FIXES) {
    const on = picks.includes(f.id);
    const b = el("button", { type: "button", class: "fix", id: "fix-" + f.id, "aria-pressed": String(on),
      onclick: () => { picks = toggle(picks, f.id); drawPlan("fix-" + f.id); } },
      el("b", {}, f.name), el("span", { class: "cost" }, `$${f.cost}k`), el("span", { class: "fx" }, effects(f.fx)));
    if (!on && used + f.cost > BUDGET) b.disabled = true;
    list.append(b);
  }
  const panel = el("aside", { class: "panel" },
    el("h2", {}, "Budget"), el("p", { class: "money" }, `$${used}k of $${BUDGET}k`),
    el("div", { class: "bar" }, el("i", { style: `width:${used / BUDGET * 100}%` })),
    el("h2", { style: "margin-top:20px" }, "Projected at day 90"),
    ...Object.keys(m).map((k) => meter(k, m[k])),
    el("button", { type: "button", class: "btn solid run", onclick: run, ...(picks.length ? {} : { disabled: "" }) }, "Run the 90 days"));
  root.replaceChildren(
    el("p", { class: "intro" }, "Echo, a mobile payments app, failed a security audit and customers are angry. You have 90 days and $50,000."),
    el("p", { class: "goal" }, `Pick the fixes to fund. To rescue Echo, all three meters must end at ${GOAL} or less.`),
    el("div", { class: "layout" }, list, panel));
  // The panel is redrawn each time, so changes are announced from a line that stays on the page.
  if (focusId) document.getElementById("planSay").textContent = `$${used}k of $${BUDGET}k spent. ` + Object.keys(m).map((k) => `${METERS[k]} ${m[k]}`).join(", ") + ".";
  if (focusId) document.getElementById(focusId)?.focus();
}

function run() {
  done = true;
  document.getElementById("planSay").textContent = "";
  const r = outcome(picks);
  window.sfx?.(r.rescued ? "unlock" : "bad");
  const missed = Object.keys(r.passed).filter((k) => !r.passed[k]).map((k) => METERS[k].toLowerCase());
  root.replaceChildren(el("div", { class: "result" },
    el("p", { style: "font-weight:900;margin:0" }, "Day 90"),
    el("h2", { id: "res", tabindex: "-1" }, r.rescued ? "Echo is rescued." : "Echo didn’t make it."),
    el("p", {}, r.rescued
      ? `You spent $${r.spent}k and got every meter to ${GOAL} or less.`
      : `You spent $${r.spent}k, but ${missed.join(" and ")} stayed too high.`),
    el("ul", {}, ...Object.entries(r.meters).map(([k, v]) => el("li", {}, `${METERS[k]}: ${v} ${r.passed[k] ? "\u2713" : "\u2717"}`))),
    el("p", {}, "The lesson from the real project: fixing the technology isn’t enough. A rescue also has to win customers back and protect the team doing the work."),
    el("div", { class: "row" },
      el("button", { type: "button", class: "btn solid", onclick: () => { picks = []; done = false; drawPlan("fix-" + FIXES[0].id); } }, "Play again"),
      el("a", { class: "btn", href: "../index.html#watch" }, "Watch the Project Echo story"))));
  document.getElementById("res").focus();
}

drawPlan();
