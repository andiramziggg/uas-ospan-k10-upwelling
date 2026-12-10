/* Dashboard Kelompok 10. Satu fungsi per tab: initSummary, initMap, initSeries, initPred, initClaim, initCalc, initH8, initMethods.
   Semua data dibaca dari ../data/derived/*.json */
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
function doyDate(doy) { const t = new Date(Date.UTC(2023, 0, 1) + (Math.round(doy) - 1) * 864e5); return t; }
function doyStr(doy) { if (doy == null || !isFinite(doy)) return "–"; const t = doyDate(doy); return t.getUTCDate() + " " + BLN[t.getUTCMonth()]; }
function doyIso(doy) { return doyDate(doy).toISOString().slice(0, 10); }
function tpl(s, ctx) {
  return s.replace(/\{([^{}]+)\}/g, (m, body) => {
    const parts = body.split(":");
    let fn = null, digits = 1;
    if (["doy", "abs", "pct", "pv"].includes(parts[0])) fn = parts.shift();
    if (parts.length > 1 && /^\d$/.test(parts[parts.length - 1])) digits = +parts.pop();
    const path = parts.join(":");
    const root = path.split(".")[0];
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
/* ---------- istilah: [[teks]] atau [[kunci|teks]] menjadi tombol yang membuka penjelasan ---------- */
function termKey(t) { return t.toLowerCase().replace(/^gelombang kelvin.*/, "gelombang kelvin").replace(/^klorofil.*/, "klorofil").replace(/ö/g, "o").trim(); }
function terms(html) {
  return html.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (m, a, b) => `<button type="button" class="term" data-term="${termKey(b ? a : a)}">${b || a}</button>`);
}
function T(s, ctx) { return terms(tpl(s, ctx || {})); }
function glossFind(k) { return (window.NARR.gloss || []).find(g => g[0] === k); }
let POP_SRC = null;
function openPop(btn) {
  const g = glossFind(btn.dataset.term), pop = document.getElementById("pop"); if (!g || !pop) return;
  if (POP_SRC === btn && !pop.hidden) return closePop();
  pop.querySelector(".pop-t").textContent = g[1];
  pop.querySelector(".pop-d").innerHTML = tpl(g[2], {c: D["calc.json"] || {}});
  pop.hidden = false; POP_SRC = btn; btn.setAttribute("aria-expanded", "true");
  const r = btn.getBoundingClientRect(), w = Math.min(320, window.innerWidth - 24);
  pop.style.width = w + "px";
  const left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left + r.width / 2 - w / 2));
  const below = r.bottom + 10 + pop.offsetHeight < window.innerHeight;
  pop.style.left = left + "px";
  pop.style.top = (below ? r.bottom + 8 : r.top - pop.offsetHeight - 8) + "px";
}
function closePop() { const pop = document.getElementById("pop"); if (pop) pop.hidden = true; if (POP_SRC) POP_SRC.setAttribute("aria-expanded", "false"); POP_SRC = null; }
document.addEventListener("click", e => { const b = e.target.closest(".term"); if (b) { e.preventDefault(); openPop(b); } else if (!e.target.closest("#pop")) closePop(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closePop(); });
window.addEventListener("scroll", closePop, {passive: true});
function fillHowto(root) {
  (root || document).querySelectorAll("details.howto").forEach(d => { const k = d.dataset.howto, div = d.querySelector("div"); if (div && !div.innerHTML && NARR.howto[k]) div.innerHTML = terms(NARR.howto[k]); });
}
function gist(id, html) { const el = document.getElementById("gist-" + id); if (el) el.innerHTML = html; }

Plotly.register({moduleType: "locale", name: "id", dictionary: {}, format: {days: ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"], shortDays: ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"], months: BULAN, shortMonths: BLN, date: "%d/%m/%Y", decimal: ",", thousands: "."}});
const PL = {displaylogo: false, responsive: true, locale: "id", modeBarButtonsToRemove: ["lasso2d", "select2d"]};
const FONT = {family: "Archivo, system-ui, sans-serif", size: 13, color: "#11232D"};
const COL = {warm: "#C9503F", cold: "#2F7DB0", deep: "#1F4E79", ink: "#11232D", mut: "#56707C", chl: "#4C8A3A", abyss: "#0A2230", grey: "#9DB0B8"};
const AX = {gridcolor: "#DCE5E9", linecolor: "#9DB0B8", zeroline: false, ticks: "outside", ticklen: 4, tickcolor: "#9DB0B8", title: {font: {size: 13, color: "#56707C"}}};
function axis(a) { const o = Object.assign({}, AX, a || {}); if (a && typeof a.title === "string") o.title = {text: a.title, font: AX.title.font}; return o; }
function lay(o) {
  const out = Object.assign({font: FONT, margin: {l: 60, r: 20, t: 20, b: 45}, paper_bgcolor: "rgba(0,0,0,0)", plot_bgcolor: "rgba(0,0,0,0)",
    hoverlabel: {font: {family: FONT.family, size: 13}, bordercolor: "#0A2230"}, legend: {font: {size: 12.5}}}, o);
  for (const k of Object.keys(out)) if (/^[xy]axis\d*$/.test(k)) out[k] = axis(out[k]);
  if (!out.xaxis) out.xaxis = axis(); if (!out.yaxis) out.yaxis = axis();
  return out;
}

/* ---------- warna ---------- */
const CMAPS = {
  sst: ["#2c3e8f", "#2f7fbf", "#4fb3c8", "#a8d8b9", "#f3e79b", "#f6a35c", "#d9534f", "#8e1f3a"],
  div: ["#1f4e79", "#3d86b8", "#9cc7df", "#f4f4f2", "#f2b09a", "#cf5b4b", "#8a1c2b"],
  chl: ["#3b1f5c", "#3b4f8c", "#2c7fa0", "#2aa57f", "#7cc35a", "#d6e04b"],
  onset: ["#7a1f3d", "#b23a48", "#e07a5f", "#f2cc8f", "#81b29a", "#3d8a9a", "#1f4e79", "#18324a"]
};
function hex2rgb(h) { return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); }
function cmap(name, t) {
  const s = CMAPS[name]; t = Math.max(0, Math.min(1, t));
  const x = t * (s.length - 1), i = Math.min(Math.floor(x), s.length - 2), f = x - i;
  const a = hex2rgb(s[i]), b = hex2rgb(s[i + 1]);
  return a.map((v, k) => Math.round(v + (b[k] - v) * f));
}
function rgb(a) { return `rgb(${a[0]},${a[1]},${a[2]})`; }
function plotlyScale(name) { const s = CMAPS[name]; return s.map((c, i) => [i / (s.length - 1), c]); }
let ONSET_RANGE = [130, 250];
function onsetColor(doy) { if (doy == null || !isFinite(doy)) return "#9aa7ae"; return rgb(cmap("onset", (doy - ONSET_RANGE[0]) / (ONSET_RANGE[1] - ONSET_RANGE[0]))); }

