{
const KEY = "tripmate.v2";
const root = document.getElementById("root"), overlay = document.getElementById("overlay"), tourEl = document.getElementById("tour"), toastsEl = document.getElementById("toasts");

/* ---------- helpers ---------- */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const SYM = { USD: "$", JMD: "J$", TTD: "TT$", BBD: "Bds$", XCD: "EC$", BSD: "B$", KYD: "CI$", GYD: "G$", EUR: "€", GBP: "£", CAD: "C$", MXN: "MX$", DOP: "RD$" };
const CCYS = Object.keys(SYM);
const money = (n, c, d) => { const v = Number(n || 0); const dd = d ?? (Math.abs(v) >= 1000 || Number.isInteger(v) ? 0 : 2); return (v < 0 ? "−" : "") + (SYM[c] || c + " ") + Math.abs(v).toLocaleString("en", { minimumFractionDigits: dd, maximumFractionDigits: dd }); };
const pd = (s) => { if (!s) return null; const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const today = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const diff = (a, b) => Math.round((b - a) / 86400000);
const dfmt = (d, o) => d.toLocaleDateString("en-GB", o || { day: "numeric", month: "short" });
const range = (t) => { const a = pd(t.start), b = pd(t.end); return a.getFullYear() === b.getFullYear() ? `${dfmt(a)} – ${dfmt(b, { day: "numeric", month: "short", year: "numeric" })}` : `${dfmt(a, { day: "numeric", month: "short", year: "numeric" })} – ${dfmt(b, { day: "numeric", month: "short", year: "numeric" })}`; };
const nights = (t) => Math.max(0, diff(pd(t.start), pd(t.end)));
const uid = () => Math.random().toString(36).slice(2, 8);
const code = (s) => { const w = String(s || "").replace(/[^A-Za-z ]/g, " ").trim().split(/\s+/).filter(Boolean); if (!w.length) return "TRP"; return (w.length >= 3 ? w.slice(0, 3).map((x) => x[0]).join("") : w.length === 2 ? w[0].slice(0, 2) + w[1][0] : w[0].slice(0, 3)).toUpperCase(); };
const COLORS = [["Navy", "#1b2f55"], ["Coral", "#d9582f"], ["Lagoon", "#1f7f8c"], ["Hibiscus", "#b8325a"], ["Palm", "#2f6b3e"], ["Dusk", "#5a3f8f"]];
const AVC = ["#e8663f", "#2a8f8b", "#5a3f8f", "#b8325a", "#2f6b3e", "#3c6fb6", "#a5692a"];
const avc = (name) => AVC[[...String(name)].reduce((s, c) => s + c.charCodeAt(0), 0) % AVC.length];
const CATS = ["Food", "Stay", "Transport", "Activities", "Shopping", "Other"];
const P = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  bag: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  plane: '<path d="M2 16l20-6-20-6 4 6-4 6zM6 10h8"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
  camera: '<path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4"/>'
};
const ic = (n, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ""}</svg>`;

/* ---------- state ---------- */
let st = null;
const ui = { modal: null, tab: "overview", filter: "upcoming", q: "", sort: "soon", slide: 0, setup: false, tour: -1, draftDay: null, helpQ: "" };
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(st)); return true; }
  catch (e) { toast("This browser is out of space. Remove some photos to keep saving."); return false; }
}
function load() { try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.v === 2) return s; } catch (e) { /* ignore */ } return null; }
const blank = () => ({ v: 2, onboarded: false, toured: false, user: { name: "", home: "", currency: "USD", style: [] }, trips: [] });
const trip = (id) => st.trips.find((t) => t.id === id);
const status = (t) => { const n = today(), a = pd(t.start), b = pd(t.end); return n < a ? "upcoming" : n > b ? "past" : "ongoing"; };
const me = () => st.user.name || "You";

function seed() {
  const s = blank(); s.onboarded = true; s.demo = true;
  Object.assign(s.user, { name: "Kay", home: "Miami", currency: "USD", style: ["Food", "Culture"] });
  const t0 = today(), D = (n) => iso(addDays(t0, n));
  const crew = ["Kay", "Keisha", "Marlon", "Dani"];
  s.trips = [
    { id: "carnival", name: "Carnival in Port of Spain", city: "Port of Spain", country: "Trinidad and Tobago", code: "POS", start: "2027-02-04", end: "2027-02-10", currency: "USD", budget: 2400, color: "#d9582f", crew, notes: "Band registration closes 15 Dec. Bring comfortable shoes for the road march.",
      items: [{ id: uid(), day: "2027-02-04", time: "14:30", title: "Land at Piarco International", place: "Piarco", cost: 0, note: "" }, { id: uid(), day: "2027-02-06", time: "19:00", title: "Panorama finals", place: "Queen's Park Savannah", cost: 45, note: "Buy tickets early" }, { id: uid(), day: "2027-02-08", time: "04:00", title: "J'ouvert", place: "Downtown", cost: 120, note: "" }, { id: uid(), day: "", time: "", title: "Doubles at Maracas Bay", place: "Maracas", cost: 10, note: "Idea for a free day" }],
      expenses: [{ id: uid(), date: "2026-11-02", desc: "Flights (4 people)", cat: "Transport", amount: 1480, ccy: "USD", rate: 1, paidBy: "Keisha", split: crew.slice() }, { id: uid(), date: "2026-11-10", desc: "Guesthouse deposit", cat: "Stay", amount: 3400, ccy: "TTD", rate: 0.147, paidBy: "Kay", split: crew.slice() }],
      bookings: [{ id: uid(), type: "Flight", title: "MIA → POS", date: "2027-02-04", time: "09:40", conf: "QK7R2M", addr: "", cost: 1480 }, { id: uid(), type: "Stay", title: "Guesthouse in Woodbrook", date: "2027-02-04", time: "15:00", conf: "WB-20417", addr: "Woodbrook, Port of Spain", cost: 0 }],
      packing: ["Passport", "Comfortable sneakers", "Sunscreen", "Reusable water bottle", "Phone charger and power bank", "Costume (pick up 5 Feb)"].map((x, i) => ({ id: uid(), text: x, done: i < 2 })), journal: [] },
    { id: "negril", name: "Weekend in Negril", city: "Negril", country: "Jamaica", code: "NEG", start: D(18), end: D(21), currency: "JMD", budget: 180000, color: "#1f7f8c", crew: ["Kay", "Dani"], notes: "",
      items: [{ id: uid(), day: D(18), time: "12:00", title: "Drive from Montego Bay", place: "MBJ → Negril", cost: 9000, note: "" }, { id: uid(), day: D(19), time: "17:30", title: "Sunset at Rick's Café", place: "West End", cost: 6000, note: "" }],
      expenses: [{ id: uid(), date: D(-5), desc: "Villa, 3 nights", cat: "Stay", amount: 96000, ccy: "JMD", rate: 1, paidBy: "Dani", split: ["Kay", "Dani"] }],
      bookings: [{ id: uid(), type: "Stay", title: "Seven Mile Beach villa", date: D(18), time: "14:00", conf: "NV-3381", addr: "Norman Manley Blvd", cost: 96000 }],
      packing: [{ id: uid(), text: "Swimsuits", done: false }, { id: uid(), text: "Snorkel set", done: false }], journal: [] },
    { id: "friendsgiving", name: "Friendsgiving in Atlanta", city: "Atlanta", country: "United States", code: "ATL", start: D(-3), end: D(2), currency: "USD", budget: 900, color: "#5a3f8f", crew: ["Kay", "Marlon"], notes: "",
      items: [{ id: uid(), day: D(0), time: "18:00", title: "Friendsgiving dinner", place: "Marlon's place", cost: 0, note: "Bringing mac and cheese" }, { id: uid(), day: D(1), time: "11:00", title: "Ponce City Market", place: "Old Fourth Ward", cost: 40, note: "" }],
      expenses: [{ id: uid(), date: D(-3), desc: "Flight", cat: "Transport", amount: 238, ccy: "USD", rate: 1, paidBy: "Kay", split: ["Kay"] }, { id: uid(), date: D(-1), desc: "Groceries", cat: "Food", amount: 126.4, ccy: "USD", rate: 1, paidBy: "Marlon", split: ["Kay", "Marlon"] }],
      bookings: [], packing: [{ id: uid(), text: "Warm jacket", done: true }], journal: [{ id: uid(), date: D(-2), text: "Landed to 9°C — the jacket was the right call. Walked the BeltLine at sunset.", photos: [] }] },
    { id: "lisbon", name: "Lisbon and Porto", city: "Lisbon", country: "Portugal", code: "LIS", start: "2026-09-03", end: "2026-09-12", currency: "EUR", budget: 2200, color: "#1b2f55", crew: ["Kay", "Keisha"], notes: "",
      items: [{ id: uid(), day: "2026-09-04", time: "10:00", title: "Tram 28 through Alfama", place: "Alfama", cost: 3, note: "" }, { id: uid(), day: "2026-09-09", time: "16:00", title: "Port tasting", place: "Vila Nova de Gaia", cost: 25, note: "" }],
      expenses: [{ id: uid(), date: "2026-09-03", desc: "Apartment", cat: "Stay", amount: 940, ccy: "EUR", rate: 1, paidBy: "Kay", split: ["Kay", "Keisha"] }, { id: uid(), date: "2026-09-06", desc: "Pastéis and coffee (all week)", cat: "Food", amount: 86, ccy: "EUR", rate: 1, paidBy: "Keisha", split: ["Kay", "Keisha"] }, { id: uid(), date: "2026-09-08", desc: "Train to Porto", cat: "Transport", amount: 62, ccy: "EUR", rate: 1, paidBy: "Keisha", split: ["Kay", "Keisha"] }],
      bookings: [], packing: [], journal: [{ id: uid(), date: "2026-09-04", text: "Got lost in Alfama on purpose. Best custard tart was the one we didn't plan.", photos: [] }] }
  ];
  return s;
}

/* ---------- money maths ---------- */
const inTrip = (e) => (Number(e.amount) || 0) * (Number(e.rate) || 1);
const spent = (t) => t.expenses.reduce((s, e) => s + inTrip(e), 0);
function balances(t) {
  const b = {}; t.crew.forEach((n) => (b[n] = 0));
  t.expenses.forEach((e) => { const v = inTrip(e), sp = (e.split && e.split.length ? e.split : t.crew); b[e.paidBy] = (b[e.paidBy] || 0) + v; sp.forEach((n) => (b[n] = (b[n] || 0) - v / sp.length)); });
  return b;
}
function settle(t) {
  const b = balances(t), cred = [], debt = [];
  Object.entries(b).forEach(([n, v]) => { if (v > 0.005) cred.push([n, v]); else if (v < -0.005) debt.push([n, -v]); });
  cred.sort((a, b2) => b2[1] - a[1]); debt.sort((a, b2) => b2[1] - a[1]);
  const out = []; let i = 0, j = 0;
  while (i < debt.length && j < cred.length) { const x = Math.min(debt[i][1], cred[j][1]); out.push({ from: debt[i][0], to: cred[j][0], amt: x }); debt[i][1] -= x; cred[j][1] -= x; if (debt[i][1] < 0.005) i++; if (cred[j][1] < 0.005) j++; }
  return out;
}

/* ---------- routes ---------- */
const route = () => { const h = (location.hash || "").slice(1); if (h.startsWith("trip-") && trip(h.slice(5))) return h; return ["home", "trips", "help", "preferences"].includes(h) ? h : "home"; };
const go = (r) => { if (location.hash.slice(1) === r) render(); else location.hash = r; };
const NAVS = [["home", "Home", "home"], ["trips", "My trips", "bag"], ["help", "Help", "help"], ["preferences", "Profile", "user"]];

function shell() {
  const r = route(), cur = r.startsWith("trip-") ? "trips" : r;
  return `<header class="top"><div class="in"><a class="brand" href="#home">${ic("plane", 24)}Trip<b>Mate</b></a>
    <nav class="tabsnav" aria-label="Main" data-tour="nav">${NAVS.map((n) => `<a href="#${n[0]}" ${cur === n[0] ? 'aria-current="page"' : ""}>${ic(n[2], 18)}${n[1]}</a>`).join("")}</nav>
    <div class="grow"></div><button class="btn primary" data-act="new-trip" data-tour="new">${ic("plus", 18)} <span>Plan a trip</span></button></div></header>
  <main class="content" id="main">${(r.startsWith("trip-") ? tripPage(trip(r.slice(5))) : (V[r] || V.home)())}</main>
  <nav class="bnav" aria-label="Main">${NAVS.map((n) => `<a href="#${n[0]}" ${cur === n[0] ? 'aria-current="page"' : ""}>${ic(n[2])}<span>${n[1].replace("My ", "")}</span></a>`).join("")}</nav>`;
}
const head = (t, sub, act = "") => `<div class="pagehead"><div><h1>${t}</h1>${sub ? `<p>${sub}</p>` : ""}</div><div class="row">${act}</div></div>`;
const empty = (t, d, b = "") => `<div class="empty"><h3>${t}</h3><p>${d}</p>${b}</div>`;
const avatars = (names) => `<div class="avs">${names.slice(0, 5).map((n) => `<span class="av" style="background:${avc(n)}" title="${esc(n)}">${esc(n[0] || "?")}</span>`).join("")}${names.length > 5 ? `<span class="av" style="background:#8a93a8">+${names.length - 5}</span>` : ""}</div>`;
const meter = (v, max) => { const p = max > 0 ? Math.min(100, v / max * 100) : 0; return `<div class="meter" role="img" aria-label="${Math.round(p)}% of budget used"><i class="${max > 0 && v > max ? "over" : p > 80 ? "warn" : ""}" style="width:${max > 0 ? p : 0}%"></i></div>`; };

function pass(t, compact) {
  const s = status(t), d = diff(today(), pd(t.start)), left = diff(today(), pd(t.end));
  const big = s === "upcoming" ? d : s === "ongoing" ? left + 1 : nights(t);
  const lbl = s === "upcoming" ? (d === 1 ? "day to go" : "days to go") : s === "ongoing" ? (left === 0 ? "last day" : "days left") : "nights away";
  return `<article class="pass" style="--c:${esc(t.color)}" data-tour="pass" aria-label="${esc(t.name)}">
    <div class="main"><div class="row spread"><span class="lbl">${esc(me().toUpperCase())} · ${t.crew.length} TRAVELLER${t.crew.length > 1 ? "S" : ""}</span><span class="tag ${s === "upcoming" ? "up" : s === "ongoing" ? "on" : ""}" style="background:rgba(255,255,255,.18);color:#fff">${s === "ongoing" ? "Happening now" : s === "upcoming" ? "Upcoming" : "Memories"}</span></div>
      <div class="route"><div><div class="lbl">FROM</div><div class="code">${esc(code(st.user.home || "Home"))}</div></div><div class="line">${ic("plane", 22)}</div><div style="text-align:right"><div class="lbl">TO</div><div class="code">${esc(t.code || code(t.city))}</div></div></div>
      <div><h2 style="color:#fff">${esc(t.name)}</h2><div style="opacity:.85">${esc(t.city)}${t.country ? ", " + esc(t.country) : ""}</div></div>
      <div class="facts"><div><span class="lbl">DATES</span><b>${range(t)}</b></div><div><span class="lbl">BUDGET</span><b>${money(spent(t), t.currency)} of ${money(t.budget, t.currency)}</b></div></div></div>
    <div class="stub"><div><div class="big">${big}</div><div class="small muted">${lbl}</div></div><div style="flex:1">${avatars(t.crew)}<div class="bars" aria-hidden="true" style="margin-top:12px">${Array.from({ length: 16 }, () => "<i></i>").join("")}</div></div>
      ${compact ? `<a class="btn navy sm" href="#trip-${esc(t.id)}">Open trip</a>` : ""}</div></article>`;
}

/* ---------- views ---------- */
const V = {};
V.home = () => {
  const ts = st.trips.slice(), on = ts.filter((t) => status(t) === "ongoing"), up = ts.filter((t) => status(t) === "upcoming").sort((a, b) => pd(a.start) - pd(b.start));
  const next = on[0] || up[0];
  const y = today().getFullYear(), thisYear = ts.filter((t) => pd(t.start).getFullYear() === y);
  const days = thisYear.reduce((s, t) => s + nights(t) + 1, 0);
  const visited = new Set(ts.filter((t) => status(t) === "past" && t.country).map((t) => t.country)).size;
  const hr = new Date().getHours(), hi = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening";
  const cl = checklist(), done = cl.filter((x) => x.d).length;
  return head(`${hi}${st.user.name ? ", " + esc(st.user.name) : ""}`, next ? (status(next) === "ongoing" ? `You're in ${esc(next.city)} right now. Have the best time.` : `${esc(next.city)} is ${diff(today(), pd(next.start))} days away.`) : "No trips planned yet. Where to next?")
  + (next ? pass(next, true) : `<section class="card">${empty("Your next adventure starts here", "Add a destination and dates. TripMate builds the day-by-day plan for you to fill in.", `<button class="btn primary" data-act="new-trip">${ic("plus", 18)} Plan your first trip</button>`)}</section>`)
  + (done < cl.length && !st.hideChecklist ? `<section class="card" data-tour="check"><header><div><h2>Getting started</h2><p class="small muted">${done} of ${cl.length} done</p></div><button class="btn ghost sm" data-act="hide-check">Hide</button></header>${meter(done, cl.length)}<div class="list" style="margin-top:8px">${cl.map((x) => `<div class="row spread"><span class="row">${x.d ? `<span class="tag ok">Done</span>` : `<span class="tag">To do</span>`}<span style="${x.d ? "text-decoration:line-through;color:var(--muted)" : ""}">${x.t}</span></span>${x.d ? "" : `<button class="btn sm" data-act="${x.a}" data-id="${x.id || ""}">Start</button>`}</div>`).join("")}</div></section>` : "")
  + `<div class="grid g3"><div class="card kpi"><div class="l">Trips in ${y}</div><div class="v">${thisYear.length}</div></div><div class="card kpi"><div class="l">Days away in ${y}</div><div class="v">${days}</div></div><div class="card kpi"><div class="l">Countries visited</div><div class="v">${visited}</div><div class="small muted">From trips you've finished</div></div></div>`
  + (up.length + on.length > 1 ? `<section><div class="row spread" style="margin-bottom:12px"><h2>Coming up</h2><a href="#trips" class="btn ghost sm">All trips</a></div><div class="trips">${[...on, ...up].filter((t) => t !== next).slice(0, 3).map(card).join("")}</div></section>` : "");
};
function checklist() {
  const t = st.trips;
  return [
    { t: "Plan a trip", d: t.length > 0, a: "new-trip" },
    { t: "Add something to your itinerary", d: t.some((x) => x.items.length), a: "first-tab", id: "plan" },
    { t: "Log an expense", d: t.some((x) => x.expenses.length), a: "first-tab", id: "budget" },
    { t: "Start a packing list", d: t.some((x) => x.packing.length), a: "first-tab", id: "packing" },
    { t: "Add a travel buddy", d: t.some((x) => x.crew.length > 1), a: "first-tab", id: "crew" },
    { t: "Take the quick tour", d: !!st.toured, a: "tour" }
  ];
}
function card(t) {
  const s = status(t), sp = spent(t);
  return `<a class="trip" href="#trip-${esc(t.id)}" style="--c:${esc(t.color)}"><div class="cov"><div class="row spread"><span class="code">${esc(t.code || code(t.city))}</span><span class="tag" style="background:rgba(255,255,255,.2);color:#fff">${s === "ongoing" ? "Now" : s === "upcoming" ? `In ${diff(today(), pd(t.start))} days` : "Past"}</span></div><b style="font-size:18px">${esc(t.name)}</b></div>
    <div class="bd"><div class="row spread small"><span>${range(t)}</span>${avatars(t.crew)}</div>${meter(sp, t.budget)}<div class="row spread small"><span class="muted">Spent</span><b>${money(sp, t.currency)} / ${money(t.budget, t.currency)}</b></div></div></a>`;
}
V.trips = () => {
  const q = ui.q.toLowerCase();
  let list = st.trips.filter((t) => (ui.filter === "all" || status(t) === ui.filter) && (!q || (t.name + " " + t.city + " " + t.country + " " + t.crew.join(" ")).toLowerCase().includes(q)));
  list.sort((a, b) => ui.sort === "name" ? a.name.localeCompare(b.name) : ui.sort === "late" ? pd(b.start) - pd(a.start) : pd(a.start) - pd(b.start));
  const cnt = (k) => st.trips.filter((t) => k === "all" || status(t) === k).length;
  return head("My trips", "Every trip, from the one you're dreaming about to the ones you'll never forget.", `<button class="btn primary" data-act="new-trip">${ic("plus", 18)} Plan a trip</button>`)
  + `<div class="row"><div class="seg" role="group" aria-label="Show">${[["upcoming", "Upcoming"], ["ongoing", "Happening now"], ["past", "Past"], ["all", "All"]].map(([k, l]) => `<button data-act="filter" data-id="${k}" aria-pressed="${ui.filter === k}">${l} (${cnt(k)})</button>`).join("")}</div>
    <label class="sr" for="tq">Search trips</label><input id="tq" class="inp" style="max-width:280px" placeholder="Search trips, places, people" value="${esc(ui.q)}" data-bind="q">
    <label class="sr" for="ts">Sort</label><select id="ts" class="inp" style="max-width:190px" data-bind="sort"><option value="soon" ${ui.sort === "soon" ? "selected" : ""}>Soonest first</option><option value="late" ${ui.sort === "late" ? "selected" : ""}>Latest first</option><option value="name" ${ui.sort === "name" ? "selected" : ""}>Name</option></select></div>`
  + (list.length ? `<div class="trips">${list.map(card).join("")}</div>` : `<section class="card">${st.trips.length ? empty("No trips here", "Try another filter or search.") : empty("No trips yet", "Plan your first one — it takes a minute.", `<button class="btn primary" data-act="new-trip">Plan a trip</button>`)}</section>`);
};

