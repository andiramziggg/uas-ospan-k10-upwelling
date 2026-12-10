/* core.js: alat bersama untuk semua tab.
   Data: semua dibaca dari ../data/derived/*.json (tidak ada angka diketik tangan). */
const BASE = "../data/derived/";
const D = {};
async function load(name) {
  if (name in D) return D[name];
  try { const r = await fetch(BASE + name, {cache: "no-cache"}); D[name] = r.ok ? await r.json() : null; }
  catch (e) { D[name] = null; }
  return D[name];
}

/* ---------- format ---------- */
const BLN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
function pick(o, path) { return path.split(".").reduce((a, k) => (a == null ? undefined : a[k]), o); }
function fmt(v, d = 1) {
  if (v == null || (typeof v === "number" && !isFinite(v))) return "–";
  if (typeof v !== "number") return String(v);
  return v.toLocaleString("id-ID", {minimumFractionDigits: d, maximumFractionDigits: d});
}
function doyDate(doy) { return new Date(Date.UTC(2023, 0, 1) + (Math.round(doy) - 1) * 864e5); }
function doyStr(doy) { if (doy == null || !isFinite(doy)) return "–"; const t = doyDate(doy); return t.getUTCDate() + " " + BLN[t.getUTCMonth()]; }
function doyIso(doy) { return doyDate(doy).toISOString().slice(0, 10); }
function median(a) { const v = a.filter(x => x != null && isFinite(x)).sort((x, y) => x - y); if (!v.length) return null; const m = v.length / 2; return v.length % 2 ? v[Math.floor(m)] : (v[m - 1] + v[m]) / 2; }
function linreg(x, y) {
  const p = x.map((v, i) => [v, y[i]]).filter(([a, b]) => a != null && b != null && isFinite(a) && isFinite(b));
  const n = p.length, mx = p.reduce((s, q) => s + q[0], 0) / n, my = p.reduce((s, q) => s + q[1], 0) / n;
  let sxx = 0, sxy = 0, syy = 0; p.forEach(([a, b]) => { sxx += (a - mx) ** 2; sxy += (a - mx) * (b - my); syy += (b - my) ** 2; });
  const b = sxy / sxx, a = my - b * mx, r = sxy / Math.sqrt(sxx * syy);
  const res = Math.sqrt(p.reduce((s, [u, v]) => s + (v - (a + b * u)) ** 2, 0) / Math.max(1, n - 2));
  return {a, b, r, n, se: res, mx, my};
}

/* template teks: {c.path:d}, {doy:c.path}, {abs:c.path:d}, {pct:c.path}, {pv:c.path} = nilai p */
function tpl(s, ctx) {
  return s.replace(/\{([^{}]+)\}/g, (m, body) => {
    const parts = body.split(":");
    let fn = null, digits = 1;
    if (["doy", "abs", "pct", "pv"].includes(parts[0])) fn = parts.shift();
    if (parts.length > 1 && /^\d$/.test(parts[parts.length - 1])) digits = +parts.pop();
    const path = parts.join(":"), root = path.split(".")[0];
    if (!(root in ctx)) return m;
    let v = pick(ctx, path);
    if (fn === "doy") return doyStr(v);
    if (fn === "abs" && typeof v === "number") v = Math.abs(v);
    if (fn === "pct" && typeof v === "number") return fmt(100 * v, 0) + "%";
    if (fn === "pv") return typeof v !== "number" ? "p = –" : v < 0.001 ? "p < 0,001" : "p = " + fmt(v, v < 0.01 ? 3 : 2);
    if (Array.isArray(v)) return v.join(", ");
    return typeof v === "number" ? fmt(v, digits) : (v == null ? "–" : String(v));
  });
}

