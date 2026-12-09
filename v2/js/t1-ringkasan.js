/* t1-ringkasan.js: tab 1. Peta pantai yang bisa diputar, jawaban untuk KKP, dan kalender musim
   (rata-rata, per tahun, dan prakiraan dari IOD dengan regresi di data 2015–2024). */
let SEL_BOX = 10, HERO_DAY = null;

/* ---------- peta pantai yang bisa diputar ---------- */
async function initHero() {
  const bx = (await load("boxes.json"))?.boxes, h = await load("hovmoller.json"), cst = await load("coastline.json");
  if (!bx || !h) return;
  const NS = "http://www.w3.org/2000/svg", svg = document.getElementById("coastmap");
  const lon0 = Math.min(...bx.map(b => b.lon_min)) - 0.4, lon1 = Math.max(...bx.map(b => b.lon_max)) + 0.4;
  const latT = Math.max(...bx.map(b => b.lat_max)) + 1.7, latB = Math.min(...bx.map(b => b.lat_min)) - 1.4;
  const X = lo => lo - lon0, Y = la => latT - la, W = lon1 - lon0, H = latT - latB;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const el = (t, a, p = svg) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  for (let lo = Math.ceil(lon0 / 5) * 5; lo <= lon1; lo += 5) { el("line", {class: "grat", x1: X(lo), x2: X(lo), y1: 0, y2: H}); if (X(lo) < W - 1.8) el("text", {class: "gratlab", x: X(lo) + .12, y: .55}).textContent = `${lo}° BT`; }
  for (let la = Math.ceil(latB / 5) * 5; la <= latT; la += 5) { el("line", {class: "grat", x1: 0, x2: W, y1: Y(la), y2: Y(la)}); if (la) el("text", {class: "gratlab", x: .12, y: Y(la) - .12}).textContent = `${-la}° LS`; }
  if (cst) { const g = el("g", {}); cst.lines.forEach(L => { const pts = L.filter(p => p[1] >= lon0 - 1 && p[1] <= lon1 + 1 && p[0] <= latT + .5 && p[0] >= latB - .5); if (pts.length > 1) el("polyline", {class: "coast-l", points: pts.map(p => `${X(p[1]).toFixed(3)},${Y(p[0]).toFixed(3)}`).join(" ")}, g); }); }
  const rects = bx.map((b, k) => {
    const r = el("rect", {class: "box", x: X(b.lon_min) + .04, y: Y(b.lat_max), width: b.lon_max - b.lon_min - .08, height: b.lat_max - b.lat_min, rx: .08, tabindex: 0, role: "button", "aria-label": `${b.region}, ${fmt(b.lon_min, 0)}–${fmt(b.lon_max, 0)}° BT`});
    const go = () => { SEL_BOX = k; if (window.openBox) openBox(k); else showTab("deret"); };
    r.addEventListener("click", go); r.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    r.addEventListener("mousemove", e => { const d = HERO_DAY, v = h.sst_dep[k][d - 1]; tipShow(`<b>${b.region}, ${fmt(b.lon_min, 0)}–${fmt(b.lon_max, 0)}° BT</b><br>${doyStr(d)}: ${v == null ? "–" : (v > 0 ? "+" : "") + fmt(v, 1) + " °C dari rata-rata"}<br>Upwelling ${doyStr(b.onset_sst)} sampai ${doyStr(b.end_sst)}`, e); });
    r.addEventListener("mouseleave", tipHide);
    return {r, b};
  });
  const groups = []; bx.forEach(b => { const g = groups.at(-1); if (!g || g.r !== b.region) groups.push({r: b.region, a: b.lon_min, z: b.lon_max}); else g.z = b.lon_max; });
  const yb = H - .4;
  groups.forEach(g => { el("line", {class: "regline", x1: X(g.a) + .1, x2: X(g.z) - .1, y1: yb - .55, y2: yb - .55}); el("text", {class: "reg", x: (X(g.a) + X(g.z)) / 2, y: yb}).textContent = g.r; });
  document.getElementById("hz-ramp").style.background = `linear-gradient(90deg, ${CMAPS.div.join(",")})`;
  document.getElementById("hz-tot").textContent = bx.length;
  const ticks = document.getElementById("hz-ticks");
  bx.forEach(b => { if (b.onset_sst == null) return; const i = document.createElement("i"); i.style.left = `${100 * (b.onset_sst - 1) / 364}%`; ticks.appendChild(i); });
  const on = bx.map(b => b.onset_sst).filter(v => v != null).sort((a, b) => a - b);
  const first = bx.reduce((a, b) => (b.onset_sst != null && (!a || b.onset_sst < a.onset_sst) ? b : a), null);
  const last = bx.reduce((a, b) => (b.onset_sst != null && (!a || b.onset_sst > a.onset_sst) ? b : a), null);
  const slider = document.getElementById("hz-day");
  slider.value = Math.round(on[Math.floor(on.length / 2)] || 180);
  const draw = () => {
    const d = +slider.value; HERO_DAY = d; let n = 0;
    rects.forEach(({r, b}, k) => {
      const v = h.sst_dep[k][d - 1], act = b.onset_sst != null && b.end_sst != null && d >= b.onset_sst && d <= b.end_sst;
      if (act) n++;
      r.setAttribute("fill", v == null ? "#2A4A5C" : rgb(cmap("div", (v + 3) / 6)));
      r.classList.toggle("on", act);
    });
    document.getElementById("hz-date").textContent = doyStr(d);
    document.getElementById("hz-n").textContent = n;
    let note;
    if (n === 0 && d < first.onset_sst) note = `Kotak pertama mendingin ${doyStr(first.onset_sst)} di ${first.region}.`;
    else if (n === 0) note = "Musim upwelling sudah berakhir di semua kotak.";
    else if (d < last.onset_sst) note = `Kotak terakhir baru mendingin ${doyStr(last.onset_sst)} di ${last.region}.`;
    else if (n === bx.length) note = "Seluruh pantai selatan sedang upwelling.";
    else note = "Musim mulai berakhir, dari timur ke barat.";
    document.getElementById("hz-note").textContent = note;
    if (window.calToday) calToday(d);
  };
  slider.addEventListener("input", draw);
  let timer = null; const btn = document.getElementById("hz-play");
  const stop = () => { clearInterval(timer); timer = null; btn.classList.remove("is-on"); btn.querySelector(".lbl").textContent = "Putar setahun"; };
  btn.addEventListener("click", () => {
    if (timer) return stop();
    if (+slider.value >= 364) slider.value = 1;
    btn.classList.add("is-on"); btn.querySelector(".lbl").textContent = "Jeda";
    timer = setInterval(() => { const v = +slider.value + 2; if (v > 365) { slider.value = 365; draw(); return stop(); } slider.value = v; draw(); }, 45);
  });
  draw();
  snow(document.querySelector("#ringkasan .snow"));
}

