// Renders every page, trip tab and form with the sample trips and checks that nothing breaks.
// Run: node tests/app.test.cjs
const { els, TM: T } = require("./harness.cjs");

let fails = 0;
const ok = (name, fn) => {
  try { fn(); console.log("ok  ", name); }
  catch (e) { fails++; console.log("FAIL", name, "-", e.message); }
};
const clean = (html) => {
  const m = html.replace(/data-id="[^"]*"/g, "").match(/.{0,50}(undefined|NaN|\[object|Invalid Date).{0,30}/);
  if (m) throw new Error("bad text: " + m[0]);
};

ok("welcome screens", () => {
  T.render();
  if (!els.overlay.innerHTML.includes("Every trip")) throw new Error("welcome missing");
  clean(els.overlay.innerHTML);
  T.ui.setup = true; T.render(); clean(els.overlay.innerHTML); T.ui.setup = false;
});

T.setSt(T.seed());
T.getSt().onboarded = true;

ok("pages", () => {
  for (const r of ["home", "trips", "help", "preferences"]) {
    location.hash = "#" + r; T.render(); clean(els.root.innerHTML);
    if (els.root.innerHTML.length < 800) throw new Error("page too short: " + r);
  }
});

ok("trip filters", () => {
  location.hash = "#trips";
  for (const f of ["upcoming", "ongoing", "past", "all"]) { T.ui.filter = f; T.render(); clean(els.root.innerHTML); }
  for (const k of ["Carnival", "Negril", "Atlanta", "Lisbon"]) if (!els.root.innerHTML.includes(k)) throw new Error("missing " + k);
});

ok("every tab of every trip", () => {
  for (const t of T.getSt().trips) for (const tab of ["overview", "plan", "budget", "bookings", "packing", "journal", "crew"]) {
    location.hash = "#trip-" + t.id; T.ui.tab = tab; T.render(); clean(els.root.innerHTML);
  }
});

ok("forms and dialogs", () => {
  const t = T.getSt().trips[0];
  const modals = [{ type: "trip" }, { type: "trip", id: t.id }, { type: "item", id: t.id + "|", day: t.start },
    { type: "item", id: t.id + "|" + t.items[0].id }, { type: "exp", id: t.id + "|" }, { type: "exp", id: t.id + "|" + t.expenses[1].id },
    { type: "bk", id: t.id }, { type: "entry", id: t.id }, { type: "confirm", title: "a", text: "b", yes: "c" }, { type: "text", title: "x", text: "<i>" }];
  for (const m of modals) {
    T.ui.modal = m; T.render(); clean(els.overlay.innerHTML);
    if (els.overlay.innerHTML.length < 200) throw new Error("empty dialog: " + m.type);
  }
  T.ui.modal = null;
});

ok("balances net to zero", () => {
  const t = T.getSt().trips[0];
  const sum = Object.values(T.balances(t)).reduce((a, b) => a + b, 0);
  if (Math.abs(sum) > 0.01) throw new Error("balances net to " + sum);
});

ok("empty app", () => {
  T.setSt(T.blank()); T.getSt().onboarded = true;
  for (const r of ["home", "trips", "help", "preferences"]) { location.hash = "#" + r; T.render(); clean(els.root.innerHTML); }
});

console.log(fails ? fails + " failed" : "All app checks passed");
process.exitCode = fails ? 1 : 0;
setTimeout(() => process.exit(), 200);