/* ---------- istilah: [[teks]] menjadi tombol penjelasan ---------- */
function termKey(t) { return t.toLowerCase().replace(/^gelombang kelvin.*/, "gelombang kelvin").replace(/^klorofil.*/, "klorofil").replace(/ö/g, "o").trim(); }
function terms(html) { return html.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (m, a, b) => `<button type="button" class="term" data-term="${termKey(a)}" aria-expanded="false">${b || a}</button>`); }
function T(s, ctx) { return terms(tpl(s, ctx || {})); }
let POP_SRC = null;
function openPop(btn) {
  const g = (NARR.gloss || []).find(x => x[0] === btn.dataset.term), pop = document.getElementById("pop"); if (!g) return;
  if (POP_SRC === btn && !pop.hidden) return closePop();
  pop.querySelector(".pop-t").textContent = g[1];
  pop.querySelector(".pop-d").innerHTML = tpl(g[2], {c: D["calc.json"] || {}});
  pop.hidden = false; POP_SRC = btn; btn.setAttribute("aria-expanded", "true");
  const r = btn.getBoundingClientRect(), w = Math.min(320, innerWidth - 24);
  pop.style.width = w + "px";
  pop.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + "px";
  const below = r.bottom + 12 + pop.offsetHeight < innerHeight;
  pop.style.top = (below ? r.bottom + 8 : r.top - pop.offsetHeight - 8) + "px";
}
function closePop() { const p = document.getElementById("pop"); if (p) p.hidden = true; if (POP_SRC) POP_SRC.setAttribute("aria-expanded", "false"); POP_SRC = null; }
document.addEventListener("click", e => { const b = e.target.closest(".term"); if (b) { e.preventDefault(); openPop(b); } else if (!e.target.closest("#pop")) closePop(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closePop(); });
addEventListener("scroll", closePop, {passive: true});

/* ---------- tooltip untuk grafik SVG buatan sendiri ---------- */
const TIP = (() => { const d = document.createElement("div"); d.className = "tip"; d.hidden = true; document.body.appendChild(d); return d; })();
function tipShow(html, ev) { TIP.innerHTML = html; TIP.hidden = false; tipMove(ev); }
function tipMove(ev) { const w = TIP.offsetWidth, h = TIP.offsetHeight; let x = ev.clientX + 14, y = ev.clientY + 14; if (x + w > innerWidth - 8) x = ev.clientX - w - 14; if (y + h > innerHeight - 8) y = ev.clientY - h - 14; TIP.style.left = x + "px"; TIP.style.top = y + "px"; }
function tipHide() { TIP.hidden = true; }

/* ---------- warna ---------- */
const CMAPS = {
  sst: ["#2c3e8f", "#2f7fbf", "#4fb3c8", "#a8d8b9", "#f3e79b", "#f6a35c", "#d9534f", "#8e1f3a"],
  div: ["#1d5e86", "#3f97c4", "#9fd3e6", "#eef4f2", "#f2b7a6", "#df6f5a", "#9c2b2b"],
  chl: ["#22304f", "#25507a", "#2b7f93", "#3aa37f", "#86c05d", "#dbe25a"],
  ramp: ["#0D3D5E", "#1D5E86", "#3B8FB8", "#6CC0DC", "#B4E3F0"],
  onset: ["#7a1f3d", "#b23a48", "#e07a5f", "#f2cc8f", "#81b29a", "#3d8a9a", "#1f4e79", "#18324a"]
};
function hex2rgb(h) { return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); }
function cmap(name, t) { const s = CMAPS[name]; t = Math.max(0, Math.min(1, t)); const x = t * (s.length - 1), i = Math.min(Math.floor(x), s.length - 2), f = x - i; const a = hex2rgb(s[i]), b = hex2rgb(s[i + 1]); return a.map((v, k) => Math.round(v + (b[k] - v) * f)); }
function rgb(a) { return `rgb(${a[0]},${a[1]},${a[2]})`; }