/* ---------- tab ---------- */
const inited = {};
function showTab(p, push = true) {
  const target = document.getElementById(p);
  if (!target || !target.classList.contains("panel")) p = p === "h8" ? "skenario" : "ringkasan";
  if (push && location.hash !== "#" + p) history.pushState(null, "", "#" + p);
  window.scrollTo(0, 0);
  document.querySelectorAll("nav button").forEach(b => { b.classList.toggle("on", b.dataset.p === p); b.setAttribute("aria-current", b.dataset.p === p ? "page" : "false"); });
  document.querySelectorAll(".panel").forEach(s => s.classList.toggle("on", s.id === p));
  const fn = {ringkasan: initSummary, peta: initMap, deret: initSeries, prediksi: initPred, klaim: initClaim,
              kalkulator: initCalc, skenario: initH8, metode: initMethods}[p];
  closePop();
  if (!inited[p]) { inited[p] = true; Promise.resolve(fn()).then(() => fillHowto(document.getElementById(p))); }
  else window.dispatchEvent(new Event("resize"));
  if (p === "peta" && MAP) setTimeout(() => MAP.invalidateSize(), 50);
}
document.addEventListener("click", e => { const a = e.target.closest("[data-go]"); if (a) { e.preventDefault(); showTab(a.dataset.go); } });
document.querySelectorAll("nav button, .brand").forEach(b => b.addEventListener("click", e => { e.preventDefault(); showTab(b.dataset.p); }));
window.addEventListener("popstate", () => showTab(location.hash.slice(1) || "ringkasan", false));

/* ---------- hero: garis pantai yang bisa diputar ---------- */
let SEL_BOX = 10, HZ = null;
async function initHero() {
  const bx = (await load("boxes.json"))?.boxes, h = await load("hovmoller.json"), cst = await load("coastline.json");
  if (!bx || !h) return;
  const on = bx.map(b => b.onset_sst).filter(v => v != null);
  if (on.length) ONSET_RANGE = [Math.floor(Math.min(...on) / 10) * 10, Math.ceil(Math.max(...on) / 10) * 10];
  const NS = "http://www.w3.org/2000/svg", svg = document.getElementById("coastmap");
  const lon0 = Math.min(...bx.map(b => b.lon_min)) - 0.4, lon1 = Math.max(...bx.map(b => b.lon_max)) + 0.4;
  const latT = Math.max(...bx.map(b => b.lat_max)) + 1.6, latB = Math.min(...bx.map(b => b.lat_min)) - 1.4;
  const X = lo => lo - lon0, Y = la => latT - la, W = lon1 - lon0, H = latT - latB;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const el = (t, a, p = svg) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  // graticule tiap 5 derajat
  for (let lo = Math.ceil(lon0 / 5) * 5; lo <= lon1; lo += 5) { el("line", {class: "grat", x1: X(lo), x2: X(lo), y1: 0, y2: H}); if (X(lo) < W - 1.8) el("text", {class: "gratlab", x: X(lo) + 0.12, y: 0.55}).textContent = `${lo}° BT`; }
  for (let la = Math.ceil(latB / 5) * 5; la <= latT; la += 5) { el("line", {class: "grat", x1: 0, x2: W, y1: Y(la), y2: Y(la)}); if (la) el("text", {class: "gratlab", x: 0.12, y: Y(la) - 0.12}).textContent = `${-la}° LS`; }
  // garis pantai
  if (cst) { const g = el("g", {}); const clip = lo => lo >= lon0 - 1 && lo <= lon1 + 1;
    cst.lines.forEach(L => { const pts = L.filter(p => clip(p[1]) && p[0] <= latT + 0.5 && p[0] >= latB - 0.5); if (pts.length > 1) el("polyline", {class: "coast", points: pts.map(p => `${X(p[1]).toFixed(3)},${Y(p[0]).toFixed(3)}`).join(" ")}, g); }); }
  // kotak
  const rects = bx.map((b, k) => {
    const r = el("rect", {class: "box", x: X(b.lon_min) + 0.04, y: Y(b.lat_max), width: b.lon_max - b.lon_min - 0.08, height: b.lat_max - b.lat_min, rx: 0.06, tabindex: 0, role: "button"});
    const t = document.createElementNS(NS, "title"); r.appendChild(t);
    const go = () => { SEL_BOX = k; showTab("deret"); setBox(k); };
    r.addEventListener("click", go); r.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    return {r, t, b};
  });
  // nama wilayah di bawah
  const groups = []; bx.forEach(b => { const g = groups[groups.length - 1]; if (!g || g.r !== b.region) groups.push({r: b.region, a: b.lon_min, z: b.lon_max, lat: b.lat_min}); else { g.z = b.lon_max; g.lat = Math.min(g.lat, b.lat_min); } });
  const ybase = H - 0.45;
  groups.forEach(g => { el("line", {class: "regline", x1: X(g.a) + 0.1, x2: X(g.z) - 0.1, y1: ybase - 0.55, y2: ybase - 0.55}); el("text", {class: "reg", x: (X(g.a) + X(g.z)) / 2, y: ybase}).textContent = g.r; });
  // ramp legenda + tanda tanggal awal di atas slider
  document.getElementById("hz-ramp").style.background = `linear-gradient(90deg, ${CMAPS.div.join(",")})`;
  document.getElementById("hz-tot").textContent = bx.length;
  const ticks = document.getElementById("hz-ticks");
  bx.forEach(b => { if (b.onset_sst == null) return; const i = document.createElement("i"); i.style.left = `${100 * (b.onset_sst - 1) / 364}%`; i.title = `${b.region} ${fmt(b.lon_c, 1)}° BT: ${doyStr(b.onset_sst)}`; ticks.appendChild(i); });
  const slider = document.getElementById("hz-day");
  const sorted = [...on].sort((a, b) => a - b); slider.value = Math.round(sorted[Math.floor(sorted.length / 2)] || 180);
  HZ = {rects, h, slider};
  const draw = () => {
    const d = +slider.value, i = d - 1; let n = 0;
    rects.forEach(({r, t, b}, k) => {
      const v = h.sst_dep[k][i], act = b.onset_sst != null && b.end_sst != null && d >= b.onset_sst && d <= b.end_sst;
      if (act) n++;
      r.setAttribute("fill", v == null ? "#3A5866" : rgb(cmap("div", (v + 3) / 6)));
      r.classList.toggle("on", act);
      t.textContent = `${b.region}, ${fmt(b.lon_min, 0)}–${fmt(b.lon_max, 0)}° BT\n${doyStr(d)}: simpangan SST ${v == null ? "–" : fmt(v, 1) + " °C"}\nAwal ${doyStr(b.onset_sst)}, akhir ${doyStr(b.end_sst)}`;
    });
    document.getElementById("hz-date").textContent = doyStr(d);
    document.getElementById("hz-n").textContent = n;
    const first = bx.reduce((a, b) => (b.onset_sst != null && (a == null || b.onset_sst < a.onset_sst) ? b : a), null);
    const last = bx.reduce((a, b) => (b.onset_sst != null && (a == null || b.onset_sst > a.onset_sst) ? b : a), null);
    let note = "";
    if (n === 0 && d < first.onset_sst) note = `Kotak pertama mendingin ${doyStr(first.onset_sst)} di ${first.region}.`;
    else if (n === 0) note = "Musim upwelling sudah berakhir di semua kotak.";
    else if (n < bx.length && d < last.onset_sst) note = `Kotak terakhir baru mendingin ${doyStr(last.onset_sst)} di ${last.region}.`;
    else if (n === bx.length) note = "Seluruh pantai selatan sedang upwelling.";
    else note = "Musim mulai berakhir, dari timur ke barat.";
    document.getElementById("hz-note").textContent = note;
  };
  slider.addEventListener("input", draw);
  let timer = null; const btn = document.getElementById("hz-play");
  const stop = () => { clearInterval(timer); timer = null; btn.querySelector(".ico").textContent = "▶"; btn.querySelector(".lbl").textContent = "Putar setahun"; btn.setAttribute("aria-label", "Putar setahun"); };
  btn.addEventListener("click", () => {
    if (timer) return stop();
    if (+slider.value >= 364) slider.value = 1;
    btn.querySelector(".ico").textContent = "❚❚"; btn.querySelector(".lbl").textContent = "Jeda"; btn.setAttribute("aria-label", "Jeda");
    timer = setInterval(() => { const v = +slider.value + 2; if (v > 365) { slider.value = 365; draw(); return stop(); } slider.value = v; draw(); }, 45);
  });
  draw();
}

