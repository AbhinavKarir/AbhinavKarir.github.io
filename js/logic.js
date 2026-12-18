// Game rules and scoring. No page code here, so it can be tested on its own.
export const ANSWERS = ["ok", "none", "twice", "weight", "cert"];
export const LABELS = { ok: "Looks fine", none: "No receipt", twice: "Received twice",
  weight: "Weight is off", cert: "No certificate" };

// Same checks as the Dollars & Devices rules, in this order.
export function findProblem(lot) {
  const r = lot.receipts;
  if (r.length === 0) return "none";
  if (r.length > 1) return "twice";
  const off = Math.round(Math.abs(r[0].kg - lot.expectedKg) / lot.expectedKg * 10000) / 10000;
  if (off > 0.05) return "weight";
  if (lot.heldData && r[0].certificate === null) return "cert";
  return "ok";
}

export const newGame = (lots) => ({ lots, index: 0, picks: [] });
export const isOver = (s) => s.index >= s.lots.length;

export function pick(s, key) {
  if (isOver(s) || s.picks[s.index] !== undefined) return s; // a second click is ignored
  const picks = s.picks.slice();
  picks[s.index] = key;
  return { ...s, picks };
}

export function next(s) {
  if (s.picks[s.index] === undefined) return s; // answer first
  return { ...s, index: s.index + 1 };
}

export function score(s) {
  let found = 0, falseAlarms = 0, total = 0;
  s.lots.forEach((lot, i) => {
    const truth = findProblem(lot), p = s.picks[i];
    if (truth !== "ok") { total++; if (p === truth) found++; }
    else if (p !== undefined && p !== "ok") falseAlarms++;
  });
  return { found, falseAlarms, total };
}

export const resultLine = ({ found, falseAlarms, total }) =>
  `You found ${found} of ${total} problems and raised ${falseAlarms} false alarm${falseAlarms === 1 ? "" : "s"}.`;