/* ---------- partikel laut (marine snow) di bagian gelap ---------- */
function snow(canvas) {
  if (!canvas || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = canvas.getContext("2d"); let W, H, P = [], raf = null;
  const size = () => { const r = canvas.getBoundingClientRect(), k = devicePixelRatio || 1; W = r.width; H = r.height; canvas.width = W * k; canvas.height = H * k; ctx.setTransform(k, 0, 0, k, 0, 0);
    const n = Math.round(W * H / 9000); P = Array.from({length: n}, () => ({x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.6 + .3, v: Math.random() * .18 + .04, a: Math.random() * .45 + .1, p: Math.random() * 6.28})); };
  const step = t => { ctx.clearRect(0, 0, W, H);
    for (const q of P) { q.y -= q.v; q.x += Math.sin(t / 3000 + q.p) * .08; if (q.y < -4) { q.y = H + 4; q.x = Math.random() * W; }
      ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.283); ctx.fillStyle = `rgba(170,225,240,${q.a})`; ctx.fill(); }
    raf = requestAnimationFrame(step); };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !raf) { size(); raf = requestAnimationFrame(step); } else if (!e.isIntersecting && raf) { cancelAnimationFrame(raf); raf = null; } }));
  io.observe(canvas); addEventListener("resize", () => { if (raf) size(); });
}

/* ---------- tab ---------- */
const INIT = {}, DONE = {};
function showTab(p, push = true) {
  const el = document.getElementById(p);
  if (!el || !el.classList.contains("tab")) p = p === "h8" ? "skenario" : "ringkasan";
  if (push && location.hash !== "#" + p) history.pushState(null, "", "#" + p);
  closePop(); tipHide(); scrollTo(0, 0);
  document.querySelectorAll(".tabs button").forEach(b => { const on = b.dataset.p === p; b.classList.toggle("on", on); if (on) { b.setAttribute("aria-current", "page"); b.scrollIntoView({block: "nearest", inline: "nearest"}); } else b.removeAttribute("aria-current"); });
  document.querySelectorAll(".tab").forEach(s => s.classList.toggle("on", s.id === p));
  const sec = document.getElementById(p);
  if (!DONE[p]) { DONE[p] = true; snow(sec.querySelector(".snow")); Promise.resolve(INIT[p] && INIT[p]()).then(() => { fillHowto(sec); countUp(sec); }); }
  else dispatchEvent(new Event("resize"));
}
document.addEventListener("click", e => { const a = e.target.closest("[data-go]"); if (a) { e.preventDefault(); showTab(a.dataset.go); } });
document.querySelectorAll(".tabs button").forEach(b => b.addEventListener("click", () => showTab(b.dataset.p)));
addEventListener("popstate", () => showTab(location.hash.slice(1) || "ringkasan", false));

/* ---------- Plotly: tema gelap (di bagian gelap) dan terang (di bagian terang) ---------- */
Plotly.register({moduleType: "locale", name: "id", dictionary: {}, format: {days: ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"], shortDays: ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"], months: BULAN, shortMonths: BLN, date: "%d/%m/%Y", decimal: ",", thousands: "."}});
const PL = {displaylogo: false, responsive: true, locale: "id", modeBarButtonsToRemove: ["lasso2d", "select2d", "autoScale2d"]};
const COL = {warm: "#E5735C", cold: "#3B8FB8", deep: "#1D5E86", cyan: "#5CC8E6", ink: "#0B2233", mut: "#4F6877", chl: "#5FAE6E", grey: "#9FB6C2"};
function lay(o, dark) {
  const fg = dark ? "#D9E9F0" : "#0B2233", mu = dark ? "#8DAFC0" : "#4F6877", grid = dark ? "rgba(158,221,240,.10)" : "rgba(11,34,51,.08)", ln = dark ? "rgba(158,221,240,.25)" : "#9FB6C2";
  const AX = {gridcolor: grid, linecolor: ln, zeroline: false, ticks: "outside", ticklen: 4, tickcolor: ln, tickfont: {color: mu}, title: {font: {size: 13, color: mu}}};
  const out = Object.assign({font: {family: "Hanken Grotesk, system-ui, sans-serif", size: 13, color: fg}, margin: {l: 60, r: 20, t: 20, b: 45},
    paper_bgcolor: "rgba(0,0,0,0)", plot_bgcolor: "rgba(0,0,0,0)", hoverlabel: {font: {family: "Hanken Grotesk, sans-serif", size: 13}, bgcolor: "#0C2B43", bordercolor: "#5CC8E6", font_color: "#fff"},
    legend: {font: {size: 12.5, color: fg}}}, o);
  for (const k of Object.keys(out)) if (/^[xy]axis\d*$/.test(k)) { const a = out[k]; out[k] = Object.assign({}, AX, a); if (typeof a.title === "string") out[k].title = {text: a.title, font: AX.title.font}; }
  if (!out.xaxis) out.xaxis = Object.assign({}, AX); if (!out.yaxis) out.yaxis = Object.assign({}, AX);
  out.hoverlabel.font = {family: "Hanken Grotesk, sans-serif", size: 13, color: "#fff"};
  return out;
}
function plotlyScale(name) { const s = CMAPS[name]; return s.map((c, i) => [i / (s.length - 1), c]); }
let ONSET_RANGE = [130, 250];
function onsetColor(doy) { if (doy == null || !isFinite(doy)) return "#9aa7ae"; return rgb(cmap("onset", (doy - ONSET_RANGE[0]) / (ONSET_RANGE[1] - ONSET_RANGE[0]))); }
function nearest(a, x) { let b = 0, e = 1e9; a.forEach((v, i) => { const d = Math.abs(v - x); if (d < e) { e = d; b = i; } }); return b; }