/* ---------- 1. Ringkasan ---------- */
async function initSummary() {
  const c = await load("calc.json"); if (!c) { document.getElementById("sum-text").innerHTML = "<p>File data/derived/calc.json tidak terbaca. Buka dashboard lewat buka_dashboard.bat atau link GitHub Pages.</p>"; return; }
  const ctx = {c};
  document.getElementById("sum-text").innerHTML = T(NARR.summary, ctx);
  const unitSplit = v => { const m = v.match(/^([−\-+]?[\d.,]+)\s*(.*)$/); return m ? `${m[1]}<small>${m[2]}</small>` : v; };
  document.getElementById("sum-kpi").innerHTML = NARR.kpi.map(k => `<div class="kpi"><div class="v">${unitSplit(tpl(k.v, ctx))}</div><div class="l">${T(k.l, ctx)}</div></div>`).join("");
  const rows = Object.entries(c.regions).map(([n, r]) => `<tr><td><span class="swatch" style="background:${onsetColor(r.onset_doy)}"></span>${n}</td><td class="n">${doyStr(r.onset_doy)}</td><td class="n">${doyStr(r.end_doy)}</td><td class="n">${fmt(r.duration_days, 0)} hari</td><td class="n">${fmt(r.peak_dep_C, 1)} °C</td></tr>`).join("");
  document.getElementById("regtab").innerHTML = `<tr><th>Wilayah</th><th>Mulai</th><th>Berakhir</th><th>Lama</th><th>Terdingin*</th></tr>${rows}<tr><td colspan="5" class="small note">*Simpangan SST terdingin dari rata-rata tahunan. Tanggal = median kotak dalam wilayah, rata-rata 2015–2024. Warna kotak kecil sama dengan warna kotak di peta interaktif.</td></tr>`;
  document.getElementById("mech-steps").innerHTML = NARR.mech.map(m => `<li>${T(m, ctx)}</li>`).join("");
  document.getElementById("guide").innerHTML = NARR.guide.map(([id, name, d]) => {
    const n = document.querySelector(`nav button[data-p="${id}"] .n`)?.textContent || "";
    return `<li><a href="#${id}" data-go="${id}"><span class="gn">${n}</span><span class="gt"><b>${name}</b><span>${d}</span></span></a></li>`;
  }).join("");
}

