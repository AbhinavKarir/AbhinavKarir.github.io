// Rescue Echo: rules and scoring. Numbers are made up for the game.
export const BUDGET = 50; // thousand dollars
export const START = { payments: 80, anger: 70, burnout: 60 };
export const GOAL = 40; // each meter must end at or below this
export const METERS = { payments: "Failed payments", anger: "Customer complaints", burnout: "Team burnout" };

export const FIXES = [
  { id: "engine", name: "Fix the payment engine and retest it", cost: 20, fx: { payments: -35, burnout: 10 } },
  { id: "audit", name: "Close the security audit findings", cost: 15, fx: { payments: -15, anger: -5 } },
  { id: "recon", name: "Reconcile transactions every day", cost: 8, fx: { payments: -15 } },
  { id: "refunds", name: "Refund customers and post honest status updates", cost: 10, fx: { anger: -30 } },
  { id: "support", name: "Add support staff for the backlog", cost: 9, fx: { anger: -15, burnout: -10 } },
  { id: "hours", name: "Cap overtime and plan a recovery week", cost: 6, fx: { burnout: -25, payments: 5 } },
  { id: "reviews", name: "Hold blameless reviews after each incident", cost: 3, fx: { burnout: -10, payments: -5 } },
  { id: "features", name: "Ship new features to win users back", cost: 14, fx: { anger: -5, burnout: 15, payments: 10 } },
];

const byId = Object.fromEntries(FIXES.map((f) => [f.id, f]));
export const spent = (picks) => picks.reduce((s, id) => s + byId[id].cost, 0);

// Add a fix if it fits the budget; remove it if already picked.
export function toggle(picks, id) {
  if (picks.includes(id)) return picks.filter((p) => p !== id);
  if (spent(picks) + byId[id].cost > BUDGET) return picks;
  return [...picks, id];
}

const clamp = (n) => Math.max(0, Math.min(100, n));
export function project(picks) {
  const m = { ...START };
  for (const id of picks) for (const [k, v] of Object.entries(byId[id].fx)) m[k] += v;
  for (const k in m) m[k] = clamp(m[k]);
  return m;
}

export function outcome(picks) {
  const m = project(picks);
  const passed = Object.fromEntries(Object.keys(m).map((k) => [k, m[k] <= GOAL]));
  return { meters: m, passed, spent: spent(picks), rescued: Object.values(passed).every(Boolean) };
}
