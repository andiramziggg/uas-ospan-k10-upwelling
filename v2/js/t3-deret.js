/* t3-deret.js: tab 3. Cerita mekanisme yang bergulir, animasi gelombang Kelvin, Hovmöller, dan deret waktu per kotak. */
const STORY_SVG = `<svg viewBox="0 0 600 420" role="img" aria-label="Skema upwelling di pantai selatan Jawa yang berubah mengikuti langkah cerita" class="scene">
  <defs><linearGradient id="sg-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14496E"/><stop offset="1" stop-color="#0A2A44"/></linearGradient>
  <radialGradient id="sg-pulse"><stop offset="0" stop-color="#F4C25B" stop-opacity=".9"/><stop offset="1" stop-color="#F4C25B" stop-opacity="0"/></radialGradient></defs>
  <rect width="600" height="420" fill="url(#sg-sea)"/>
  <path class="s5" d="M0,196 C80,186 140,214 220,204 C300,194 360,216 440,206 C500,198 560,186 600,192 L600,226 C560,220 500,232 440,240 C360,250 300,228 220,238 C140,248 80,220 0,230 Z" fill="#5FAE6E" opacity=".55"/>
  <path class="s3" d="M0,150 C80,140 140,168 220,158 C300,148 360,170 440,160 C500,152 560,140 600,146 L600,192 C560,186 500,198 440,206 C360,216 300,194 220,204 C140,214 80,186 0,196 Z" fill="#5CC8E6" opacity=".55"/>
  <path d="M0,0 H600 V146 C560,140 500,152 440,160 C360,170 300,148 220,158 C140,168 80,140 0,150 Z" fill="#20384A"/>
  <path d="M0,150 C80,140 140,168 220,158 C300,148 360,170 440,160 C500,152 560,140 600,146" fill="none" stroke="#9EDDF0" stroke-width="1.5" opacity=".7"/>
  <text x="26" y="60" fill="#B9CBD4" font-size="18" font-weight="600">Jawa</text>
  <text x="26" y="404" fill="#8DAFC0" font-size="15" font-style="italic">Samudra Hindia</text>
  <g stroke="#B9CBD4" stroke-width="1.5" fill="none"><path d="M560,30 V58"/><path d="M553,40 L560,28 L567,40"/></g><text x="560" y="76" fill="#B9CBD4" font-size="12" text-anchor="middle">U</text>
  <g class="s1" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round">
    <path class="flow" d="M330,330 L190,296"/><path d="M202,292 L188,296 L200,304"/>
    <path class="flow" d="M190,368 L50,334"/><path d="M62,330 L48,334 L60,342"/>
    <text x="214" y="364" fill="#fff" stroke="none" font-size="14" font-weight="600">angin tenggara</text></g>
  <g class="s2" stroke="#E5735C" stroke-width="3.2" fill="none" stroke-linecap="round">
    <path class="flow" d="M150,176 V248"/><path d="M142,238 L150,250 L158,238"/>
    <path class="flow" d="M330,174 V246"/><path d="M322,236 L330,248 L338,236"/>
    <path class="flow" d="M500,170 V242"/><path d="M492,232 L500,244 L508,232"/>
    <text x="160" y="272" fill="#F2A394" stroke="none" font-size="13" font-weight="600">air permukaan menjauhi pantai</text></g>
  <g class="s3" fill="#E8F8FD" font-size="13" font-weight="600"><text x="380" y="186">air dingin naik</text></g>
  <g class="s4"><ellipse class="pulse" cx="120" cy="170" rx="70" ry="22" fill="url(#sg-pulse)"/><text x="40" y="118" fill="#F4C25B" font-size="13" font-weight="700">gelombang Kelvin, ke timur →</text></g>
  <g class="s5" fill="#CDEBC4" font-size="13" font-weight="600"><text x="40" y="226">klorofil naik</text></g>
  <g transform="translate(352,262)">
    <rect width="232" height="138" rx="10" fill="#081E31" stroke="rgba(158,221,240,.25)"/>
    <text x="12" y="20" fill="#8DAFC0" font-size="11.5">penampang: pantai ← → laut lepas</text>
    <path d="M12,40 H220" stroke="#9EDDF0" stroke-width="1" opacity=".6"/>
    <path d="M12,30 L34,30 L52,130 L12,130 Z" fill="#20384A"/>
    <path class="pre3" d="M44,96 H220" stroke="#5CC8E6" stroke-width="2.2" fill="none"/>
    <path class="s3" d="M40,60 C70,66 100,84 140,92 C170,97 200,98 220,98" stroke="#5CC8E6" stroke-width="2.4" fill="none"/>
    <g class="s3" stroke="#5CC8E6" stroke-width="2.4" fill="none"><path class="flow" d="M66,124 V80"/><path class="flow" d="M90,126 V90"/></g>
    <g class="s4" stroke="#F4C25B" stroke-width="2.2" fill="none"><path d="M150,58 V78"/><path d="M144,70 L150,80 L156,70"/></g>
    <text x="132" y="122" fill="#8DAFC0" font-size="11">termoklin</text>
  </g>
</svg>`;