/* ---------- 2. Peta ---------- */
let MAP, GRID_LAYER, WIND_LAYER, BOX_LAYER, LEGEND, PLAYING = null;
const LAYERS = {
  sst: {file: "map_sst.json", cmap: "sst", range: [24, 31], label: "SST", unit: "°C", d: 1},
  sst_anom: {file: "map_sst_anom.json", cmap: "div", range: [-2.5, 2.5], label: "Anomali SST", unit: "°C", d: 2},
  chl: {file: "map_chl.json", cmap: "chl", range: [-1.3, 0.7], label: "Klorofil-a (log₁₀)", unit: "mg/m³", d: 2, log: true},
  sla: {file: "map_sla.json", cmap: "div", range: [-20, 20], label: "SLA", unit: "cm", d: 1}
};
async function initMap() {
  MAP = L.map("map", {zoomSnap: 0.25});
  MAP.fitBounds([[-12.6, 99.5], [0.6, 125.5]]);
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}",
    {attribution: "Basemap © Esri, Garmin, GEBCO, NOAA NGDC, dan kontributor lain", maxZoom: 10}).addTo(MAP);
  MAP.createPane("grid"); MAP.getPane("grid").style.zIndex = 350;
  const ls = document.getElementById("m-layer"), ps = document.getElementById("m-period");
  for (const [k, v] of Object.entries(LAYERS)) { const d = await load(v.file); if (d) ls.add(new Option(v.label, k)); }
  ps.add(new Option("Klimatologi 2015–2024", "clim"));
  const c = await load("calc.json");
  (c?.years || []).forEach(y => ps.add(new Option(String(y), String(y))));
  LEGEND = L.control({position: "bottomleft"}); LEGEND.onAdd = () => { const d = L.DomUtil.create("div", "maplegend"); d.id = "maplegend"; return d; }; LEGEND.addTo(MAP);
  ["m-layer", "m-period", "m-month"].forEach(id => document.getElementById(id).addEventListener("input", drawMap));
  document.getElementById("m-wind").addEventListener("change", drawMap);
  document.getElementById("m-box").addEventListener("change", drawBoxes);
  document.getElementById("m-play").addEventListener("click", () => {
    const b = document.getElementById("m-play"), s = document.getElementById("m-month");
    if (PLAYING) { clearInterval(PLAYING); PLAYING = null; b.querySelector(".ico").textContent = "▶"; return; }
    b.querySelector(".ico").textContent = "❚❚"; PLAYING = setInterval(() => { s.value = (+s.value % 12) + 1; drawMap(); }, 900);
  });
  MAP.on("mousemove", e => cursorValue(e.latlng));
  MAP.createPane("coast"); MAP.getPane("coast").style.zIndex = 420;
  const cst = await load("coastline.json");
  if (cst) L.polyline(cst.lines, {pane: "coast", color: "#0A2230", weight: 0.8, opacity: 0.75, interactive: false}).addTo(MAP);
  gist("peta", T(NARR.gist.peta, {c}));
  await drawBoxes(); drawMap();
}
function frameKey() {
  const p = document.getElementById("m-period").value, m = +document.getElementById("m-month").value;
  return p === "clim" ? `clim-${String(m).padStart(2, "0")}` : `${p}-${String(m).padStart(2, "0")}`;
}
let CUR = null;
async function drawMap() {
  const key = document.getElementById("m-layer").value; if (!key) return;
  const cfg = LAYERS[key], d = await load(cfg.file);
  const fk = frameKey(), Z = d.frames[fk];
  const m = +document.getElementById("m-month").value, p = document.getElementById("m-period").value;
  document.getElementById("m-mlabel").innerHTML = `${BULAN[m - 1]} <span class="small">${p === "clim" ? "klimatologi" : p}</span>`;
  if (GRID_LAYER) MAP.removeLayer(GRID_LAYER);
  CUR = null;
  if (Z) {
    const lat = d.lat, lon = d.lon, nla = lat.length, nlo = lon.length;
    const cv = document.createElement("canvas"); cv.width = nlo; cv.height = nla;
    const ctx = cv.getContext("2d"), img = ctx.createImageData(nlo, nla);
    const asc = lat[0] < lat[nla - 1];
    for (let r = 0; r < nla; r++) {
      const i = asc ? nla - 1 - r : r;
      for (let j = 0; j < nlo; j++) {
        const v = Z[i][j], o = 4 * (r * nlo + j);
        if (v == null) { img.data[o + 3] = 0; continue; }
        const col = cmap(cfg.cmap, (v - cfg.range[0]) / (cfg.range[1] - cfg.range[0]));
        img.data[o] = col[0]; img.data[o + 1] = col[1]; img.data[o + 2] = col[2]; img.data[o + 3] = 215;
      }
    }
    ctx.putImageData(img, 0, 0);
    const dla = Math.abs(lat[1] - lat[0]) / 2, dlo = Math.abs(lon[1] - lon[0]) / 2;
    const bounds = [[Math.min(...lat) - dla, Math.min(...lon) - dlo], [Math.max(...lat) + dla, Math.max(...lon) + dlo]];
    GRID_LAYER = L.imageOverlay(cv.toDataURL(), bounds, {pane: "grid", className: "grid", opacity: 1}).addTo(MAP);
    CUR = {d, Z, cfg};
  }
  const lg = document.getElementById("maplegend");
  const cb = document.createElement("canvas"); cb.width = 180; cb.height = 10;
  const cx = cb.getContext("2d"); for (let i = 0; i < 180; i++) { cx.fillStyle = rgb(cmap(cfg.cmap, i / 179)); cx.fillRect(i, 0, 1, 10); }
  const lab = v => cfg.log ? fmt(Math.pow(10, v), 2) : fmt(v, 1);
  lg.innerHTML = `<b>${cfg.label}</b> (${cfg.unit})`; lg.appendChild(cb);
  lg.insertAdjacentHTML("beforeend", `<div style="display:flex;justify-content:space-between"><span>${lab(cfg.range[0])}</span><span>${lab((cfg.range[0] + cfg.range[1]) / 2)}</span><span>${lab(cfg.range[1])}</span></div>`);
  document.getElementById("m-desc").innerHTML = NARR.layerdesc[key] || "";
  document.getElementById("m-info").textContent = key === "sst_anom"
    ? (p === "clim" ? "Anomali = klimatologi bulan ini dikurangi rata-rata tahunan. Biru = lebih dingin dari biasanya sepanjang tahun." : "Anomali = bulan ini dikurangi klimatologi bulan yang sama. Biru = lebih dingin dari biasanya untuk bulan itu.")
    : (key === "sla" ? "SLA mencakup 80–125° BT, termasuk ekuator, untuk melihat jalur gelombang Kelvin." : "");
  await drawWind();
}
async function drawWind() {
  if (WIND_LAYER) { MAP.removeLayer(WIND_LAYER); WIND_LAYER = null; }
  if (!document.getElementById("m-wind").checked) return;
  const w = await load("map_wind.json"); if (!w) return;
  const f = w.frames[frameKey()]; if (!f) return;
  const g = L.layerGroup(), sc = 8;       // derajat per N/m2
  const sst = await load("map_sst.json"), ref = sst ? sst.frames["clim-01"] : null;
  const ocean = (la, lo) => !ref || ref[nearest(sst.lat, la)][nearest(sst.lon, lo)] != null;
  w.lat.forEach((la, i) => w.lon.forEach((lo, j) => {
    let u = f[0][i][j], v = f[1][i][j]; if (u == null || v == null || !ocean(la, lo)) return;
    const mag = Math.hypot(u, v), cap = 0.15; if (mag > cap) { u *= cap / mag; v *= cap / mag; }
    const e = [la + v * sc, lo + u * sc];
    const ang = Math.atan2(v, u), h = 0.18;
    const a1 = [e[0] - h * Math.sin(ang - 0.5), e[1] - h * Math.cos(ang - 0.5)], a2 = [e[0] - h * Math.sin(ang + 0.5), e[1] - h * Math.cos(ang + 0.5)];
    L.polyline([[la, lo], e], {color: "#0A2230", weight: 1.3, interactive: false}).addTo(g);
    L.polyline([a1, e, a2], {color: "#0A2230", weight: 1.3, interactive: false}).addTo(g);
  }));
  WIND_LAYER = g.addTo(MAP);
}
async function drawBoxes() {
  if (BOX_LAYER) { MAP.removeLayer(BOX_LAYER); BOX_LAYER = null; }
  const leg = document.getElementById("m-box-leg");
  if (leg) leg.innerHTML = document.getElementById("m-box").checked ? `<span class="ramp" style="background:linear-gradient(90deg,${CMAPS.onset.join(",")})"></span><span class="ramp-lab"><span>${doyStr(ONSET_RANGE[0])}</span><span>${doyStr((ONSET_RANGE[0] + ONSET_RANGE[1]) / 2)}</span><span>${doyStr(ONSET_RANGE[1])}</span></span>` : "";
  if (!document.getElementById("m-box").checked) return;
  const bx = (await load("boxes.json")).boxes, g = L.layerGroup();
  bx.forEach((b, k) => {
    const r = L.rectangle([[b.lat_min, b.lon_min], [b.lat_max, b.lon_max]], {color: onsetColor(b.onset_sst), weight: 3, fillColor: onsetColor(b.onset_sst), fillOpacity: 0.12});
    r.bindTooltip(`${fmt(b.lon_c, 1)}° BT, ${b.region}<br>awal ${doyStr(b.onset_sst)}, akhir ${doyStr(b.end_sst)}`);
    r.on("click", () => boxInfo(k));
    r.addTo(g);
  });
  BOX_LAYER = g.addTo(MAP);
}
async function boxInfo(k) {
  const b = (await load("boxes.json")).boxes[k];
  const el = document.getElementById("m-box-info");
  el.innerHTML = `<b>Kotak ${fmt(b.lon_min, 0)}–${fmt(b.lon_max, 0)}° BT (${b.region})</b>
  Awal pendinginan: ${doyStr(b.onset_sst)}<br>Akhir musim: ${doyStr(b.end_sst)}<br>Awal angin tenggara: ${doyStr(b.onset_wind)}<br>
  Simpangan SST terdingin: ${fmt(b.peak_dep_C, 1)} °C<br>c₁ Kelvin: ${fmt(b.c1, 2)} m/s<br>
  <a href="#" id="m-go">Lihat deret waktu kotak ini</a>`;
  document.getElementById("m-go").addEventListener("click", e => { e.preventDefault(); SEL_BOX = k; showTab("deret"); setBox(k); });
}
function cursorValue(ll) {
  const el = document.getElementById("m-cursor");
  if (!CUR) { el.textContent = ""; return; }
  const {d, Z, cfg} = CUR;
  const i = nearest(d.lat, ll.lat), j = nearest(d.lon, ll.lng);
  const inside = ll.lat >= Math.min(...d.lat) - 0.2 && ll.lat <= Math.max(...d.lat) + 0.2 && ll.lng >= Math.min(...d.lon) - 0.2 && ll.lng <= Math.max(...d.lon) + 0.2;
  const v = inside ? Z[i][j] : null;
  el.textContent = `${fmt(ll.lat, 2)}°, ${fmt(ll.lng, 2)}° BT: ` + (v == null ? "tidak ada data" : (cfg.log ? fmt(Math.pow(10, v), 2) + " " + cfg.unit : fmt(v, cfg.d) + " " + cfg.unit));
}
function nearest(a, x) { let b = 0, e = 1e9; a.forEach((v, i) => { const d = Math.abs(v - x); if (d < e) { e = d; b = i; } }); return b; }