/* ---------- judul, kalimat inti, dan "cara membaca" ---------- */
function fillHeads() {
  document.querySelectorAll("[data-t]").forEach(e => { e.textContent = NARR.tabs[e.dataset.t]?.t || ""; });
  document.querySelectorAll("[data-g]").forEach(e => { const g = NARR.tabs[e.dataset.g]?.g; e.innerHTML = g ? T(g, {c: D["calc.json"] || {}}) : ""; e.hidden = !g; });
}
function fillHowto(root) { (root || document).querySelectorAll("details.howto").forEach(d => { const div = d.querySelector("div"); if (div && !div.innerHTML && NARR.howto[d.dataset.howto]) div.innerHTML = terms(NARR.howto[d.dataset.howto]); }); }

/* ---------- efek kecil ---------- */
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
// sorot kursor di bagian gelap dan kartu instrumen
document.addEventListener("pointermove", e => {
  const t = e.target.closest(".deck, .instrument, .glass"); if (!t) return;
  const r = t.getBoundingClientRect(); t.style.setProperty("--mx", (e.clientX - r.left) + "px"); t.style.setProperty("--my", (e.clientY - r.top) + "px");
}, {passive: true});
// riak saat tombol ditekan
document.addEventListener("pointerdown", e => {
  if (REDUCED) return;
  const b = e.target.closest(".play, .seg button, .tabs button, .chipset button, .chips button, .dr-go"); if (!b) return;
  const r = b.getBoundingClientRect(), s = document.createElement("span"); s.className = "ripple";
  const d = Math.max(r.width, r.height); s.style.width = s.style.height = d + "px"; s.style.left = (e.clientX - r.left - d / 2) + "px"; s.style.top = (e.clientY - r.top - d / 2) + "px";
  b.appendChild(s); setTimeout(() => s.remove(), 600);
});
// angka menghitung naik saat pertama terlihat: <span data-count="115" data-d="0">
function countUp(root) {
  (root || document).querySelectorAll("[data-count]:not([data-done])").forEach(el => {
    el.dataset.done = 1; const to = +el.dataset.count, d = +(el.dataset.d || 0);
    if (REDUCED || !isFinite(to)) { el.textContent = fmt(to, d); return; }
    const io = new IntersectionObserver((es, o) => es.forEach(en => { if (!en.isIntersecting) return; o.disconnect();
      const t0 = performance.now(), dur = 900; const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(to * e, d); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }));
    io.observe(el);
  });
}
function num(v, d = 0) { return `<span data-count="${v}" data-d="${d}">${fmt(v, d)}</span>`; }