/* ---------- trip page ---------- */
const TABS = [["overview", "Overview"], ["plan", "Itinerary"], ["budget", "Budget"], ["bookings", "Bookings"], ["packing", "Packing"], ["journal", "Journal"], ["crew", "Crew and sharing"]];
function tripPage(t) {
  const tab = TABS.some((x) => x[0] === ui.tab) ? ui.tab : "overview";
  return `<div class="row spread"><a href="#trips" class="btn ghost sm">← All trips</a><div class="row"><button class="btn sm" data-act="edit-trip" data-id="${esc(t.id)}">${ic("edit", 16)} Edit trip</button><button class="btn sm ghost" data-act="del-trip" data-id="${esc(t.id)}">Delete</button></div></div>`
  + pass(t, false)
  + `<div class="ttabs"><div class="seg" role="tablist" aria-label="Trip sections">${TABS.map(([k, l]) => `<button role="tab" data-act="tab" data-id="${k}" aria-pressed="${tab === k}">${l}</button>`).join("")}</div></div>`
  + T[tab](t);
}
const T = {};
T.overview = (t) => {
  const sp = spent(t), nx = t.items.filter((i) => i.day && pd(i.day) >= today()).sort((a, b) => (a.day + a.time).localeCompare(b.day + b.time))[0];
  const pk = t.packing.length ? Math.round(t.packing.filter((p) => p.done).length / t.packing.length * 100) : 0;
  return `<div class="grid g2"><section class="card"><header><h2>Budget</h2><button class="btn sm" data-act="tab" data-id="budget">Open</button></header>${meter(sp, t.budget)}<p><b>${money(sp, t.currency)}</b> spent of ${money(t.budget, t.currency)} · ${t.budget - sp >= 0 ? money(t.budget - sp, t.currency) + " left" : money(sp - t.budget, t.currency) + " over"}</p><p class="small muted">${t.crew.length > 1 ? money(sp / t.crew.length, t.currency) + " per person so far" : "Solo trip"}</p></section>
    <section class="card"><header><h2>Next on the plan</h2><button class="btn sm" data-act="tab" data-id="plan">Itinerary</button></header>${nx ? `<p><b>${esc(nx.title)}</b></p><p class="muted">${dfmt(pd(nx.day), { weekday: "long", day: "numeric", month: "short" })}${nx.time ? " at " + esc(nx.time) : ""}${nx.place ? " · " + esc(nx.place) : ""}</p>` : `<p class="muted">Nothing scheduled ahead. Add plans to any day.</p>`}</section>
    <section class="card"><header><h2>Packing</h2><button class="btn sm" data-act="tab" data-id="packing">Open</button></header>${meter(pk, 100)}<p>${t.packing.filter((p) => p.done).length} of ${t.packing.length} packed</p></section>
    <section class="card"><header><h2>Bookings</h2><button class="btn sm" data-act="tab" data-id="bookings">Open</button></header>${t.bookings.length ? t.bookings.slice(0, 3).map((b) => `<p><span class="tag">${esc(b.type)}</span> ${esc(b.title)} <span class="muted small">${b.date ? dfmt(pd(b.date)) : ""}</span></p>`).join("") : `<p class="muted">Keep flights, stays and tickets here.</p>`}</section></div>
    <form class="card" data-form="notes" data-id="${esc(t.id)}"><header><h2>Trip notes</h2></header><label class="f"><span class="sr">Notes</span><textarea name="notes" placeholder="Visas, reminders, ideas…">${esc(t.notes)}</textarea></label><div class="row" style="margin-top:10px"><button class="btn sm navy">Save notes</button></div></form>`;
};
T.plan = (t) => {
  const days = []; for (let d = pd(t.start); d <= pd(t.end); d = addDays(d, 1)) days.push(iso(d));
  const item = (i, list) => { const k = list.indexOf(i); return `<div class="item"><span class="tm">${esc(i.time || "—")}</span><div><b>${esc(i.title)}</b>${i.place ? `<div class="small muted">${esc(i.place)}</div>` : ""}${i.note ? `<div class="small">${esc(i.note)}</div>` : ""}${Number(i.cost) ? `<div class="small muted">About ${money(i.cost, t.currency)}</div>` : ""}</div>
    <div class="acts"><button class="btn icon ghost" aria-label="Move up" data-act="mv" data-id="${t.id}|${i.id}|-1" ${k === 0 ? "disabled" : ""}>${ic("up", 16)}</button><button class="btn icon ghost" aria-label="Move down" data-act="mv" data-id="${t.id}|${i.id}|1" ${k === list.length - 1 ? "disabled" : ""}>${ic("down", 16)}</button><button class="btn icon ghost" aria-label="Edit" data-act="edit-item" data-id="${t.id}|${i.id}">${ic("edit", 16)}</button><button class="btn icon ghost" aria-label="Delete" data-act="del-item" data-id="${t.id}|${i.id}">${ic("trash", 16)}</button></div></div>`; };
  const ideas = t.items.filter((i) => !i.day);
  return `<section class="card"><header><div><h2>Day by day</h2><p class="small muted">${days.length} days. Add plans with a time to keep them in order.</p></div><button class="btn primary sm" data-act="add-item" data-id="${t.id}|">${ic("plus", 16)} Add plan</button></header>
    <div class="grid" style="gap:22px">${days.map((d, n) => { const its = t.items.filter((i) => i.day === d); return `<div class="day"><h3>Day ${n + 1} <span class="small muted">${dfmt(pd(d), { weekday: "long", day: "numeric", month: "long" })}</span></h3>${its.length ? its.map((i) => item(i, its)).join("") : `<p class="small muted">Free day so far.</p>`}<button class="btn ghost sm" data-act="add-item" data-id="${t.id}|${d}">${ic("plus", 16)} Add to day ${n + 1}</button></div>`; }).join("")}</div></section>
    <section class="card"><header><h2>Ideas for later</h2><button class="btn sm" data-act="add-item" data-id="${t.id}|idea">${ic("plus", 16)} Add idea</button></header>${ideas.length ? ideas.map((i) => item(i, ideas)).join("") : `<p class="small muted">Somewhere to keep places you might fit in.</p>`}</section>`;
};
T.budget = (t) => {
  const sp = spent(t), by = {}; t.expenses.forEach((e) => (by[e.cat] = (by[e.cat] || 0) + inTrip(e)));
  const mx = Math.max(...Object.values(by), 1), bal = balances(t), sett = settle(t);
  return `<div class="grid g2"><section class="card"><header><h2>Budget</h2><button class="btn sm" data-act="edit-trip" data-id="${t.id}">Change budget</button></header>${meter(sp, t.budget)}<p style="font-size:22px"><b>${money(sp, t.currency)}</b> <span class="muted">of ${money(t.budget, t.currency)}</span></p><p class="small ${sp > t.budget ? "" : "muted"}">${t.budget ? (sp > t.budget ? `Over by ${money(sp - t.budget, t.currency)}` : `${money(t.budget - sp, t.currency)} left`) : "Set a budget to track against it."}</p>
      <h3 style="margin-top:12px">By category</h3>${Object.keys(by).length ? Object.entries(by).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div class="bar"><span>${esc(c)}</span><span class="t"><i style="width:${(v / mx * 100).toFixed(1)}%"></i></span><span class="num small">${money(v, t.currency)}</span></div>`).join("") : `<p class="small muted">No expenses yet.</p>`}</section>
    <section class="card"><header><h2>Who owes who</h2></header>${t.crew.length < 2 ? `<p class="muted">Add travel buddies to split costs.</p>` : `<div class="list">${t.crew.map((n) => `<div class="row spread"><span class="row"><span class="av" style="background:${avc(n)};margin:0">${esc(n[0])}</span>${esc(n)}</span><b class="num" style="color:${bal[n] >= 0 ? "var(--ok)" : "var(--coralInk)"}">${bal[n] >= 0 ? "gets back " : "owes "}${money(Math.abs(bal[n]), t.currency, 2)}</b></div>`).join("")}</div>
      <h3 style="margin-top:14px">To settle up</h3>${sett.length ? sett.map((s) => `<p>${esc(s.from)} pays ${esc(s.to)} <b>${money(s.amt, t.currency, 2)}</b></p>`).join("") : `<p class="small muted">Everyone's square.</p>`}`}</section></div>
    <section class="card"><header><h2>Expenses</h2><button class="btn primary sm" data-act="add-exp" data-id="${t.id}">${ic("plus", 16)} Log expense</button></header>
    ${t.expenses.length ? `<div class="scroll"><table><thead><tr><th>Date</th><th>What</th><th>Paid by</th><th class="num">Amount</th><th class="num">In ${esc(t.currency)}</th><th></th></tr></thead><tbody>${t.expenses.slice().sort((a, b) => b.date.localeCompare(a.date)).map((e) => `<tr><td>${dfmt(pd(e.date))}</td><td><b>${esc(e.desc)}</b><br><span class="tiny muted">${esc(e.cat)} · split ${(e.split || t.crew).length} way${(e.split || t.crew).length > 1 ? "s" : ""}</span></td><td>${esc(e.paidBy)}</td><td class="num">${money(e.amount, e.ccy, 2)}</td><td class="num">${money(inTrip(e), t.currency, 2)}</td><td><button class="btn icon ghost" aria-label="Edit" data-act="edit-exp" data-id="${t.id}|${e.id}">${ic("edit", 16)}</button><button class="btn icon ghost" aria-label="Delete" data-act="del-exp" data-id="${t.id}|${e.id}">${ic("trash", 16)}</button></td></tr>`).join("")}</tbody></table></div>` : empty("No expenses yet", "Log what you spend in any currency — TripMate converts it to the trip's currency at the rate you enter.")}</section>`;
};
T.bookings = (t) => `<section class="card"><header><h2>Bookings</h2><button class="btn primary sm" data-act="add-bk" data-id="${t.id}">${ic("plus", 16)} Add booking</button></header>
  ${t.bookings.length ? `<div class="list">${t.bookings.slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).map((b) => `<div class="row spread"><div><span class="tag">${esc(b.type)}</span> <b>${esc(b.title)}</b><div class="small muted">${b.date ? dfmt(pd(b.date), { weekday: "short", day: "numeric", month: "short" }) : ""}${b.time ? " · " + esc(b.time) : ""}${b.addr ? " · " + esc(b.addr) : ""}</div>${b.conf ? `<div class="small">Confirmation <b>${esc(b.conf)}</b></div>` : ""}</div><div class="row">${b.conf ? `<button class="btn sm" data-act="copy" data-id="${esc(b.conf)}">${ic("copy", 16)} Copy code</button>` : ""}<button class="btn icon ghost" aria-label="Delete booking" data-act="del-bk" data-id="${t.id}|${b.id}">${ic("trash", 16)}</button></div></div>`).join("")}</div>` : empty("No bookings yet", "Flights, stays, cars and tickets — with confirmation codes you can copy at the desk.")}</section>`;
const TEMPLATES = { Essentials: ["Passport or ID", "Phone charger", "Travel adapter", "Medications", "Insurance details", "Copies of bookings"], Beach: ["Swimsuits", "Sunscreen", "Sunglasses", "Hat", "Flip-flops", "Beach towel"], City: ["Comfortable walking shoes", "Day bag", "Light jacket", "Umbrella"], Carnival: ["Costume", "Body glitter", "Waist bag", "Earplugs", "Water bottle", "Old sneakers"], Work: ["Laptop and charger", "Business cards", "Smart outfit", "Notebook"] };
T.packing = (t) => { const dn = t.packing.filter((p) => p.done).length;
  return `<section class="card"><header><div><h2>Packing list</h2><p class="small muted">${dn} of ${t.packing.length} packed</p></div></header>${meter(dn, t.packing.length || 1)}
  <form class="row" data-form="pack" data-id="${t.id}" style="margin:14px 0"><label class="sr" for="pk">Add an item</label><input id="pk" name="text" class="inp" style="flex:1" placeholder="Add an item, e.g. snorkel" required><button class="btn navy">Add</button></form>
  <p class="small muted">Quick add a list:</p><div class="chips" style="margin-bottom:10px">${Object.keys(TEMPLATES).map((k) => `<button class="chip" data-act="tpl" data-id="${t.id}|${k}">${k}</button>`).join("")}</div>
  ${t.packing.length ? t.packing.map((p) => `<label class="chk ${p.done ? "done" : ""}"><input type="checkbox" data-pack="${t.id}|${p.id}" ${p.done ? "checked" : ""}><span class="grow">${esc(p.text)}</span><button type="button" class="btn icon ghost" aria-label="Remove ${esc(p.text)}" data-act="del-pack" data-id="${t.id}|${p.id}">${ic("trash", 16)}</button></label>`).join("") : `<p class="muted">Nothing on the list yet.</p>`}
  ${t.packing.length ? `<div class="row" style="margin-top:12px"><button class="btn sm ghost" data-act="unpack" data-id="${t.id}">Untick all</button></div>` : ""}</section>`; };
T.journal = (t) => `<section class="card"><header><div><h2>Journal</h2><p class="small muted">Notes and photos as you go. Photos are shrunk to save space.</p></div><button class="btn primary sm" data-act="add-entry" data-id="${t.id}">${ic("plus", 16)} New entry</button></header>
  ${t.journal.length ? t.journal.slice().sort((a, b) => b.date.localeCompare(a.date)).map((j) => `<div class="entry"><div class="row spread"><b>${dfmt(pd(j.date), { weekday: "long", day: "numeric", month: "long" })}</b><span class="row"><label class="btn sm">${ic("camera", 16)} Add photos<input type="file" accept="image/*" multiple class="sr" data-photo="${t.id}|${j.id}"></label><button class="btn icon ghost" aria-label="Delete entry" data-act="del-entry" data-id="${t.id}|${j.id}">${ic("trash", 16)}</button></span></div><p>${esc(j.text)}</p>${j.photos.length ? `<div class="photos">${j.photos.map((src, i) => `<figure style="margin:0;position:relative"><img src="${src.startsWith("data:image/") ? src : ""}" alt="Photo ${i + 1} from ${esc(t.city)}" loading="lazy"><button class="btn icon sm" style="position:absolute;top:6px;right:6px;min-height:32px;width:32px" aria-label="Remove photo" data-act="del-photo" data-id="${t.id}|${j.id}|${i}">${ic("trash", 14)}</button></figure>`).join("")}</div>` : ""}</div>`).join("") : empty("Nothing written yet", "Capture the moments you'll want to remember — a sentence is enough.")}</section>`;
T.crew = (t) => `<div class="grid g2"><section class="card"><header><h2>Travel crew</h2></header><div class="list">${t.crew.map((n) => `<div class="row spread"><span class="row"><span class="av" style="background:${avc(n)};margin:0">${esc(n[0])}</span><b>${esc(n)}</b>${n === me() ? '<span class="tag">You</span>' : ""}</span>${n === me() ? "" : `<button class="btn sm ghost" data-act="del-crew" data-id="${t.id}|${esc(n)}">Remove</button>`}</div>`).join("")}</div>
    <form class="row" data-form="crew" data-id="${t.id}" style="margin-top:12px"><label class="sr" for="cn">Name</label><input id="cn" name="name" class="inp" style="flex:1" placeholder="Add a name" required><button class="btn navy">Add</button></form></section>
  <section class="card"><header><h2>Share the plan</h2></header><p>Send your crew the whole trip — dates, itinerary, bookings and budget — as a message they can read anywhere.</p>
    <div class="row"><button class="btn primary" data-act="share" data-id="${t.id}">${ic("copy", 18)} Copy trip summary</button><button class="btn" data-act="invite-msg" data-id="${t.id}">Copy invite message</button></div>
    <p class="note" style="margin-top:12px">Live shared editing, where everyone updates the same trip from their own phone, needs accounts and a secure server. It's the next milestone; for now, share the summary.</p></section></div>`;

V.help = () => {
  const q = ui.helpQ.toLowerCase(), arts = HELP.filter((a) => !q || (a.t + a.b).toLowerCase().includes(q));
  return head("Help and tutorials", "Quick guides to get the most out of TripMate.")
  + `<div class="grid g3"><button class="card" style="text-align:left;cursor:pointer" data-act="tour">${ic("spark", 24)}<h3 style="margin-top:8px">Take the quick tour</h3><p class="small muted">Five stops, under a minute.</p></button><button class="card" style="text-align:left;cursor:pointer" data-act="welcome">${ic("plane", 24)}<h3 style="margin-top:8px">Replay the welcome</h3><p class="small muted">Your trips stay as they are.</p></button><button class="card" style="text-align:left;cursor:pointer" data-act="new-trip">${ic("plus", 24)}<h3 style="margin-top:8px">Plan a trip</h3><p class="small muted">Start with a place and dates.</p></button></div>
  <section class="card"><label class="sr" for="hq">Search help</label><input id="hq" class="inp" placeholder="Search help, e.g. split, currency, photos" value="${esc(ui.helpQ)}" data-bind="helpQ">${arts.map((a) => `<details class="faq"><summary>${esc(a.t)}</summary>${a.b}</details>`).join("") || empty("No matches", "Try another word.")}</section>`;
};
const HELP = [
  { t: "Plan a trip in a minute", b: "<ol><li>Choose <b>Plan a trip</b>.</li><li>Add the place and your dates. TripMate creates a day for each date.</li><li>Set a budget and currency, and add who's coming.</li></ol>" },
  { t: "Build your itinerary", b: "<p>Open a trip, go to <b>Itinerary</b> and add plans to any day. Give them a time to keep them in order, or use the arrows. Not sure when? Save it under <b>Ideas for later</b>.</p>" },
  { t: "Track spending in any currency", b: "<p>In <b>Budget</b>, log each expense in the currency you paid. Enter the exchange rate once and TripMate converts it into the trip's currency. TripMate doesn't fetch live rates, so check your bank or card app for the rate you got.</p>" },
  { t: "Split costs with friends", b: "<p>Choose who paid and who it's for. <b>Who owes who</b> keeps a running balance and suggests the fewest payments to settle up.</p>" },
  { t: "Keep bookings handy", b: "<p>Save flights, stays and tickets with confirmation codes. Use <b>Copy code</b> at the check-in desk.</p>" },
  { t: "Pack with lists", b: "<p>Add items or tap a ready-made list like Beach or Carnival. Tick things off as they go in the bag.</p>" },
  { t: "Journal and photos", b: "<p>Write a line a day and add photos. Photos are resized to save space in your browser.</p>" },
  { t: "Share with your crew", b: "<p>In <b>Crew and sharing</b>, copy a summary of the whole trip and paste it into your group chat.</p>" },
  { t: "Where is my data saved?", b: "<p>This version saves everything in this browser on this device. Clearing your browser data removes it. Copy a backup any time from <b>Profile</b>.</p>" }
];
V.preferences = () => {
  let used = 0; try { used = (localStorage.getItem(KEY) || "").length; } catch (e) { /* ignore */ }
  return head("Profile", "Your details and how TripMate works for you.")
  + `<form class="card" data-form="prefs"><div class="grid g2"><label class="f">Your name<input name="name" value="${esc(st.user.name)}" placeholder="First name"></label><label class="f">Home city<input name="home" value="${esc(st.user.home)}" placeholder="e.g. Miami"><span class="hint">Shown as the departure on your boarding passes.</span></label>
    <label class="f">Usual currency<select name="currency">${CCYS.map((c) => `<option ${st.user.currency === c ? "selected" : ""}>${c}</option>`).join("")}</select><span class="hint">Used for new trips. Each trip can have its own.</span></label></div><div class="row" style="margin-top:14px"><button class="btn primary">Save</button></div></form>
  <section class="card"><header><h2>Your data</h2></header><p class="small muted">About ${(used / 1024).toFixed(0)} KB used in this browser. Photos take the most space.</p>
    <div class="row"><button class="btn" data-act="backup">${ic("copy", 18)} Copy backup</button><button class="btn" data-act="sample">Load sample trips</button><button class="btn ghost" data-act="wipe">Delete everything</button></div></section>`;
};

/* ---------- welcome + setup ---------- */
const SLIDES = [
  { t: "Every trip, in one place", b: "Ditch the docs and spreadsheets. Dates, plans, bookings and notes live together.", art: `<svg class="big" viewBox="0 0 420 300" aria-hidden="true"><rect x="40" y="70" width="340" height="170" rx="22" fill="#0f1f3d"/><rect x="30" y="58" width="340" height="170" rx="22" fill="#fff"/><rect x="30" y="58" width="236" height="170" rx="22" fill="#e8663f"/><rect x="250" y="58" width="16" height="170" fill="#e8663f"/><text x="56" y="128" font-family="Quicksand" font-weight="700" font-size="44" fill="#fff">MIA</text><text x="168" y="128" font-family="Quicksand" font-weight="700" font-size="44" fill="#fff">POS</text><path d="M60 160h180" stroke="#fff" stroke-dasharray="8 6" stroke-width="3"/><circle cx="316" cy="120" r="26" fill="#2a8f8b"/><path d="M296 180h40M296 192h28" stroke="#1b2f55" stroke-width="6" stroke-linecap="round"/><circle cx="266" cy="58" r="11" fill="#1b2f55"/><circle cx="266" cy="228" r="11" fill="#1b2f55"/></svg>` },
  { t: "Budget as you go", b: "Log costs in any currency, see what's left, and settle up with friends in the fewest payments.", art: `<svg class="big" viewBox="0 0 420 300" aria-hidden="true"><ellipse cx="210" cy="262" rx="150" ry="16" fill="#0f1f3d"/><rect x="70" y="150" width="56" height="100" rx="10" fill="#2a8f8b"/><rect x="146" y="110" width="56" height="140" rx="10" fill="#f2b84b"/><rect x="222" y="70" width="56" height="180" rx="10" fill="#e8663f"/><rect x="298" y="130" width="56" height="120" rx="10" fill="#fff"/><circle cx="330" cy="70" r="34" fill="#f2b84b"/><circle cx="330" cy="70" r="24" fill="none" stroke="#fff" stroke-width="5"/><text x="319" y="80" font-family="Quicksand" font-weight="700" font-size="28" fill="#fff">$</text></svg>` },
  { t: "Plan it with your crew", b: "Add who's coming, split costs fairly and share the whole plan to your group chat in one tap.", art: `<svg class="big" viewBox="0 0 420 300" aria-hidden="true"><path d="M40 230 Q210 120 380 230" fill="none" stroke="#2a8f8b" stroke-width="5" stroke-dasharray="10 8"/><circle cx="110" cy="150" r="42" fill="#e8663f"/><circle cx="210" cy="118" r="48" fill="#f2b84b"/><circle cx="310" cy="150" r="42" fill="#2a8f8b"/><circle cx="110" cy="140" r="16" fill="#fff"/><circle cx="210" cy="106" r="18" fill="#fff"/><circle cx="310" cy="140" r="16" fill="#fff"/><path d="M84 178a26 22 0 0 1 52 0M180 152a30 24 0 0 1 60 0M284 178a26 22 0 0 1 52 0" fill="#fff"/><path d="M210 214c-16-20-24-32-24-44a24 24 0 0 1 48 0c0 12-8 24-24 44z" fill="#fff"/><circle cx="210" cy="170" r="9" fill="#e8663f"/></svg>` }
];
function welcome() {
  return `<div class="welcome" role="dialog" aria-modal="true" aria-label="Welcome to TripMate"><div class="row" style="padding:18px clamp(20px,6vw,80px)"><span class="brand" style="color:#fff">${ic("plane", 24)}Trip<b>Mate</b></span><div class="grow"></div><button class="btn sm" data-act="to-setup">Skip</button></div>
    <div class="slides" id="slides">${SLIDES.map((s, i) => `<section class="slide" aria-label="${i + 1} of ${SLIDES.length}"><div><h1>${s.t}</h1><p>${s.b}</p></div><div class="ill">${s.art}</div></section>`).join("")}</div>
    <div class="foot"><div class="dots" role="group" aria-label="Slides">${SLIDES.map((_, i) => `<button data-act="slide" data-id="${i}" aria-label="Slide ${i + 1}" aria-pressed="${ui.slide === i}"></button>`).join("")}</div>
    <div class="row"><button class="btn" data-act="slide" data-id="${Math.max(0, ui.slide - 1)}" ${ui.slide === 0 ? "disabled" : ""}>Back</button><button class="btn primary" data-act="${ui.slide === SLIDES.length - 1 ? "to-setup" : "slide"}" data-id="${ui.slide + 1}" id="wnext">${ui.slide === SLIDES.length - 1 ? "Get started" : "Next"}</button></div></div></div>`;
}
function setup() {
  const STY = ["Beach", "Food", "Culture", "Adventure", "Nightlife", "Family", "Business"];
  return `<div class="setup" role="dialog" aria-modal="true" aria-label="Set up TripMate"><div class="in"><span class="brand">${ic("plane", 24)}Trip<b>Mate</b></span><h1>Let's make it yours</h1><p class="muted">Three quick questions. Change them any time in Profile.</p>
    <form class="grid" data-form="setup"><div class="grid g2"><label class="f">What should we call you?<input name="name" value="${esc(st.user.name)}" placeholder="First name" autocomplete="given-name"></label><label class="f">Home city<input name="home" value="${esc(st.user.home)}" placeholder="e.g. Kingston"><span class="hint">Your trips start from here.</span></label></div>
    <label class="f" style="max-width:280px">Usual currency<select name="currency">${CCYS.map((c) => `<option ${st.user.currency === c ? "selected" : ""}>${c}</option>`).join("")}</select></label>
    <fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:700;font-size:14px;margin-bottom:8px">How do you like to travel? Pick any.</legend><div class="chips">${STY.map((x) => `<button type="button" class="chip" data-act="style" data-id="${x}" aria-pressed="${st.user.style.includes(x)}">${x}</button>`).join("")}</div></fieldset>
    <h2 style="margin-top:8px">How would you like to start?</h2><div class="choice"><button name="start" value="blank"><b>Plan my first trip</b><span>Start with an empty slate.</span></button><button name="start" value="sample"><b>Show me sample trips</b><span>Explore four example trips first.</span></button></div></form></div></div>`;
}

/* ---------- modals ---------- */
function modal() {
  const m = ui.modal; if (!m) return "";
  const wrap = (title, body) => `<div class="scrim" data-act="scrim"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt"><header><h2 id="mt">${title}</h2><button class="x" data-act="close" aria-label="Close">×</button></header><div class="body">${body}</div></div></div>`;
  if (m.type === "trip") { const t = m.id ? trip(m.id) : { name: "", city: "", country: "", code: "", start: iso(addDays(today(), 30)), end: iso(addDays(today(), 34)), currency: st.user.currency, budget: "", color: COLORS[st.trips.length % COLORS.length][1], crew: [me()] };
    return wrap(m.id ? "Edit trip" : "Plan a trip", `<form class="grid" data-form="trip" data-id="${esc(m.id || "")}">
      <div class="grid g2"><label class="f">Where to?<input name="city" required value="${esc(t.city)}" placeholder="City or place"></label><label class="f">Country<input name="country" value="${esc(t.country)}" placeholder="Country"></label></div>
      <label class="f">Trip name<input name="name" value="${esc(t.name)}" placeholder="e.g. Girls' trip to Tobago"><span class="hint">Leave blank and we'll name it after the place.</span></label>
      <div class="grid g2"><label class="f">First day<input type="date" name="start" required value="${esc(t.start)}"></label><label class="f">Last day<input type="date" name="end" required value="${esc(t.end)}"></label></div>
      <div class="grid g2"><label class="f">Budget<input type="number" name="budget" min="0" step="1" inputmode="decimal" value="${esc(t.budget)}" placeholder="0"></label><label class="f">Trip currency<select name="currency">${CCYS.map((c) => `<option ${t.currency === c ? "selected" : ""}>${c}</option>`).join("")}</select></label></div>
      ${m.id ? "" : `<label class="f">Who's coming?<input name="crew" placeholder="Names, separated by commas"><span class="hint">You're already on the list.</span></label>`}
      <fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:700;font-size:14px;margin-bottom:8px">Pass colour</legend><div class="swatches">${COLORS.map(([n, c]) => `<button type="button" style="background:${c}" aria-label="${n}" aria-pressed="${t.color === c}" data-act="swatch" data-id="${c}"></button>`).join("")}</div><input type="hidden" name="color" value="${esc(t.color)}"></fieldset>
      <p class="small" id="tripErr" style="color:var(--bad)" role="alert"></p>
      <div class="row"><button class="btn primary">${m.id ? "Save changes" : "Create trip"}</button><button type="button" class="btn ghost" data-act="close">Cancel</button></div></form>`); }
  if (m.type === "item") { const [tid, iid] = m.id.split("|"), t = trip(tid); const i = (t.items.find((x) => x.id === iid)) || { day: m.day === "idea" ? "" : m.day || t.start, time: "", title: "", place: "", cost: "", note: "" };
    const days = []; for (let d = pd(t.start); d <= pd(t.end); d = addDays(d, 1)) days.push(iso(d));
    return wrap(iid ? "Edit plan" : "Add a plan", `<form class="grid" data-form="item" data-id="${m.id}"><label class="f">What's the plan?<input name="title" required value="${esc(i.title)}" placeholder="e.g. Snorkelling at Buccoo Reef"></label>
      <div class="grid g2"><label class="f">Day<select name="day"><option value="">Idea for later (no day)</option>${days.map((d, n) => `<option value="${d}" ${i.day === d ? "selected" : ""}>Day ${n + 1} · ${dfmt(pd(d), { weekday: "short", day: "numeric", month: "short" })}</option>`).join("")}</select></label><label class="f">Time (optional)<input type="time" name="time" value="${esc(i.time)}"></label></div>
      <div class="grid g2"><label class="f">Where<input name="place" value="${esc(i.place)}"></label><label class="f">Rough cost (${esc(t.currency)})<input type="number" min="0" step="0.01" name="cost" value="${esc(i.cost)}"></label></div>
      <label class="f">Notes<textarea name="note">${esc(i.note)}</textarea></label><div class="row"><button class="btn primary">Save plan</button></div></form>`); }
  if (m.type === "exp") { const [tid, eid] = m.id.split("|"), t = trip(tid); const e = t.expenses.find((x) => x.id === eid) || { date: iso(status(t) === "upcoming" ? today() : today() > pd(t.end) ? pd(t.end) : today()), desc: "", cat: "Food", amount: "", ccy: t.currency, rate: 1, paidBy: t.crew.includes(me()) ? me() : t.crew[0], split: t.crew.slice() };
    return wrap(eid ? "Edit expense" : "Log an expense", `<form class="grid" data-form="exp" data-id="${m.id}"><label class="f">What was it?<input name="desc" required value="${esc(e.desc)}" placeholder="e.g. Dinner at Maracas"></label>
      <div class="grid g2"><label class="f">Amount<input type="number" name="amount" min="0" step="0.01" required inputmode="decimal" value="${esc(e.amount)}"></label><label class="f">Paid in<select name="ccy" data-ccy>${CCYS.map((c) => `<option ${e.ccy === c ? "selected" : ""}>${c}</option>`).join("")}</select></label></div>
      <label class="f">Exchange rate: 1 <span data-from>${esc(e.ccy)}</span> = ? ${esc(t.currency)}<input type="number" name="rate" min="0" step="any" value="${esc(e.rate)}" required><span class="hint">Leave at 1 if you paid in ${esc(t.currency)}. Check your card app for the rate you got.</span></label>
      <div class="grid g2"><label class="f">Category<select name="cat">${CATS.map((c) => `<option ${e.cat === c ? "selected" : ""}>${c}</option>`).join("")}</select></label><label class="f">Date<input type="date" name="date" required value="${esc(e.date)}"></label></div>
      <label class="f">Paid by<select name="paidBy">${t.crew.map((n) => `<option ${e.paidBy === n ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label>
      <fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:700;font-size:14px;margin-bottom:8px">Split between</legend><div class="chips">${t.crew.map((n) => `<label class="chip" style="display:inline-flex;gap:8px;align-items:center"><input type="checkbox" name="split" value="${esc(n)}" ${(e.split || t.crew).includes(n) ? "checked" : ""}>${esc(n)}</label>`).join("")}</div></fieldset>
      <div class="row"><button class="btn primary">Save expense</button></div></form>`); }
  if (m.type === "bk") { const t = trip(m.id);
    return wrap("Add a booking", `<form class="grid" data-form="bk" data-id="${m.id}"><div class="grid g2"><label class="f">Type<select name="type">${["Flight", "Stay", "Car", "Ticket", "Tour", "Other"].map((x) => `<option>${x}</option>`).join("")}</select></label><label class="f">Name<input name="title" required placeholder="e.g. Caribbean Airlines BW 425"></label></div>
      <div class="grid g2"><label class="f">Date<input type="date" name="date" value="${esc(t.start)}"></label><label class="f">Time<input type="time" name="time"></label></div>
      <div class="grid g2"><label class="f">Confirmation code<input name="conf" autocapitalize="characters"></label><label class="f">Address<input name="addr"></label></div>
      <div class="grid g2"><label class="f">Cost (${esc(t.currency)})<input type="number" min="0" step="0.01" name="cost"></label><label class="f" style="justify-content:flex-end"><span class="row" style="font-weight:600"><input type="checkbox" name="addExp" style="width:20px;height:20px"> Also log it as an expense</span></label></div>
      <div class="row"><button class="btn primary">Save booking</button></div></form>`); }
  if (m.type === "entry") return wrap("New journal entry", `<form class="grid" data-form="entry" data-id="${m.id}"><label class="f">Date<input type="date" name="date" required value="${esc(iso(today()))}"></label><label class="f">What happened?<textarea name="text" required placeholder="A sentence is enough"></textarea></label><label class="f">Photos (optional)<input type="file" name="photos" accept="image/*" multiple></label><div class="row"><button class="btn primary">Save entry</button></div></form>`);
  if (m.type === "confirm") return wrap(esc(m.title), `<p>${esc(m.text)}</p><div class="row"><button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="yes">${esc(m.yes)}</button></div>`);
  if (m.type === "text") return wrap(esc(m.title), `<p class="small muted">Select the text and copy it.</p><textarea class="inp" style="min-height:280px" readonly>${esc(m.text)}</textarea>`);
  return "";
}

/* ---------- tour ---------- */
const TOUR = [
  { s: '[data-tour="pass"]', t: "Your next trip", b: "Your boarding pass shows the countdown, dates, budget and who's coming." },
  { s: '[data-tour="new"]', t: "Plan a trip", b: "Add a place and dates. TripMate sets up a day for each date." },
  { s: '[data-tour="check"]', t: "Getting started", b: "A short checklist to try every feature." },
  { s: '[data-tour="nav"]', t: "Find your way", b: "Home, all your trips, help and your profile. On a phone, this sits at the bottom." },
  { s: ".bnav", t: "Find your way", b: "Home, all your trips, help and your profile." }
];
const vis = (sel) => [...document.querySelectorAll(sel)].find((el) => el.getClientRects().length && getComputedStyle(el).display !== "none");
function renderTour() {
  if (ui.tour < 0) { tourEl.innerHTML = ""; return; }
  let i = ui.tour; while (i < TOUR.length && !vis(TOUR[i].s)) i++;
  if (i >= TOUR.length) { endTour(); return; } ui.tour = i;
  const el = vis(TOUR[i].s); el.scrollIntoView({ block: "nearest" });
  const r = el.getBoundingClientRect(), W = innerWidth, H = innerHeight, tw = Math.min(330, W - 32);
  let top = r.bottom + 14, left = Math.min(Math.max(16, r.left), W - tw - 16); if (top + 190 > H) top = Math.max(16, r.top - 200);
  const last = !TOUR.slice(i + 1).some((x) => vis(x.s) && x.t !== TOUR[i].t);
  tourEl.innerHTML = `<div class="tour-hole" style="top:${r.top - 6}px;left:${r.left - 6}px;width:${r.width + 12}px;height:${r.height + 12}px"></div><div class="tour-tip" role="dialog" aria-modal="true" aria-labelledby="tt" style="top:${top}px;left:${left}px"><h3 id="tt">${esc(TOUR[i].t)}</h3><p class="small">${esc(TOUR[i].b)}</p><div class="row spread"><button class="btn ghost sm" data-act="tour-end">Skip</button><button class="btn primary sm" data-act="${last ? "tour-end" : "tour-next"}" id="tn">${last ? "Done" : "Next"}</button></div></div>`;
  const n = document.getElementById("tn"); if (n) n.focus();
}
function endTour() { ui.tour = -1; tourEl.innerHTML = ""; st.toured = true; save(); render(); toast("You're ready. Find the tour again under Help."); }

/* ---------- photos ---------- */
function shrink(file) {
  return new Promise((res, rej) => { const fr = new FileReader(); fr.onerror = rej; fr.onload = () => { const img = new Image(); img.onerror = rej; img.onload = () => { const k = Math.min(1, 900 / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", 0.72)); }; img.src = fr.result; }; fr.readAsDataURL(file); });
}
async function addPhotos(tid, jid, files) {
  const t = trip(tid), j = t && t.journal.find((x) => x.id === jid); if (!j) return;
  const list = [...files].filter((f) => f.type.startsWith("image/")).slice(0, 8); if (!list.length) return;
  toast("Adding " + list.length + " photo" + (list.length > 1 ? "s" : "") + "…");
  for (const f of list) { try { const d = await shrink(f); j.photos.push(d); if (!save()) { j.photos.pop(); break; } } catch (e) { toast("Couldn't read one of those photos"); } }
  render();
}

/* ---------- share text ---------- */
function summary(t) {
  const L = [`${t.name} — ${t.city}${t.country ? ", " + t.country : ""}`, `${range(t)} · ${nights(t)} nights · ${t.crew.join(", ")}`, ""];
  for (let d = pd(t.start), n = 1; d <= pd(t.end); d = addDays(d, 1), n++) { const its = t.items.filter((i) => i.day === iso(d)); L.push(`Day ${n} (${dfmt(d, { weekday: "short", day: "numeric", month: "short" })})`); its.length ? its.forEach((i) => L.push(`  ${i.time ? i.time + " " : ""}${i.title}${i.place ? " — " + i.place : ""}`)) : L.push("  Free"); }
  if (t.bookings.length) { L.push("", "Bookings"); t.bookings.forEach((b) => L.push(`  ${b.type}: ${b.title}${b.conf ? " (" + b.conf + ")" : ""}`)); }
  L.push("", `Budget: ${money(spent(t), t.currency)} spent of ${money(t.budget, t.currency)}`); settle(t).forEach((s) => L.push(`  ${s.from} pays ${s.to} ${money(s.amt, t.currency, 2)}`));
  L.push("", "Planned with TripMate"); return L.join("\n");
}

/* ---------- actions ---------- */
function toast(msg) { const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; toastsEl.appendChild(t); setTimeout(() => t.remove(), 3200); }
function copy(text, label) { const fb = () => { ui.modal = { type: "text", title: label, text }; render(); }; try { navigator.clipboard.writeText(text).then(() => toast(label + " copied"), fb); } catch (e) { fb(); } }
function ask(title, text, yes, fn) { ui.modal = { type: "confirm", title, text, yes }; ui.yes = fn; render(); }
const split2 = (id) => id.split("|");
const A = {
  close: () => { ui.modal = null; render(); },
  scrim: (id, el, ev) => { if (ev.target === el) A.close(); },
  yes: () => { const f = ui.yes; ui.modal = null; ui.yes = null; if (f) f(); render(); },
  "new-trip": () => { ui.modal = { type: "trip" }; render(); },
  "edit-trip": (id) => { ui.modal = { type: "trip", id }; render(); },
  "del-trip": (id) => ask("Delete this trip?", "Its plans, expenses, bookings and photos will be removed from this browser.", "Delete trip", () => { st.trips = st.trips.filter((t) => t.id !== id); save(); location.hash = "trips"; toast("Trip deleted"); }),
  swatch: (c, el) => { const f = el.closest("form"); f.elements.namedItem("color").value = c; f.querySelectorAll(".swatches button").forEach((b) => b.setAttribute("aria-pressed", String(b === el))); },
  filter: (id) => { ui.filter = id; render(); },
  tab: (id) => { ui.tab = id; render(); const tt = document.querySelector(".ttabs"); if (tt) tt.scrollIntoView({ block: "start" }); },
  "first-tab": (id) => { const t = st.trips.find((x) => status(x) !== "past") || st.trips[0]; if (!t) { A["new-trip"](); return; } ui.tab = id; ui.nextTab = id; go("trip-" + t.id); },
  "add-item": (id) => { const [tid, day] = split2(id); ui.modal = { type: "item", id: tid + "|", day }; render(); },
  "edit-item": (id) => { ui.modal = { type: "item", id }; render(); },
  "del-item": (id) => { const [tid, iid] = split2(id), t = trip(tid); t.items = t.items.filter((i) => i.id !== iid); save(); render(); toast("Removed"); },
  mv: (id) => { const [tid, iid, dir] = split2(id), t = trip(tid), it = t.items.find((i) => i.id === iid); const same = t.items.filter((i) => i.day === it.day); const k = same.indexOf(it), o = same[k + Number(dir)]; if (!o) return; const a = t.items.indexOf(it), b = t.items.indexOf(o); [t.items[a], t.items[b]] = [t.items[b], t.items[a]]; if (it.time && o.time) [it.time, o.time] = [o.time, it.time]; save(); render(); },
  "add-exp": (id) => { ui.modal = { type: "exp", id: id + "|" }; render(); },
  "edit-exp": (id) => { ui.modal = { type: "exp", id }; render(); },
  "del-exp": (id) => { const [tid, eid] = split2(id), t = trip(tid); t.expenses = t.expenses.filter((e) => e.id !== eid); save(); render(); toast("Expense removed"); },
  "add-bk": (id) => { ui.modal = { type: "bk", id }; render(); },
  "del-bk": (id) => { const [tid, bid] = split2(id), t = trip(tid); t.bookings = t.bookings.filter((b) => b.id !== bid); save(); render(); },
  copy: (id) => copy(id, "Confirmation code"),
  tpl: (id) => { const [tid, k] = split2(id), t = trip(tid); const have = new Set(t.packing.map((p) => p.text.toLowerCase())); let n = 0; TEMPLATES[k].forEach((x) => { if (!have.has(x.toLowerCase())) { t.packing.push({ id: uid(), text: x, done: false }); n++; } }); save(); render(); toast(n ? `Added ${n} item${n > 1 ? "s" : ""}` : "Already on your list"); },
  "del-pack": (id, el, ev) => { ev.preventDefault(); const [tid, pid] = split2(id), t = trip(tid); t.packing = t.packing.filter((p) => p.id !== pid); save(); render(); },
  unpack: (id) => { trip(id).packing.forEach((p) => (p.done = false)); save(); render(); },
  "add-entry": (id) => { ui.modal = { type: "entry", id }; render(); },
  "del-entry": (id) => ask("Delete this entry?", "Its photos will be removed too.", "Delete", () => { const [tid, jid] = split2(id), t = trip(tid); t.journal = t.journal.filter((j) => j.id !== jid); save(); }),
  "del-photo": (id) => { const [tid, jid, i] = split2(id), j = trip(tid).journal.find((x) => x.id === jid); j.photos.splice(Number(i), 1); save(); render(); },
  "del-crew": (id) => { const [tid, n] = split2(id), t = trip(tid); if (t.expenses.some((e) => e.paidBy === n || (e.split || []).includes(n))) { toast(n + " is part of an expense — edit those first"); return; } t.crew = t.crew.filter((x) => x !== n); save(); render(); },
  share: (id) => copy(summary(trip(id)), "Trip summary"),
  "invite-msg": (id) => { const t = trip(id); copy(`Hey! I'm planning ${t.name} (${range(t)}). Here's the plan so far — let me know what you think!\n\n${summary(t)}`, "Invite message"); },
  "hide-check": () => { st.hideChecklist = true; save(); render(); },
  tour: () => { ui.modal = null; st.hideChecklist = false; location.hash = "home"; render(); ui.tour = 0; setTimeout(renderTour, 80); },
  "tour-next": () => { ui.tour++; renderTour(); },
  "tour-end": () => endTour(),
  welcome: () => { ui.slide = 0; ui.setup = false; ui.replay = true; st.onboarded = false; render(); },
  slide: (id) => { ui.slide = Math.max(0, Math.min(SLIDES.length - 1, Number(id))); const s = document.getElementById("slides"); if (s) s.children[ui.slide].scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", inline: "start", block: "nearest" }); syncDots(); },
  "to-setup": () => { if (ui.replay) { st.onboarded = true; ui.replay = false; save(); render(); return; } ui.setup = true; render(); },
  style: (id, el) => { const s = st.user.style; const k = s.indexOf(id); k >= 0 ? s.splice(k, 1) : s.push(id); el.setAttribute("aria-pressed", String(k < 0)); },
  backup: () => copy(JSON.stringify(st), "Backup"),
  sample: () => ask("Load sample trips?", "This replaces the trips in this browser with four examples.", "Load samples", () => { const u = st.user; st = seed(); if (u.name) st.user = u; save(); location.hash = "home"; }),
  wipe: () => ask("Delete everything?", "All trips, photos and settings in this browser will be removed. This can't be undone.", "Delete everything", () => { st = blank(); ui.slide = 0; ui.setup = false; save(); })
};
function syncDots() { document.querySelectorAll(".dots button").forEach((b, i) => b.setAttribute("aria-pressed", String(i === ui.slide))); const n = document.getElementById("wnext"); if (n) { const last = ui.slide === SLIDES.length - 1; n.textContent = last ? "Get started" : "Next"; n.dataset.act = last ? "to-setup" : "slide"; n.dataset.id = String(ui.slide + 1); } const b = n && n.previousElementSibling; if (b) { b.disabled = ui.slide === 0; b.dataset.id = String(Math.max(0, ui.slide - 1)); } }

function onForm(name, f, ev) {
  const fd = new FormData(f), v = (k) => String(fd.get(k) ?? "").trim();
  if (name === "setup") { const start = ev.submitter && ev.submitter.value; Object.assign(st.user, { name: v("name"), home: v("home"), currency: v("currency") || "USD" }); if (start === "sample") { const u = st.user; st = seed(); st.user = u; } st.onboarded = true; ui.setup = false; save(); location.hash = "home"; render(); if (start === "blank") { ui.modal = { type: "trip" }; render(); } else { ui.tour = 0; setTimeout(renderTour, 80); } return; }
  if (name === "trip") {
    const id = f.dataset.id, s = v("start"), e = v("end"), err = f.querySelector("#tripErr");
    if (pd(e) < pd(s)) { err.textContent = "The last day can't be before the first day."; f.elements.namedItem("end").focus(); return; }
    if (diff(pd(s), pd(e)) > 365) { err.textContent = "Trips can be up to a year long."; return; }
    const data = { city: v("city"), country: v("country"), name: v("name") || "Trip to " + v("city"), start: s, end: e, budget: Number(v("budget")) || 0, currency: v("currency"), color: v("color") };
    data.code = code(data.city);
    if (id) { const t = trip(id); Object.assign(t, data); t.items.forEach((i) => { if (i.day && (i.day < s || i.day > e)) i.day = ""; }); toast("Trip updated"); }
    else { const crew = [me(), ...v("crew").split(",").map((x) => x.trim()).filter((x) => x && x !== me())]; const t = Object.assign({ id: uid(), crew: [...new Set(crew)], notes: "", items: [], expenses: [], bookings: [], packing: [], journal: [] }, data); st.trips.push(t); ui.tab = "plan"; ui.nextTab = "plan"; ui.modal = null; save(); go("trip-" + t.id); toast("Trip created — start adding plans"); return; }
    ui.modal = null; save(); render(); return;
  }
  if (name === "item") { const [tid, iid] = split2(f.dataset.id), t = trip(tid); const data = { day: v("day"), time: v("time"), title: v("title"), place: v("place"), cost: Number(v("cost")) || 0, note: v("note") };
    if (iid) Object.assign(t.items.find((x) => x.id === iid), data); else t.items.push(Object.assign({ id: uid() }, data));
    t.items.sort((a, b) => (a.day || "9999").localeCompare(b.day || "9999") || (a.time || "99").localeCompare(b.time || "99"));
    ui.modal = null; save(); render(); toast(iid ? "Plan updated" : "Added to your itinerary"); return; }
  if (name === "exp") { const [tid, eid] = split2(f.dataset.id), t = trip(tid); const sp = fd.getAll("split").map(String); if (!sp.length) { toast("Pick at least one person to split with"); return; }
    const data = { desc: v("desc"), amount: Number(v("amount")) || 0, ccy: v("ccy"), rate: Number(v("rate")) || 1, cat: v("cat"), date: v("date"), paidBy: v("paidBy"), split: sp };
    if (eid) Object.assign(t.expenses.find((x) => x.id === eid), data); else t.expenses.push(Object.assign({ id: uid() }, data));
    ui.modal = null; save(); render(); toast("Expense saved"); return; }
  if (name === "bk") { const t = trip(f.dataset.id); const b = { id: uid(), type: v("type"), title: v("title"), date: v("date"), time: v("time"), conf: v("conf").toUpperCase(), addr: v("addr"), cost: Number(v("cost")) || 0 }; t.bookings.push(b);
    if (fd.get("addExp") && b.cost) t.expenses.push({ id: uid(), date: b.date || iso(today()), desc: b.title, cat: b.type === "Stay" ? "Stay" : b.type === "Flight" || b.type === "Car" ? "Transport" : "Activities", amount: b.cost, ccy: t.currency, rate: 1, paidBy: t.crew.includes(me()) ? me() : t.crew[0], split: t.crew.slice() });
    ui.modal = null; save(); render(); toast("Booking saved"); return; }
  if (name === "entry") { const t = trip(f.dataset.id), j = { id: uid(), date: v("date"), text: v("text"), photos: [] }; t.journal.push(j); const files = f.elements.namedItem("photos").files; ui.modal = null; save(); render(); if (files && files.length) addPhotos(t.id, j.id, files); else toast("Entry saved"); return; }
  if (name === "pack") { trip(f.dataset.id).packing.push({ id: uid(), text: v("text"), done: false }); save(); render(); const i = document.getElementById("pk"); if (i) i.focus(); return; }
  if (name === "crew") { const t = trip(f.dataset.id), n = v("name"); if (t.crew.includes(n)) { toast(n + " is already coming"); return; } t.crew.push(n); save(); render(); toast(n + " added"); const i = document.getElementById("cn"); if (i) i.focus(); return; }
  if (name === "notes") { trip(f.dataset.id).notes = v("notes"); save(); toast("Notes saved"); return; }
  if (name === "prefs") { Object.assign(st.user, { name: v("name"), home: v("home"), currency: v("currency") }); save(); render(); toast("Profile saved"); return; }
}

/* ---------- render + events ---------- */
function render() {
  const a = document.activeElement, fid = a && a.id, sel = a && typeof a.selectionStart === "number" ? [a.selectionStart, a.selectionEnd] : null;
  if (!st.onboarded) { root.innerHTML = ""; overlay.innerHTML = (ui.setup ? setup() : welcome()) + modal(); }
  else { root.innerHTML = shell(); overlay.innerHTML = modal(); }
  if (fid) { const el = document.getElementById(fid); if (el) { el.focus(); if (sel && el.setSelectionRange) try { el.setSelectionRange(sel[0], sel[1]); } catch (e) { /* ignore */ } } }
  if (ui.modal && !(fid && document.getElementById(fid))) { const f = overlay.querySelector(".modal input:not([type=hidden]), .modal select, .modal textarea, .modal button"); if (f) f.focus(); }
  if (ui.tour >= 0) requestAnimationFrame(renderTour);
}
document.addEventListener("click", (ev) => { const el = ev.target.closest("[data-act]"); if (!el || !A[el.dataset.act]) return; if (el.tagName === "A") ev.preventDefault(); A[el.dataset.act](el.dataset.id, el, ev); });
document.addEventListener("submit", (ev) => { const f = ev.target.closest("[data-form]"); if (!f) return; ev.preventDefault(); onForm(f.dataset.form, f, ev); });
document.addEventListener("input", (ev) => { const t = ev.target, k = t.dataset && t.dataset.bind; if (k) { ui[k] = t.value; render(); } });
document.addEventListener("change", (ev) => {
  const t = ev.target;
  if (t.dataset.pack) { const [tid, pid] = split2(t.dataset.pack), p = trip(tid).packing.find((x) => x.id === pid); p.done = t.checked; save(); render(); const el = document.querySelector(`[data-pack="${tid}|${pid}"]`); if (el) el.focus(); return; }
  if (t.dataset.photo) { const [tid, jid] = split2(t.dataset.photo); addPhotos(tid, jid, t.files); return; }
  if (t.hasAttribute("data-ccy")) { const f = t.form, tr = trip(split2(f.dataset.id)[0]); f.querySelector("[data-from]").textContent = t.value; if (t.value === tr.currency) f.elements.namedItem("rate").value = 1; }
});
document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape") { if (ui.tour >= 0) endTour(); else if (ui.modal) A.close(); }
  if (!st.onboarded && !ui.setup && (ev.key === "ArrowRight" || ev.key === "ArrowLeft") && !ui.modal) A.slide(ui.slide + (ev.key === "ArrowRight" ? 1 : -1));
});
document.addEventListener("scroll", (ev) => { if (ev.target && ev.target.id === "slides") { const s = ev.target, i = Math.round(s.scrollLeft / Math.max(1, s.clientWidth)); if (i !== ui.slide) { ui.slide = i; syncDots(); } } }, true);
addEventListener("hashchange", () => { ui.modal = null; const r = (location.hash || "").slice(1); if (r.startsWith("trip-") && r !== ui.lastRoute) ui.tab = ui.nextTab || "overview"; ui.nextTab = null; ui.lastRoute = r; render(); scrollTo(0, 0); });
addEventListener("resize", () => { if (ui.tour >= 0) renderTour(); });

if (window.__TM_TEST__) window.__TM = { V, T, A, seed, blank, setSt: (x) => (st = x), getSt: () => st, ui, render, onForm, settle, balances, summary, welcome, setup, modal };
st = load() || blank();
render();
}