/* ---------- 3. Deret waktu ---------- */
const HVARS = {
  sst_dep: {label: "Simpangan SST dari rata-rata tahunan (°C)", cmap: "div", range: [-3, 3]},
  chl_log_ratio: {label: "Klorofil-a, log₁₀ rasio terhadap median tahunan", cmap: "chl", range: [-0.3, 0.6]},
  sla_dep: {label: "Simpangan SLA dari rata-rata tahunan (cm)", cmap: "div", range: [-15, 15]},
  tau_along: {label: "Tegangan angin sejajar pantai (N/m², + memicu upwelling)", cmap: "div", range: [-0.12, 0.12]},
  mld: {label: "Kedalaman lapisan campuran GLORYS (m)", cmap: "chl", range: [10, 70], rev: true}
};
async function initSeries() {
  const h = await load("hovmoller.json"), c = await load("calc.json");
  const vs = document.getElementById("h-var"), ps = document.getElementById("h-period");
  for (const [k, v] of Object.entries(HVARS)) if (h[k]) vs.add(new Option(v.label, k));
  ps.add(new Option("Klimatologi 2015–2024", "clim")); c.years.forEach(y => ps.add(new Option(String(y), String(y))));
  document.getElementById("h-note").innerHTML = tpl(NARR.hovnote, {c});
  gist("deret", T(NARR.gist.deret, {c}));
  vs.addEventListener("change", drawHov); ps.addEventListener("change", drawHov);
  const bs = document.getElementById("s-box"), ys = document.getElementById("s-year");
  const bx = (await load("boxes.json")).boxes;
  bx.forEach((b, k) => bs.add(new Option(`${fmt(b.lon_min, 0)}–${fmt(b.lon_max, 0)}° BT (${b.region})`, k)));
  c.years.forEach(y => ys.add(new Option(String(y), String(y)))); ys.value = String(c.years[Math.min(4, c.years.length - 1)]);
  bs.value = SEL_BOX;
  bs.addEventListener("change", drawSeries); ys.addEventListener("change", () => { drawSeries(); drawKelvin(); });
  document.getElementById("k-note").innerHTML = tpl(NARR.knote, {c});
  drawHov(); drawSeries(); drawKelvin();
}
function setBox(k) { const bs = document.getElementById("s-box"); if (bs && bs.options.length) { bs.value = k; drawSeries(); document.getElementById("s-title").scrollIntoView({behavior: "smooth"}); } }
async function drawHov() {
  const h = await load("hovmoller.json");
  const v = document.getElementById("h-var").value, p = document.getElementById("h-period").value, cfg = HVARS[v];
  let Z = h[v], note = "";
  let on = h.onset_sst, en = h.end_sst;
  if (p !== "clim") {
    on = h.onset_year[p]; en = h.end_year[p];
    if (v === "sst_dep") Z = h.sst_dep_year[p]; else note = " (variabel ini hanya tersedia sebagai klimatologi)";
  }
  const x = h.doy.map(doyIso), y = h.lon;
  const tr = [{type: "heatmap", x, y, z: Z, colorscale: plotlyScale(cfg.cmap), reversescale: !!cfg.rev, zmin: cfg.range[0], zmax: cfg.range[1],
               colorbar: {title: {text: "", side: "right"}, thickness: 12}, hovertemplate: "%{y:.1f}° BT, %{x|%d %b}: %{z:.2f}<extra></extra>"},
              {x: on.map(d => d ? doyIso(d) : null), y, mode: "markers", name: "Awal pendinginan", marker: {color: "#000", size: 7}},
              {x: en.map(d => d ? doyIso(d) : null), y, mode: "markers", name: "Akhir musim", marker: {color: "#000", size: 7, symbol: "circle-open"}},
              {x: h.onset_wind.map(d => d ? doyIso(d) : null), y, mode: "markers", name: "Awal angin", marker: {color: "#fff", size: 8, symbol: "triangle-up", line: {color: "#000", width: 1}}}];
  Plotly.react("hov", tr, lay({title: {text: cfg.label + note, font: {size: 14}}, margin: {l: 70, r: 10, t: 40, b: 70},
    xaxis: {type: "date", tickformat: "%b", dtick: "M1"}, yaxis: {title: "Bujur (° BT)", dtick: 2}, legend: {orientation: "h", y: -0.15}}), PL);
}
async function drawSeries() {
  const s = await load("series.json"), bx = (await load("boxes.json")).boxes;
  const k = +document.getElementById("s-box").value, y = document.getElementById("s-year").value;
  const i0 = s.time.findIndex(t => t.startsWith(y)), i1 = s.time.findIndex(t => t.startsWith(String(+y + 1)));
  const sl = a => a ? a.slice(i0, i1 < 0 ? undefined : i1) : null;
  const t = sl(s.time), b = bx[k];
  document.getElementById("s-title").textContent = `Deret waktu kotak ${fmt(b.lon_min, 0)}–${fmt(b.lon_max, 0)}° BT (${b.region}), ${y}`;
  const clim = t.map(d => { const dt = new Date(d + "T00:00:00Z"); let doy = Math.floor((dt - Date.UTC(dt.getUTCFullYear(), 0, 1)) / 864e5) + 1; if (dt.getUTCFullYear() % 4 === 0 && doy > 59) doy -= 1; return s.sst_clim[k][Math.min(doy, 365) - 1]; });
  const tr = [{x: t, y: sl(s.sst[k]), name: "SST harian", line: {color: COL.warm, width: 1.6}, yaxis: "y"},
              {x: t, y: clim, name: "SST klimatologi", line: {color: COL.mut, dash: "dot"}, yaxis: "y"}];
  const axes = {yaxis: {title: "SST (°C)", domain: [0.76, 1]}};
  let dom = [[0.51, 0.72], [0.26, 0.47], [0, 0.22]], n = 2;
  if (s.chl) { tr.push({x: t, y: sl(s.chl[k]), name: "Klorofil-a", line: {color: COL.chl, width: 1.4}, yaxis: "y" + n}); axes["yaxis" + n] = {title: "Chl (mg/m³)", type: "log", tickvals: [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10], ticktext: ["0,05", "0,1", "0,2", "0,5", "1", "2", "5", "10"], domain: dom.shift()}; n++; }
  if (s.sla) { tr.push({x: t, y: sl(s.sla[k]), name: "SLA", line: {color: COL.cold, width: 1.4}, yaxis: "y" + n}); axes["yaxis" + n] = {title: "SLA (cm)", domain: dom.shift()}; n++; }
  if (s.mld) { tr.push({x: t, y: sl(s.mld[k]), name: "MLD", line: {color: COL.abyss, width: 1.4}, yaxis: "y" + n}); axes["yaxis" + n] = {title: "MLD (m)", autorange: "reversed", domain: dom.shift()}; n++; }
  const h = await load("hovmoller.json");
  const shapes = [];
  const on = h.onset_year[y]?.[k], en = h.end_year[y]?.[k];
  if (on && en) shapes.push({type: "rect", xref: "x", yref: "paper", x0: `${y}${doyIso(on).slice(4)}`, x1: `${y}${doyIso(en).slice(4)}`, y0: 0, y1: 1, fillcolor: "rgba(47,125,176,0.11)", line: {width: 0}});
  Plotly.react("series", tr, lay(Object.assign({xaxis: {type: "date", anchor: "y" + (n - 1)}, shapes, showlegend: false, margin: {l: 70, r: 15, t: 10, b: 40}}, axes)), PL);
}
async function drawKelvin() {
  const kv = await load("kelvin.json"); if (!kv) return;
  const y = document.getElementById("s-year").value;
  const i0 = kv.time.findIndex(t => t.startsWith(y)), i1 = kv.time.findIndex(t => t.startsWith(String(+y + 1)));
  if (i0 < 0) { Plotly.purge("kelvin"); document.getElementById("kelvin").innerHTML = `<p class="hint" style="padding:16px">Data SLA untuk ${y} belum tersedia.</p>`; return; }
  document.getElementById("kelvin").innerHTML = "";
  const sl = a => a.slice(i0, i1 < 0 ? undefined : i1);
  const z = kv.sla_hp_cm.map(sl);
  const lab = kv.names.map((n, i) => i < kv.n_eq ? `Ekuator ${fmt(kv.lon[i], 1)}° BT` : `Pantai ${fmt(kv.lon[i], 1)}° BT`);
  Plotly.react("kelvin", [{type: "heatmap", x: sl(kv.time), y: kv.dist_km, z, text: kv.names.map((_, i) => Array(z[0].length).fill(lab[i])),
    colorscale: plotlyScale("div"), zmin: -8, zmax: 8, colorbar: {title: {text: "cm"}, thickness: 12},
    hovertemplate: "%{text}, %{x|%d %b %Y}: %{z:.1f} cm<extra></extra>"}],
    lay({xaxis: {type: "date"}, yaxis: {title: "Jarak sepanjang jalur (km)"}, margin: {l: 70, r: 10, t: 10, b: 40},
      shapes: [{type: "line", xref: "paper", x0: 0, x1: 1, y0: kv.dist_km[kv.n_eq], y1: kv.dist_km[kv.n_eq], line: {color: COL.abyss, dash: "dot", width: 1}}],
      annotations: [{xref: "paper", x: 0.01, y: kv.dist_km[kv.n_eq], text: "↑ menyusuri pantai Sumatra–Jawa–NT    ↓ ekuator Samudra Hindia", showarrow: false, yanchor: "middle", xanchor: "left", bgcolor: "rgba(250,252,252,.9)", borderpad: 3, font: {size: 12, color: "#11232D"}}]}), PL);
}