/* ---------- jawaban dan fakta ---------- */
async function initSummary() {
  const c = await load("calc.json");
  if (!c) { document.getElementById("sum-text").innerHTML = "<p>File data/derived/calc.json tidak terbaca. Buka dashboard lewat link GitHub Pages, atau jalankan server lokal di folder repo.</p>"; return; }
  const ctx = {c};
  document.getElementById("sum-text").innerHTML = T(NARR.summary, ctx);
  const unit = v => { const m = v.match(/^([−\-+]?[\d.,]+)\s*(.*)$/); return m ? `${m[1]}<small>${m[2]}</small>` : v; };
  document.getElementById("sum-facts").innerHTML = NARR.kpi.map(k => `<div class="fact"><div class="v">${unit(tpl(k.v, ctx))}</div><div class="l">${T(k.l, ctx)}</div></div>`).join("") +
    `<div class="src">Dihitung dari SST ESA CCI, angin ERA5, dan profil GLORYS12, rata-rata 2015–2024.</div>`;
  await initCalendar();
}

/* ---------- kalender musim ---------- */
async function initCalendar() {
  const c = await load("calc.json"), bx = (await load("boxes.json")).boxes, Y = (await load("years.json")).years;
  const ids = bx.map(b => b.id);
  const R = Object.entries(c.regions).map(([name, r]) => {
    const ks = r.boxes.map(b => ids.indexOf(b));
    const yrs = Y.map(y => ({year: y.year, iod: y.iod, enso: y.enso, dmi_jja: y.dmi_jja, dmi_son: y.dmi_son,
      on: median(ks.map(k => y.onset_doy[k])), en: median(ks.map(k => y.end_doy[k]))}));
    return {name, on: r.onset_doy, en: r.end_doy, wind: median(ks.map(k => c.wind.onset_doy[k])), lag: c.wind.lag_by_region?.[name], yrs};
  });
  const state = {mode: "clim", year: Y.find(y => y.iod === "positif")?.year || Y[0].year, idx: "dmi_jja", dmi: 0};
  const VW = 1000, L = 168, PR = 16, RH = 58, top = 28, PW = VW - L - PR, VH = top + R.length * RH + 6;
  const x = d => L + (d - 1) / 365 * PW;
  const NS = "http://www.w3.org/2000/svg", host = document.getElementById("cal");
  host.innerHTML = `<svg viewBox="0 0 ${VW} ${VH}" role="img" aria-label="Kalender musim upwelling per wilayah"><defs><linearGradient id="calgrad" x1="0" x2="1"><stop offset="0" stop-color="#1D5E86"/><stop offset=".35" stop-color="#3FA6CF"/><stop offset=".7" stop-color="#5CC8E6"/><stop offset="1" stop-color="#9EDDF0"/></linearGradient></defs></svg>
    <div class="cal-legend"><span><i class="lg-bar"></i>musim upwelling (SST)</span><span><i class="lg-ghost"></i>rata-rata 2015–2024, sebagai pembanding</span><span><i class="lg-wind"></i>awal angin tenggara</span></div>`;
  const svg = host.querySelector("svg");
  const el = (t, a, p = svg) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  [1, 32, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335].forEach((d, i) => { el("line", {class: "mgrid", x1: x(d), x2: x(d), y1: top - 6, y2: VH}); el("text", {class: "mlab", x: x(d) + 5, y: top - 12}).textContent = BLN[i]; });
  const today = el("line", {class: "today", x1: 0, x2: 0, y1: top - 6, y2: VH, opacity: 0});
  window.calToday = d => { if (HERO_DAY == null) return; today.setAttribute("x1", x(d)); today.setAttribute("x2", x(d)); today.setAttribute("opacity", .9); };
  const rows = R.map((r, i) => {
    const y0 = top + i * RH + RH / 2;
    el("text", {class: "rlab", x: 0, y: y0 - 2}).textContent = r.name;
    const sub = el("text", {class: "rsub", x: 0, y: y0 + 15});
    el("line", {class: "trk", x1: L, x2: VW - PR, y1: y0, y2: y0});
    const ghost = el("rect", {class: "ghost", y: y0 - 9, height: 18, rx: 9});
    const bar = el("rect", {class: "cbar", y: y0 - 7, height: 14, rx: 7});
    const wind = el("path", {class: "wind"});
    const t1 = el("text", {class: "dlab", y: y0 - 13, "text-anchor": "start"}), t2 = el("text", {class: "dlab", y: y0 - 13, "text-anchor": "end"});
    const hit = el("rect", {class: "hit", x: L, y: y0 - RH / 2, width: PW, height: RH});
    hit.addEventListener("mousemove", e => tipShow(row.tip(), e)); hit.addEventListener("mouseleave", tipHide);
    const row = {r, y0, sub, ghost, bar, wind, t1, t2, tip: () => ""};
    return row;
  });
  const fits = {};
  const fit = (r, key) => { const k = r.name + key; if (!fits[k]) fits[k] = {on: linreg(r.yrs.map(y => y[key]), r.yrs.map(y => y.on)), en: linreg(r.yrs.map(y => y[key]), r.yrs.map(y => y.en)), dur: linreg(r.yrs.map(y => y[key]), r.yrs.map(y => y.en - y.on))}; return fits[k]; };
  function draw() {
    rows.forEach(w => {
      const r = w.r; let on, en, sub;
      if (state.mode === "clim") { on = r.on; en = r.en; sub = `${fmt(en - on, 0)} hari`; }
      else if (state.mode === "year") { const y = r.yrs.find(q => q.year === state.year); on = y.on; en = y.en; sub = on == null ? "tidak terdeteksi" : `${fmt(en - on, 0)} hari, ${en - on >= r.en - r.on ? "+" : ""}${fmt((en - on) - (r.en - r.on), 0)} dari rata-rata`; }
      else { const f = fit(r, state.idx); on = f.on.a + f.on.b * state.dmi; en = f.en.a + f.en.b * state.dmi; sub = `${fmt(en - on, 0)} hari (r lama musim = ${fmt(f.dur.r, 2)})`; }
      const ok = on != null && en != null && isFinite(on) && isFinite(en);
      w.sub.textContent = sub;
      w.ghost.setAttribute("x", x(r.on) - 2); w.ghost.setAttribute("width", Math.max(0, x(r.en) - x(r.on) + 4)); w.ghost.style.display = state.mode === "clim" ? "none" : "";
      w.bar.style.display = ok ? "" : "none"; w.t1.style.display = w.t2.style.display = ok ? "" : "none";
      if (ok) { w.bar.setAttribute("x", x(on)); w.bar.setAttribute("width", Math.max(2, x(en) - x(on)));
        w.t1.setAttribute("x", x(on)); w.t1.textContent = doyStr(on); w.t2.setAttribute("x", x(en)); w.t2.textContent = doyStr(en); }
      const wx = x(r.wind), wy = w.y0 + 14;
      w.wind.setAttribute("d", `M${wx - 5},${wy + 8} L${wx},${wy} L${wx + 5},${wy + 8} Z`); w.wind.style.display = state.mode === "clim" ? "" : "none";
      w.tip = () => `<b>${r.name}</b><br>${ok ? `Mulai ${doyStr(on)}, berakhir ${doyStr(en)} (${fmt(en - on, 0)} hari)` : "Upwelling tidak terdeteksi"}` +
        (state.mode === "clim" ? `<br>Awal angin tenggara ${doyStr(r.wind)}; jeda ke pendinginan ${fmt(r.lag, 0)} hari` : `<br>Rata-rata 2015–2024: ${doyStr(r.on)} sampai ${doyStr(r.en)}`);
    });
    const ctl = document.getElementById("cal-ctl"), note = document.getElementById("cal-note");
    if (state.mode === "clim") note.innerHTML = T("Tanggal = median kotak dalam wilayah, rata-rata 2015–2024. Segitiga abu-abu menandai awal angin tenggara di wilayah itu: jarak antara segitiga dan awal batang adalah waktu yang dibutuhkan laut untuk benar-benar dingin. Garis putus-putus merah mengikuti tanggal di peta atas.", {c});
    else if (state.mode === "year") { const y = Y.find(q => q.year === state.year); note.innerHTML = T(`Tahun ${y.year}: [[IOD]] ${y.iod} (DMI Sep–Nov ${fmt(y.dmi_son, 2)}), [[ENSO]] ${y.enso}. Garis putus-putus = rata-rata 2015–2024.`, {c}); }
    else note.innerHTML = T(`Perkiraan dari regresi linear tanggal mulai dan berakhir terhadap ${state.idx === "dmi_jja" ? "DMI Juni–Agustus" : "DMI September–November"} untuk tiap wilayah, memakai 10 tahun data (2015–2024). Nilai r di bawah nama wilayah menunjukkan seberapa kuat hubungan itu. Dengan hanya 10 tahun, pakai sebagai arah dan orde besaran, bukan tanggal pasti. DMI prakiraan bisa diambil dari prakiraan musiman BMKG atau Bureau of Meteorology Australia.`, {c});
    ctl.querySelectorAll(".chips button").forEach(b => b.classList.toggle("on", +b.dataset.y === state.year));
  }
  function controls() {
    const ctl = document.getElementById("cal-ctl");
    if (state.mode === "clim") ctl.innerHTML = `<span class="hint">Arahkan kursor ke batang untuk melihat rinciannya.</span>`;
    else if (state.mode === "year") ctl.innerHTML = `<label>Tahun</label><div class="chips">${Y.map(y => `<button type="button" data-y="${y.year}" title="IOD ${y.iod}, ${y.enso}">${y.year}${y.iod === "positif" ? " IOD+" : y.iod === "negatif" ? " IOD−" : ""}</button>`).join("")}</div>`;
    else {
      const vals = Y.map(y => y[state.idx]), lo = Math.floor((Math.min(...vals) - .2) * 20) / 20, hi = Math.ceil((Math.max(...vals) + .2) * 20) / 20;
      state.dmi = Math.max(lo, Math.min(hi, state.dmi));
      const warn = () => state.dmi < Math.min(...vals) || state.dmi > Math.max(...vals) ? " Nilai ini di luar rentang data, jadi hasilnya ekstrapolasi." : "";
      ctl.innerHTML = `<label>Indeks <select id="cal-idx"><option value="dmi_jja">DMI Juni–Agustus</option><option value="dmi_son">DMI September–November</option></select></label>
        <label>Nilai DMI <input type="range" id="cal-dmi" min="${lo}" max="${hi}" step="0.05" value="${state.dmi}"><output id="cal-dmi-o">${fmt(state.dmi, 2)}</output></label>
        <span class="hint" id="cal-hint">Rentang data 2015–2024: ${fmt(Math.min(...vals), 2)} sampai ${fmt(Math.max(...vals), 2)}. Positif = IOD positif.${warn()}</span>`;
      ctl.dataset.base = `Rentang data 2015–2024: ${fmt(Math.min(...vals), 2)} sampai ${fmt(Math.max(...vals), 2)}. Positif = IOD positif.`;
      ctl.warn = warn;
      ctl.querySelector("#cal-idx").value = state.idx;
      ctl.querySelector("#cal-idx").addEventListener("change", e => { state.idx = e.target.value; controls(); draw(); });
      ctl.querySelector("#cal-dmi").addEventListener("input", e => { state.dmi = +e.target.value; ctl.querySelector("#cal-dmi-o").textContent = fmt(state.dmi, 2); ctl.querySelector("#cal-hint").textContent = ctl.dataset.base + ctl.warn(); draw(); });
    }
    ctl.querySelectorAll(".chips button").forEach(b => b.addEventListener("click", () => { state.year = +b.dataset.y; draw(); }));
  }
  document.querySelectorAll("#cal-mode button").forEach(b => b.addEventListener("click", () => {
    state.mode = b.dataset.mode;
    document.querySelectorAll("#cal-mode button").forEach(q => { q.classList.toggle("on", q === b); q.setAttribute("aria-pressed", q === b); });
    controls(); draw();
  }));
  controls(); draw();
  if (HERO_DAY) calToday(HERO_DAY);
}

INIT.ringkasan = initSummary;