async function initSeries() {
  const c = await load("calc.json"), h = await load("hovmoller.json"), bx = (await load("boxes.json")).boxes;
  // --- cerita bergulir
  const fig = document.getElementById("story-fig"); fig.innerHTML = STORY_SVG;
  const ol = document.getElementById("story-steps");
  ol.innerHTML = NARR.story.map((s, i) => `<li data-i="${i + 1}"><b><i>${i + 1}</i>${s.t}</b><span>${T(s.s, {c})}</span></li>`).join("");
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fig.dataset.step = e.target.dataset.i; ol.querySelectorAll("li").forEach(l => l.classList.toggle("on", l === e.target)); } }), {rootMargin: "-45% 0px -45% 0px"});
  ol.querySelectorAll("li").forEach(l => io.observe(l));
  // --- Hovmöller dan deret waktu
  const vs = document.getElementById("h-var"), ps = document.getElementById("h-period");
  for (const [k, v] of Object.entries(HVARS)) if (h[k]) vs.add(new Option(v.label, k));
  ps.add(new Option("Rata-rata 2015–2024", "clim")); c.years.forEach(y => ps.add(new Option(String(y), String(y))));
  vs.addEventListener("change", drawHov); ps.addEventListener("change", drawHov);
  const bs = document.getElementById("s-box"), ys = document.getElementById("s-year");
  bx.forEach((b, k) => bs.add(new Option(`${fmt(b.lon_min, 0)}–${fmt(b.lon_max, 0)}° BT (${b.region})`, k)));
  c.years.forEach(y => ys.add(new Option(String(y), String(y)))); ys.value = "2019"; bs.value = SEL_BOX;
  bs.addEventListener("change", drawSeries); ys.addEventListener("change", drawSeries);
  await drawHov(); await drawSeries(); await initKelvin();
  document.getElementById("hov").on("plotly_click", ev => { const y = ev.points?.[0]?.y; if (y == null) return; const k = nearest(h.lon, y); openBox(k); });
}
const HVARS = {
  sst_dep: {label: "Simpangan SST dari rata-rata tahunan (°C)", cmap: "div", range: [-3, 3]},
  chl_log_ratio: {label: "Klorofil-a, log₁₀ rasio terhadap median tahunan", cmap: "chl", range: [-0.3, 0.6]},
  sla_dep: {label: "Simpangan muka laut dari rata-rata tahunan (cm)", cmap: "div", range: [-15, 15]},
  tau_along: {label: "Tegangan angin sejajar pantai (N/m², positif memicu upwelling)", cmap: "div", range: [-0.12, 0.12], rev: true},
  mld: {label: "Kedalaman lapisan campuran GLORYS (m)", cmap: "chl", range: [10, 70], rev: true}
};
function setBox(k) { const bs = document.getElementById("s-box"); if (bs && bs.options.length) { bs.value = k; drawSeries(); document.getElementById("s-title").scrollIntoView({behavior: "smooth", block: "start"}); } }
async function drawHov() {
  const h = await load("hovmoller.json"), v = document.getElementById("h-var").value, p = document.getElementById("h-period").value, cfg = HVARS[v];
  let Z = h[v], on = h.onset_sst, en = h.end_sst, note = "";
  if (p !== "clim") { on = h.onset_year[p]; en = h.end_year[p]; if (v === "sst_dep") Z = h.sst_dep_year[p]; else note = " (hanya tersedia rata-rata)"; }
  const x = h.doy.map(doyIso), y = h.lon;
  Plotly.react("hov", [
    {type: "heatmap", x, y, z: Z, colorscale: plotlyScale(cfg.cmap), reversescale: !!cfg.rev, zmin: cfg.range[0], zmax: cfg.range[1], colorbar: {thickness: 12, outlinewidth: 0}, hovertemplate: "%{y:.1f}° BT, %{x|%d %b}: %{z:.2f}<extra>klik untuk profil</extra>"},
    {x: on.map(d => d ? doyIso(d) : null), y, mode: "markers", name: "Awal upwelling", marker: {color: "#06192A", size: 7}},
    {x: en.map(d => d ? doyIso(d) : null), y, mode: "markers", name: "Akhir musim", marker: {color: "#06192A", size: 7, symbol: "circle-open", line: {width: 1.6}}},
    {x: h.onset_wind.map(d => d ? doyIso(d) : null), y, mode: "markers", name: "Awal angin", marker: {color: "#fff", size: 8, symbol: "triangle-up", line: {color: "#06192A", width: 1}}}],
    lay({title: {text: cfg.label + note, font: {size: 14}}, margin: {l: 64, r: 10, t: 40, b: 70}, xaxis: {type: "date", tickformat: "%b", dtick: "M1"}, yaxis: {title: "Bujur (° BT)", dtick: 2}, legend: {orientation: "h", y: -.15}}), PL);
}
async function drawSeries() {
  const s = await load("series.json"), bx = (await load("boxes.json")).boxes, h = await load("hovmoller.json");
  const k = +document.getElementById("s-box").value, y = document.getElementById("s-year").value;
  const i0 = s.time.findIndex(t => t.startsWith(y)), i1 = s.time.findIndex(t => t.startsWith(String(+y + 1)));
  const sl = a => a ? a.slice(i0, i1 < 0 ? undefined : i1) : null, t = sl(s.time), b = bx[k];
  document.getElementById("s-title").textContent = `Deret waktu ${b.region}, ${fmt(b.lon_min, 0)}–${fmt(b.lon_max, 0)}° BT, tahun ${y}`;
  const clim = t.map(d => { const dt = new Date(d + "T00:00:00Z"); let doy = Math.floor((dt - Date.UTC(dt.getUTCFullYear(), 0, 1)) / 864e5) + 1; if (dt.getUTCFullYear() % 4 === 0 && doy > 59) doy -= 1; return s.sst_clim[k][Math.min(doy, 365) - 1]; });
  const tr = [{x: t, y: sl(s.sst[k]), name: "SST harian", line: {color: COL.warm, width: 1.7}}, {x: t, y: clim, name: "SST rata-rata", line: {color: COL.mut, dash: "dot"}}];
  const axes = {yaxis: {title: "SST (°C)", domain: [.76, 1]}}; const dom = [[.51, .72], [.26, .47], [0, .22]]; let n = 2;
  if (s.chl) { tr.push({x: t, y: sl(s.chl[k]), name: "Klorofil-a", line: {color: COL.chl, width: 1.4}, yaxis: "y" + n}); axes["yaxis" + n] = {title: "Chl (mg/m³)", type: "log", tickvals: [.05, .1, .2, .5, 1, 2, 5, 10], ticktext: ["0,05", "0,1", "0,2", "0,5", "1", "2", "5", "10"], domain: dom.shift()}; n++; }
  if (s.sla) { tr.push({x: t, y: sl(s.sla[k]), name: "Muka laut", line: {color: COL.deep, width: 1.4}, yaxis: "y" + n}); axes["yaxis" + n] = {title: "SLA (cm)", domain: dom.shift()}; n++; }
  if (s.mld) { tr.push({x: t, y: sl(s.mld[k]), name: "MLD", line: {color: COL.ink, width: 1.4}, yaxis: "y" + n}); axes["yaxis" + n] = {title: "MLD (m)", autorange: "reversed", domain: dom.shift()}; n++; }
  const on = h.onset_year[y]?.[k], en = h.end_year[y]?.[k], shapes = [];
  if (on && en) shapes.push({type: "rect", xref: "x", yref: "paper", x0: `${y}${doyIso(on).slice(4)}`, x1: `${y}${doyIso(en).slice(4)}`, y0: 0, y1: 1, fillcolor: "rgba(59,143,184,.12)", line: {width: 0}});
  Plotly.react("series", tr, lay(Object.assign({xaxis: {type: "date", anchor: "y" + (n - 1)}, shapes, showlegend: false, margin: {l: 64, r: 15, t: 10, b: 40}}, axes)), PL);
}