/* ---------- 4. Prediksi vs hasil ---------- */
function predStatus(r) {
  const num = typeof r.pred === "number" && typeof r.obs === "number";
  if (!num) { const w = v => String(v).split(/[ ,(]+/).slice(0, 2).join(" "); return w(r.pred) === w(r.obs) ? "cocok" : "meleset"; }
  const pct = r.pred ? Math.abs(r.obs - r.pred) / Math.abs(r.pred) : 0;
  return pct <= 0.15 ? "cocok" : "meleset";
}
async function initPred() {
  const c = await load("calc.json"), ctx = {c};
  document.getElementById("pred-lead").innerHTML = NARR.predlead;
  const st = c.compare.map(predStatus), nOk = st.filter(v => v === "cocok").length;
  const pctOf = r => typeof r.pred === "number" && typeof r.obs === "number" && r.pred ? 100 * (r.obs - r.pred) / Math.abs(r.pred) : null;
  const top = c.compare.filter((r, i) => st[i] === "meleset" && pctOf(r) != null).sort((a, b) => Math.abs(pctOf(b)) - Math.abs(pctOf(a))).slice(0, 3)
    .map(r => `${r.label.split(" (")[0].replace(/ sepanjang pantai| teramati/g, "").replace(/^./, ch => ch.toLowerCase())} (${pctOf(r) > 0 ? "+" : ""}${fmt(pctOf(r), 0)}%)`);
  gist("prediksi", `<b>${nOk} dari ${c.compare.length}</b> tebakan cocok dengan data (selisih paling besar 15%). Yang paling meleset: ${top.slice(0, -1).join(", ")}, dan ${top.at(-1)}. Bagian yang meleset justru menunjukkan proses yang tidak ada di rumus sederhana.`);
  document.getElementById("predlist").innerHTML = c.compare.map((r, i) => {
    const num = typeof r.pred === "number" && typeof r.obs === "number";
    const d = r.unit === "N/m²" ? 3 : (r.unit === "m/s" || r.unit === "m²/s" ? 2 : (r.unit === "°C" ? 1 : 0));
    const f = v => typeof v === "number" ? fmt(v, d) : (v ?? "–");
    let viz;
    if (num) {
      const a = Math.abs(r.pred), b = Math.abs(r.obs), mx = Math.max(a, b) * 1.12 || 1, pa = 100 * a / mx, pb = 100 * b / mx;
      const diff = r.obs - r.pred, pct = r.pred ? 100 * diff / Math.abs(r.pred) : 0;
      viz = `<div class="db" aria-hidden="true"><span class="db-line" style="left:${Math.min(pa, pb)}%;width:${Math.abs(pb - pa)}%"></span><span class="db-p" style="left:${pa}%"></span><span class="db-o" style="left:${pb}%"></span></div>
        <div class="db-v"><span>Prediksi <b>${f(r.pred)} ${r.unit}</b></span><span>Data <b>${f(r.obs)} ${r.unit}</b></span><span class="db-d">${diff > 0 ? "+" : ""}${fmt(pct, 0)}%</span></div>`;
    } else viz = `<div class="db-v txt"><span>Prediksi <b>${f(r.pred)}</b></span><span>Data <b>${f(r.obs)}</b></span></div>`;
    return `<article class="pr ${st[i]}">
      <div class="pr-h"><h4>${r.label}</h4><span class="chip ${st[i]}">${st[i] === "cocok" ? "Cocok" : "Meleset"}</span></div>
      ${viz}
      <p class="pr-s">${T(NARR.predshort[r.key] || "", ctx)}</p>
      <details class="pr-more"><summary>Penjelasan lengkap</summary><p>${T(NARR.pred[r.key] || "", ctx)}</p><p class="small">Sumber: ${r.src}</p></details>
    </article>`;
  }).join("");
}

/* ---------- 5. Uji klaim ---------- */
async function initClaim() {
  const c = await load("calc.json"), bx = (await load("boxes.json")).boxes, yr = await load("years.json");
  const ctx = {c};
  gist("klaim", T(NARR.gist.klaim, ctx));
  document.getElementById("verdict").innerHTML = `<span class="tag">${c.claim.verdict}</span>${NARR.verdict[c.claim.verdict] || ""}`;
  document.getElementById("evidence").innerHTML = c.claim.evidence.map(e => {
    const t = NARR.evidence[e.text_key];
    return `<div class="ev ${e.ok ? "against" : "for"}"><h4><span class="mark">${e.ok ? "✗" : "✓"}</span>${t.t}</h4><p>${T(t.s + (t.s2 || ""), ctx)}</p><p class="small">${e.ok ? "Bertentangan dengan klaim." : "Tidak bertentangan dengan klaim."}</p></div>`;
  }).join("");
  const x = bx.map(b => b.dist_from_west_km), on = bx.map(b => b.onset_sst), wo = bx.map(b => b.onset_wind), Ltot = Math.max(...x);
  const pr = c.onset.sst_prop, tr = [
    {x, y: on.map(d => d ? doyIso(d) : null), mode: "markers", name: "Awal pendinginan (SST)", marker: {color: COL.cold, size: 9}, text: bx.map(b => `${fmt(b.lon_c, 1)}° BT`), hovertemplate: "%{text}: %{y|%d %b}<extra></extra>"},
    {x, y: wo.map(d => d ? doyIso(d) : null), mode: "markers", name: "Awal angin tenggara", marker: {color: COL.mut, size: 9, symbol: "triangle-up"}, text: bx.map(b => `${fmt(b.lon_c, 1)}° BT`), hovertemplate: "%{text}: %{y|%d %b}<extra></extra>"}];
  if (pr) { const xs = [0, Ltot]; tr.push({x: xs, y: xs.map(v => doyIso(pr.intercept + pr.slope * (Ltot - v))), mode: "lines", name: `Regresi SST (${fmt(pr.speed_km_day, 0)} km/hari ${pr.direction})`, line: {color: COL.cold, width: 2}}); }
  const w = bx.length - 1, cK = c.kelvin_theory.c1_8S_km_day;
  if (on[0] && cK) { const xs = [0, Ltot]; tr.push({x: xs, y: [doyIso(on[0]), doyIso(on[0] + Ltot / cK)], mode: "lines", name: `Rambat Kelvin ke timur (${fmt(cK, 0)} km/hari)`, line: {color: COL.warm, dash: "dash", width: 2}}); }
  Plotly.newPlot("claimchart", tr, lay({xaxis: {title: "Jarak sepanjang pantai dari ujung barat (km): kiri Sumatra, kanan NTT"}, yaxis: {title: "Tanggal", type: "date", tickformat: "%d %b"}, legend: {orientation: "h", y: -0.3}, margin: {l: 70, r: 15, t: 10, b: 90}}), PL);
  document.getElementById("claimnote").innerHTML = tpl(NARR.claimnote, ctx);
  const comp = c.interannual.composite_iod, cls = ["negatif", "netral", "positif"].filter(k => comp.duration_mean_days[k] != null);
  Plotly.newPlot("iodchart", [
    {x: cls.map(k => "IOD " + k), y: cls.map(k => comp.duration_mean_days[k]), type: "bar", name: "Lama musim (hari)", marker: {color: ["#1F4E79", "#9DB0B8", "#C9503F"].slice(0, cls.length)}, text: cls.map(k => fmt(comp.duration_mean_days[k], 0) + " hari"), textposition: "outside", cliponaxis: false}
  ], lay({yaxis: {title: "Rata-rata lama musim (hari)"}, showlegend: false, margin: {l: 70, r: 15, t: 34, b: 40}}), PL);
  document.getElementById("yeartab").innerHTML = `<tr><th>Tahun</th><th>DMI Sep–Nov</th><th>IOD</th><th>ONI Sep–Nov</th><th>ENSO</th><th>Awal rata-rata</th><th>Akhir rata-rata</th><th>Lama</th><th>Anomali SST Jun–Okt</th><th>Laju rambat</th></tr>` +
    yr.years.map(r => `<tr><td>${r.year}</td><td class="n">${fmt(r.dmi_son, 2)}</td><td>${r.iod}</td><td class="n">${fmt(r.oni_son, 2)}</td><td>${r.enso}</td><td class="n">${doyStr(r.onset_mean_doy)}</td><td class="n">${doyStr(r.end_mean_doy)}</td><td class="n">${fmt(r.duration_mean_days, 0)} hari</td><td class="n">${fmt(r.sst_anom_JJASO_C, 2)} °C</td><td class="n">${fmt(r.speed_km_day, 0)} km/hari</td></tr>`).join("");
}

/* ---------- 6. Kalkulator ---------- */
const CIN = [
  {k: "U", lab: "Angin sejajar pantai U (m/s)", min: 2, max: 12, step: 0.5},
  {k: "lat", lab: "Lintang φ (° LS)", min: 2, max: 12, step: 0.5},
  {k: "H1", lab: "Kedalaman termoklin H₁ (m)", min: 30, max: 200, step: 5},
  {k: "H2", lab: "Tebal lapisan bawah H₂ (m)", min: 500, max: 5000, step: 100},
  {k: "drho", lab: "Beda densitas Δρ (kg/m³)", min: 1, max: 6, step: 0.25},
  {k: "dh", lab: "Pengangkatan termoklin Δh (m)", min: 10, max: 100, step: 5}
];
function calcOut(p, L) {
  const f = 2 * 7.2921e-5 * Math.sin(p.lat * Math.PI / 180), tau = 1.22 * 1.2e-3 * p.U * p.U;
  const M = tau / (1025 * f), gp = 9.81 * p.drho / 1025, c1 = Math.sqrt(gp * p.H1 * p.H2 / (p.H1 + p.H2)), R = c1 / f;
  const wE = M / R, T0 = p.dh / wE / 86400, N = Math.sqrt(gp / p.H1), us = Math.sqrt(tau / 1025), h = 1.7 * us / Math.sqrt(N * f);
  return {f, tau, M, gp, c1, R, wE, T0, N, us, h, transit: L / (c1 * 86.4)};
}
function median(a) { const v = a.filter(x => x != null && isFinite(x)).sort((x, y) => x - y); return v.length ? v[Math.floor(v.length / 2)] : null; }
function snap(v, s) { return Math.round(Math.max(s.min, Math.min(s.max, v)) / s.step) * s.step; }
async function initCalc() {
  const c = await load("calc.json"), A = c.b1.assumptions, kt = c.kelvin_theory;
  const H3 = {U: A.U_along, lat: Math.abs(A.lat_deg), H1: A.H1, H2: A.H2, drho: A.drho, dh: A.dh_lift};
  // nilai dari data: kotak di sekitar 8° LS
  const names = kt.boxes_near_8S || [], bx = (await load("boxes.json")).boxes, idx = bx.map((b, k) => names.includes(b.id) ? k : -1).filter(k => k >= 0);
  const pickIdx = arr => idx.map(k => arr[k]);
  const H1d = median(pickIdx(kt.D20_clim_m[0].map((_, k) => kt.D20_clim_m.reduce((s, m) => s + m[k], 0) / kt.D20_clim_m.length)));
  const Nd = median(pickIdx(kt.N_upper_s)), Htot = median(pickIdx(kt.H_m));
  const DATA = {U: median(c.wind.U_equiv_peak_ms), lat: Math.abs(A.lat_deg), H1: H1d, H2: Htot - H1d, drho: 1025 * Nd * Nd * H1d / 9.81, dh: A.dh_lift};
  const SRC = {U: "ERA5: angin setara di puncak musim, median 25 kotak", lat: "lintang acuan kartu kasus", H1: "GLORYS12: kedalaman isoterm 20 °C, rata-rata tahunan", H2: "GLORYS12: kedalaman dasar dikurangi H₁", drho: "GLORYS12: dari N² lapisan atas", dh: "asumsi (tidak ada data langsung)"};
  CIN.forEach(s => { DATA[s.k] = snap(DATA[s.k], s); });
  let P = Object.assign({}, DATA);
  const box = document.getElementById("calc-in");
  box.innerHTML = CIN.map(s => `<label><span>${s.lab}<small>${SRC[s.k]}</small></span><input type="range" id="ci-${s.k}" min="${s.min}" max="${s.max}" step="${s.step}" value="${P[s.k]}"><output id="co-${s.k}">${fmt(P[s.k], s.step < 1 ? 2 : 0)}</output></label>`).join("");
  gist("kalkulator", T(NARR.gist.kalkulator, {c}));
  const L = c.coast_length_km;
  const setAll = V => { CIN.forEach(s => { document.getElementById("ci-" + s.k).value = V[s.k]; }); upd(); };
  document.querySelectorAll(".seg button").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll(".seg button").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
    setAll(b.dataset.mode === "h3" ? H3 : DATA);
    document.getElementById("calc-src").textContent = b.dataset.mode === "h3" ? "Nilai awal = asumsi proposal H3 (sebelum melihat data)." : "Nilai awal diambil dari data lokasi kami (sumber di bawah tiap masukan).";
  }));
  document.getElementById("calc-src").textContent = "Nilai awal diambil dari data lokasi kami (sumber di bawah tiap masukan).";
  document.getElementById("quiz").innerHTML = NARR.quiz.map(q => `<details class="qz"><summary>${q.q}</summary><p>${q.a}</p></details>`).join("");
  function upd() {
    CIN.forEach(s => { P[s.k] = +document.getElementById("ci-" + s.k).value; document.getElementById("co-" + s.k).textContent = fmt(P[s.k], s.step < 1 ? 2 : 0); });
    const o = calcOut(P, L);
    const rows = [["Tegangan angin τ = ρₐC_DU²", o.tau, 3, "N/m²"], ["Transpor Ekman M = τ/(ρ₀f)", o.M, 2, "m²/s"], ["Gravitasi tereduksi g′ = gΔρ/ρ₀", o.gp, 3, "m/s²"],
      ["Kecepatan Kelvin c₁ = √(g′H₁H₂/(H₁+H₂))", o.c1, 2, "m/s"], ["Radius deformasi R = c₁/f", o.R / 1e3, 0, "km"], ["Kecepatan naik w = M/R", o.wE * 86400, 1, "m/hari"],
      ["Jeda angin ke SST T₀ = Δh/w", o.T0, 0, "hari"], ["Kedalaman campuran h = 1,7u*/√(Nf)", o.h, 0, "m"], ["Waktu tempuh Kelvin sepanjang pantai", o.transit, 1, "hari"]];
    document.getElementById("calc-out").innerHTML = `<tr><th>Keluaran</th><th>Nilai</th></tr>` + rows.map(r => `<tr><td>${r[0]}</td><td class="n">${fmt(r[1], r[2])} ${r[3]}</td></tr>`).join("") +
      `<tr><td class="small note" colspan="2">Pembanding dari data: c₁ GLORYS di 8° LS = ${fmt(kt.c1_8S_ms, 2)} m/s, R = ${fmt(kt.R_8S_km, 0)} km; jeda angin ke SST teramati ≈ ${fmt(c.wind.lag_median_days, 0)} hari.</td></tr>`;
    const Us = Array.from({length: 21}, (_, i) => 2 + i * 0.5);
    Plotly.react("calc-chart", [
      {x: Us, y: Us.map(u => calcOut(Object.assign({}, P, {U: u}), L).T0), name: "Jeda T₀ (hari)", line: {color: COL.warm, width: 2.5}},
      {x: Us, y: Us.map(u => calcOut(Object.assign({}, P, {U: u}), L).h), name: "Lapisan campuran h (m)", yaxis: "y2", line: {color: COL.cold, width: 2.5}},
      {x: [P.U], y: [o.T0], mode: "markers", marker: {color: COL.warm, size: 11}, showlegend: false, hovertemplate: "U sekarang: %{x} m/s, T₀ %{y:.0f} hari<extra></extra>"}],
      lay({title: {text: "Kalau hanya kecepatan angin yang diubah", font: {size: 13}, x: 0, xanchor: "left"}, xaxis: {title: "Kecepatan angin sejajar pantai U (m/s)"}, yaxis: {title: "T₀ (hari)", rangemode: "tozero"}, yaxis2: {title: "h (m)", overlaying: "y", side: "right", rangemode: "tozero"}, legend: {orientation: "h", y: -0.28}, margin: {l: 60, r: 60, t: 34, b: 80}}), PL);
  }
  CIN.forEach(s => document.getElementById("ci-" + s.k).addEventListener("input", upd));
  upd();
}

