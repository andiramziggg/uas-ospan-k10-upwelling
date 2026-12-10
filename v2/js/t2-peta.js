/* t2-peta.js: tab 2. Analisis spasial: peta bulan demi bulan (SST, simpangan SST, klorofil, muka laut) dengan angin dan kotak pantai. */
let MAP, GRID_LAYER, WIND_LAYER, BOX_LAYER, MPLAY = null, CUR = null, MLAYER = "sst";
const LAYERS = {
  sst: {file: "map_sst.json", cmap: "sst", range: [24, 31], label: "SST", unit: "°C", d: 1},
  sst_anom: {file: "map_sst_anom.json", cmap: "div", range: [-2.5, 2.5], label: "Simpangan SST", unit: "°C", d: 2},
  chl: {file: "map_chl.json", cmap: "chl", range: [-1.3, 0.7], label: "Klorofil-a", unit: "mg/m³", d: 2, log: true},
  sla: {file: "map_sla.json", cmap: "div", range: [-20, 20], label: "Muka laut", unit: "cm", d: 1}
};
const ramp = name => `linear-gradient(90deg,${CMAPS[name].join(",")})`;
async function initMap() {
  const c = await load("calc.json"), bx = (await load("boxes.json")).boxes;
  const on = bx.map(b => b.onset_sst).filter(v => v != null); ONSET_RANGE = [Math.floor(Math.min(...on) / 10) * 10, Math.ceil(Math.max(...on) / 10) * 10];
  MAP = L.map("map", {zoomSnap: .25, attributionControl: true});
  MAP.fitBounds([[-12.6, 99.5], [0.6, 125.5]], {paddingBottomRight: innerWidth > 820 ? [320, 0] : [0, 0]});
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}", {attribution: "Basemap © Esri, Garmin, GEBCO, NOAA NGDC", maxZoom: 10}).addTo(MAP);
  MAP.createPane("grid"); MAP.getPane("grid").style.zIndex = 350;
  MAP.createPane("coast"); MAP.getPane("coast").style.zIndex = 420;
  const cst = await load("coastline.json");
  if (cst) L.polyline(cst.lines, {pane: "coast", color: "#06192A", weight: .8, opacity: .7, interactive: false}).addTo(MAP);
  // pilihan lapisan
  const ls = document.getElementById("m-layer");
  ls.innerHTML = Object.entries(LAYERS).map(([k, v]) => `<button type="button" data-k="${k}" class="${k === MLAYER ? "on" : ""}">${v.label}</button>`).join("");
  ls.querySelectorAll("button").forEach(b => b.addEventListener("click", () => setLayer(b.dataset.k)));
  const ps = document.getElementById("m-period");
  ps.add(new Option("Rata-rata 2015–2024", "clim")); (c?.years || []).forEach(y => ps.add(new Option(String(y), String(y))));
  ps.addEventListener("change", drawMap); document.getElementById("m-month").addEventListener("input", drawMap);
  document.getElementById("m-wind").addEventListener("change", drawWind);
  document.getElementById("m-box").addEventListener("change", drawBoxes);
  document.getElementById("m-play").addEventListener("click", () => {
    const b = document.getElementById("m-play"), s = document.getElementById("m-month");
    if (MPLAY) { clearInterval(MPLAY); MPLAY = null; b.classList.remove("is-on"); return; }
    b.classList.add("is-on"); MPLAY = setInterval(() => { s.value = (+s.value % 12) + 1; drawMap(); }, 1000);
  });
  MAP.on("mousemove", e => cursorValue(e.latlng));
  // kartu lapisan di bagian terang
  document.getElementById("layercards").innerHTML = NARR.layercards.map(([k, t, d]) => `<button type="button" class="find layercard${k === MLAYER ? " on" : ""}" data-k="${k}"><h3>${t}</h3><span class="rmp" style="background:${ramp(LAYERS[k].cmap)}"></span><p>${d}</p></button>`).join("");
  document.querySelectorAll(".layercard").forEach(b => b.addEventListener("click", () => { setLayer(b.dataset.k); document.querySelector("#peta .mapstage").scrollIntoView({behavior: "smooth", block: "center"}); }));
  document.getElementById("m-callout").innerHTML = `<p>${T("<b>Coba ini:</b> pilih lapisan Klorofil-a, lalu putar dari April. Pita subur muncul di Nusa Tenggara dulu, lalu merambat ke barat, sama seperti air dingin di peta pantai tab 1. Klik salah satu kotak pantai untuk membuka profilnya.", {c})}</p>`;
  await drawBoxes(); await drawMap();
}
function setLayer(k) {
  MLAYER = k;
  document.querySelectorAll("#m-layer button").forEach(b => b.classList.toggle("on", b.dataset.k === k));
  document.querySelectorAll(".layercard").forEach(b => b.classList.toggle("on", b.dataset.k === k));
  drawMap();
}
function frameKey() { const p = document.getElementById("m-period").value, m = +document.getElementById("m-month").value; return `${p === "clim" ? "clim" : p}-${String(m).padStart(2, "0")}`; }
async function drawMap() {
  const cfg = LAYERS[MLAYER], d = await load(cfg.file); if (!d) return;
  const Z = d.frames[frameKey()], m = +document.getElementById("m-month").value, p = document.getElementById("m-period").value;
  document.getElementById("m-mlabel").textContent = BULAN[m - 1] + (p === "clim" ? "" : " " + p);
  if (GRID_LAYER) MAP.removeLayer(GRID_LAYER); CUR = null;
  if (Z) {
    const lat = d.lat, lon = d.lon, nla = lat.length, nlo = lon.length, cv = document.createElement("canvas"); cv.width = nlo; cv.height = nla;
    const ctx = cv.getContext("2d"), img = ctx.createImageData(nlo, nla), asc = lat[0] < lat[nla - 1];
    for (let r = 0; r < nla; r++) { const i = asc ? nla - 1 - r : r;
      for (let j = 0; j < nlo; j++) { const v = Z[i][j], o = 4 * (r * nlo + j); if (v == null) { img.data[o + 3] = 0; continue; }
        const col = cmap(cfg.cmap, (v - cfg.range[0]) / (cfg.range[1] - cfg.range[0])); img.data[o] = col[0]; img.data[o + 1] = col[1]; img.data[o + 2] = col[2]; img.data[o + 3] = 225; } }
    ctx.putImageData(img, 0, 0);
    const dla = Math.abs(lat[1] - lat[0]) / 2, dlo = Math.abs(lon[1] - lon[0]) / 2;
    GRID_LAYER = L.imageOverlay(cv.toDataURL(), [[Math.min(...lat) - dla, Math.min(...lon) - dlo], [Math.max(...lat) + dla, Math.max(...lon) + dlo]], {pane: "grid", className: "grid"}).addTo(MAP);
    CUR = {d, Z, cfg};
  }
  const lab = v => cfg.log ? fmt(Math.pow(10, v), 2) : fmt(v, 1);
  document.getElementById("m-legend").innerHTML = `${cfg.label} (${cfg.unit})<span class="rmp" style="background:${ramp(cfg.cmap)}"></span><span class="rl"><span>${lab(cfg.range[0])}</span><span>${lab((cfg.range[0] + cfg.range[1]) / 2)}</span><span>${lab(cfg.range[1])}</span></span>`;
  await drawWind();
}
async function drawWind() {
  if (WIND_LAYER) { MAP.removeLayer(WIND_LAYER); WIND_LAYER = null; }
  if (!document.getElementById("m-wind").checked) return;
  const w = await load("map_wind.json"), f = w?.frames[frameKey()]; if (!f) return;
  const sst = await load("map_sst.json"), ref = sst?.frames["clim-01"];
  const ocean = (la, lo) => !ref || ref[nearest(sst.lat, la)][nearest(sst.lon, lo)] != null;
  const g = L.layerGroup(), sc = 8;
  w.lat.forEach((la, i) => w.lon.forEach((lo, j) => {
    let u = f[0][i][j], v = f[1][i][j]; if (u == null || v == null || !ocean(la, lo)) return;
    const mag = Math.hypot(u, v), cap = .15; if (mag > cap) { u *= cap / mag; v *= cap / mag; }
    const e = [la + v * sc, lo + u * sc], ang = Math.atan2(v, u), h = .18;
    L.polyline([[la, lo], e], {color: "#06192A", weight: 1.3, interactive: false}).addTo(g);
    L.polyline([[e[0] - h * Math.sin(ang - .5), e[1] - h * Math.cos(ang - .5)], e, [e[0] - h * Math.sin(ang + .5), e[1] - h * Math.cos(ang + .5)]], {color: "#06192A", weight: 1.3, interactive: false}).addTo(g);
  }));
  WIND_LAYER = g.addTo(MAP);
}
async function drawBoxes() {
  if (BOX_LAYER) { MAP.removeLayer(BOX_LAYER); BOX_LAYER = null; }
  const leg = document.getElementById("m-box-leg"), on = document.getElementById("m-box").checked;
  leg.innerHTML = on ? `<span class="rmp" style="background:${ramp("onset")}"></span><span class="rl"><span>${doyStr(ONSET_RANGE[0])}</span><span>${doyStr((ONSET_RANGE[0] + ONSET_RANGE[1]) / 2)}</span><span>${doyStr(ONSET_RANGE[1])}</span></span>` : "";
  if (!on) return;
  const bx = (await load("boxes.json")).boxes, g = L.layerGroup();
  bx.forEach((b, k) => { const r = L.rectangle([[b.lat_min, b.lon_min], [b.lat_max, b.lon_max]], {color: onsetColor(b.onset_sst), weight: 2.5, fillColor: onsetColor(b.onset_sst), fillOpacity: .12});
    r.bindTooltip(`${b.region}, ${fmt(b.lon_min, 0)}° BT<br>upwelling ${doyStr(b.onset_sst)} sampai ${doyStr(b.end_sst)}<br><i>klik untuk profil</i>`); r.on("click", () => openBox(k)); r.addTo(g); });
  BOX_LAYER = g.addTo(MAP);
}
function cursorValue(ll) {
  const el = document.getElementById("m-cursor"); if (!CUR) return;
  const {d, Z, cfg} = CUR, i = nearest(d.lat, ll.lat), j = nearest(d.lon, ll.lng);
  const inside = ll.lat >= Math.min(...d.lat) - .2 && ll.lat <= Math.max(...d.lat) + .2 && ll.lng >= Math.min(...d.lon) - .2 && ll.lng <= Math.max(...d.lon) + .2;
  const v = inside ? Z[i][j] : null;
  el.textContent = `${fmt(Math.abs(ll.lat), 2)}° ${ll.lat < 0 ? "LS" : "LU"}, ${fmt(ll.lng, 2)}° BT: ` + (v == null ? "tidak ada data" : (cfg.log ? fmt(Math.pow(10, v), 2) : fmt(v, cfg.d)) + " " + cfg.unit);
}
INIT.peta = initMap;
addEventListener("resize", () => { if (MAP && document.getElementById("peta").classList.contains("on")) MAP.invalidateSize(); });