/* ---------- animasi gelombang Kelvin ---------- */
let KV = null, KPLAY = null;
async function initKelvin() {
  const kv = await load("kelvin.json"), cst = await load("coastline.json"); if (!kv) return;
  const lo0 = 78, lo1 = 127, la0 = -11.5, la1 = 4, W = 880, H = W * (la1 - la0) / (lo1 - lo0);
  const X = lo => (lo - lo0) / (lo1 - lo0) * W, Y = la => (la1 - la) / (la1 - la0) * H;
  const svg = document.getElementById("k-map"); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  let html = `<rect width="${W}" height="${H}" rx="12" fill="#0A2740"/>`;
  html += `<line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}" stroke="rgba(158,221,240,.18)" stroke-dasharray="4 6"/><text x="8" y="${Y(0) - 6}" fill="#6D93A6" font-size="12">ekuator</text>`;
  if (cst) cst.lines.forEach(Lp => { const p = Lp.filter(q => q[1] >= lo0 - 1 && q[1] <= lo1 + 1 && q[0] >= la0 - 1 && q[0] <= la1 + 1); if (p.length > 1) html += `<polyline points="${p.map(q => `${X(q[1]).toFixed(1)},${Y(q[0]).toFixed(1)}`).join(" ")}" fill="none" stroke="#6D93A6" stroke-width=".8" opacity=".7"/>`; });
  html += `<polyline points="${kv.lon.map((lo, i) => `${X(lo).toFixed(1)},${Y(kv.lat[i]).toFixed(1)}`).join(" ")}" fill="none" stroke="rgba(158,221,240,.25)" stroke-width="1.2" stroke-dasharray="3 4"/>`;
  html += kv.lon.map((lo, i) => `<circle class="kp" cx="${X(lo).toFixed(1)}" cy="${Y(kv.lat[i]).toFixed(1)}" r="5"><title>${i < kv.n_eq ? "Ekuator" : "Pantai"} ${fmt(lo, 1)}° BT</title></circle>`).join("");
  svg.innerHTML = html;
  KV = {kv, dots: [...svg.querySelectorAll(".kp")], year: "2019"};
  const years = [...new Set(kv.time.map(t => t.slice(0, 4)))];
  const ys = document.getElementById("k-year");
  ys.innerHTML = years.map(y => `<button type="button" data-y="${y}" class="${y === KV.year ? "on" : ""}">${y}</button>`).join("");
  ys.querySelectorAll("button").forEach(b => b.addEventListener("click", () => { KV.year = b.dataset.y; ys.querySelectorAll("button").forEach(q => q.classList.toggle("on", q === b)); drawKelvinChart(); kDraw(); }));
  document.getElementById("k-leg").innerHTML = `Muka laut tersaring (cm)<span class="rmp" style="background:linear-gradient(90deg,${CMAPS.div.join(",")})"></span><span class="rl"><span>−8</span><span>0</span><span>+8</span></span>`;
  document.getElementById("k-note").innerHTML = T("Merah = muka laut naik (termoklin tertekan, downwelling), biru = turun. Laju rambat teramati sekitar {c.kelvin_obs.speed_km_day:0} km/hari.", {c: D["calc.json"]});
  const sl = document.getElementById("k-day"); sl.addEventListener("input", kDraw);
  document.getElementById("k-play").addEventListener("click", () => {
    const b = document.getElementById("k-play"); if (KPLAY) { clearInterval(KPLAY); KPLAY = null; b.classList.remove("is-on"); return; }
    b.classList.add("is-on"); KPLAY = setInterval(() => { sl.value = (+sl.value + 2) % 365; kDraw(); }, 60);
  });
  drawKelvinChart(); kDraw();
}
function kIndex() { const i0 = KV.kv.time.findIndex(t => t.startsWith(KV.year)); return i0 + +document.getElementById("k-day").value; }
function kDraw() {
  const i = Math.min(kIndex(), KV.kv.time.length - 1), z = KV.kv.sla_hp_cm;
  KV.dots.forEach((d, p) => { const v = z[p][i]; d.setAttribute("fill", v == null ? "#2A4A5C" : rgb(cmap("div", (v + 8) / 16))); d.setAttribute("r", v == null ? 4 : 4.5 + Math.min(5, Math.abs(v) * .6)); });
  const t = KV.kv.time[i]; document.getElementById("k-date").textContent = `${+t.slice(8, 10)} ${BLN[+t.slice(5, 7) - 1]} ${t.slice(0, 4)}`;
  const el = document.getElementById("kelvin"); if (el.data) Plotly.relayout(el, {"shapes[1].x0": t, "shapes[1].x1": t});
}
function drawKelvinChart() {
  const kv = KV.kv, i0 = kv.time.findIndex(t => t.startsWith(KV.year)), i1 = kv.time.findIndex(t => t.startsWith(String(+KV.year + 1)));
  const sl = a => a.slice(i0, i1 < 0 ? undefined : i1), t = sl(kv.time), z = kv.sla_hp_cm.map(sl), cur = kv.time[kIndex()];
  Plotly.react("kelvin", [{type: "heatmap", x: t, y: kv.dist_km, z, colorscale: plotlyScale("div"), zmin: -8, zmax: 8, colorbar: {thickness: 10, outlinewidth: 0, tickfont: {color: "#8DAFC0"}}, hovertemplate: "%{x|%d %b}: %{z:.1f} cm, %{y:.0f} km<extra></extra>"}],
    lay({xaxis: {type: "date"}, yaxis: {title: "Jarak sepanjang jalur (km)"}, margin: {l: 64, r: 10, t: 10, b: 40},
      shapes: [{type: "line", xref: "paper", x0: 0, x1: 1, y0: kv.dist_km[kv.n_eq], y1: kv.dist_km[kv.n_eq], line: {color: "#fff", dash: "dot", width: 1}},
               {type: "line", yref: "paper", y0: 0, y1: 1, x0: cur, x1: cur, line: {color: "#F4C25B", width: 2}}],
      annotations: [{xref: "paper", x: .01, y: kv.dist_km[kv.n_eq], text: "↑ pantai Sumatra–Jawa–NT    ↓ ekuator", showarrow: false, yanchor: "middle", xanchor: "left", bgcolor: "rgba(6,25,42,.8)", borderpad: 3, font: {size: 12, color: "#D9E9F0"}}]}, true), PL);
}
INIT.deret = initSeries;
