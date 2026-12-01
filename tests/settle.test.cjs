// 500 randomized trips: checks that "Settle up" clears every balance with the fewest reasonable payments.
// Run: node tests/settle.test.cjs
const { TM: T } = require("./harness.cjs");

// Seeded random numbers, so every run checks the same 500 trips.
let seed = 20250804;
const rand = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (a) => a[Math.floor(rand() * a.length)];
const NAMES = ["Kay", "Keisha", "Marlon", "Dani", "Andre", "Sasha", "Jordan", "Imani"];

const RUNS = 500;
let fails = 0, payments = 0, expenses = 0;
for (let run = 1; run <= RUNS; run++) {
  const crew = NAMES.slice(0, 2 + Math.floor(rand() * 7));
  const trip = { crew, expenses: [] };
  const n = 1 + Math.floor(rand() * 30);
  for (let i = 0; i < n; i++) {
    const split = crew.filter(() => rand() < 0.7);
    trip.expenses.push({
      amount: Math.round(rand() * 50000) / 100,
      rate: rand() < 0.25 ? pick([0.0064, 0.147, 0.5, 1.08]) : 1, // some paid in another currency
      paidBy: pick(crew),
      split: split.length ? split : [],                          // empty = split with everyone
    });
  }
  expenses += n;
  const bal = T.balances(trip);
  const plan = T.settle(trip);
  payments += plan.length;
  const after = { ...bal };
  for (const p of plan) { after[p.from] += p.amt; after[p.to] -= p.amt; }
  const problems = [];
  const net = Object.values(bal).reduce((a, b) => a + b, 0);
  if (Math.abs(net) > 0.01) problems.push("balances net to " + net.toFixed(4));
  for (const [who, v] of Object.entries(after)) if (Math.abs(v) > 0.01) problems.push(who + " still at " + v.toFixed(4));
  if (plan.length > crew.length - 1) problems.push(plan.length + " payments for " + crew.length + " people");
  for (const p of plan) if (!(p.amt > 0) || p.from === p.to) problems.push("bad payment " + JSON.stringify(p));
  if (problems.length) { fails++; console.log("FAIL trip " + run + ": " + problems.join("; ")); }
}
console.log(RUNS + " random trips, " + expenses + " expenses, " + payments + " payments planned: " + (fails ? fails + " failed" : "all balances cleared"));
process.exitCode = fails ? 1 : 0;
setTimeout(() => process.exit(), 200);