/* ---------- 7. Skenario H8 ---------- */
async function initH8() { document.getElementById("h8").innerHTML = NARR.h8; }

/* ---------- 8. Metode dan data ---------- */
function domStr(r) {
  const n = v => fmt(+v, Number.isInteger(+v) ? 0 : 1), la = v => +v < 0 ? `${n(-v)}° LS` : (+v > 0 ? `${n(v)}° LU` : "0°");
  return `${n(r.lon_min)}–${n(r.lon_max)}° BT, ${la(r.lat_min)} sampai ${la(r.lat_max)}`;
}
async function initMethods() {
  const c = await load("calc.json"), ds = await load("datasets.json");
  if (ds) document.getElementById("dslist").innerHTML = ds.rows.map(r => `<article class="ds">
      <div class="ds-h"><span class="ds-k">${r.kode.replace(/_/g, " ")}</span><h4>${r.nama}</h4></div>
      <p class="ds-id">${r.produk}<br><span>${r.dataset_id}</span></p>
      <dl class="ds-m">
        <div><dt>Variabel</dt><dd>${r.variabel || "–"}</dd></div>
        <div><dt>Versi</dt><dd>${r.versi || "–"}</dd></div>
        <div><dt>Domain</dt><dd>${r.lon_min ? domStr(r) : "indeks iklim (rata-rata wilayah)"}${r.kedalaman ? ", kedalaman " + r.kedalaman : ""}</dd></div>
        <div><dt>Periode</dt><dd>${r.periode === r.resolusi_waktu ? r.periode : `${r.periode}, ${r.resolusi_waktu}`}</dd></div>
        <div><dt>Diunduh</dt><dd>${r.tanggal_unduh}</dd></div>
        <div><dt>DOI</dt><dd>${r.doi ? `<a href="https://doi.org/${r.doi}" target="_blank" rel="noopener">${r.doi}</a>` : "–"}</dd></div>
      </dl></article>`).join("");
  document.getElementById("steps").innerHTML = NARR.steps.map(s => `<li>${tpl(s, {c})}</li>`).join("");
  document.getElementById("limits").innerHTML = NARR.limits.map(s => `<li>${tpl(s, {c})}</li>`).join("");
  document.getElementById("repo").innerHTML = NARR.repo;
  document.getElementById("glosslist").innerHTML = NARR.gloss.map(g => `<div><dt>${g[1]}</dt><dd>${tpl(g[2], {c})}</dd></div>`).join("");
  document.getElementById("teamnote").textContent = NARR.teamnote || "";
  document.getElementById("team").innerHTML = `<tr><th>Anggota</th><th>NIM</th></tr>` + NARR.team.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join("");
}

(async () => {
  initHero();
  showTab(location.hash.slice(1) || "ringkasan", false);
  const c = await load("calc.json");
  if (c) document.getElementById("buildinfo").textContent = `Data turunan dibuat ${c.generated}.`;
})();
