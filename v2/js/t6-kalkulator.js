/* t6-kalkulator.js: tab 6. Analisis sensitivitas parameter: rumus sederhana prediksi awal dengan penampang pantai yang bergerak. */
const CIN = [
  {k: "U", lab: "Angin sejajar pantai U (m/s)", min: 2, max: 12, step: .5},
  {k: "lat", lab: "Lintang φ (° LS)", min: 1, max: 12, step: .5},
  {k: "H1", lab: "Kedalaman termoklin H₁ (m)", min: 30, max: 200, step: 5},
  {k: "H2", lab: "Tebal lapisan bawah H₂ (m)", min: 500, max: 5000, step: 100},
  {k: "drho", lab: "Beda densitas Δρ (kg/m³)", min: 1, max: 6, step: .25},
  {k: "dh", lab: "Termoklin harus naik Δh (m)", min: 10, max: 100, step: 5}
];
function calcOut(p, L) {
  const f = 2 * 7.2921e-5 * Math.sin(p.lat * Math.PI / 180), tau = 1.22 * 1.2e-3 * p.U * p.U, M = tau / (1025 * f), gp = 9.81 * p.drho / 1025;
  const c1 = Math.sqrt(gp * p.H1 * p.H2 / (p.H1 + p.H2)), R = c1 / f, wE = M / R, T0 = p.dh / wE / 86400, N = Math.sqrt(gp / p.H1), us = Math.sqrt(tau / 1025), h = 1.7 * us / Math.sqrt(N * f);
  return {f, tau, M, gp, c1, R, wE, T0, N, us, h, transit: L / (c1 * 86.4)};
}
function median2(a) { return median(a); }
function snap(v, s) { return Math.round(Math.max(s.min, Math.min(s.max, v)) / s.step) * s.step; }
async function initCalc() {
  const c = await load("calc.json"), A = c.b1.assumptions, kt = c.kelvin_theory, bx = (await load("boxes.json")).boxes;
  const H3 = {U: A.U_along, lat: Math.abs(A.lat_deg), H1: A.H1, H2: A.H2, drho: A.drho, dh: A.dh_lift};
  const idx = bx.map((b, k) => (kt.boxes_near_8S || []).includes(b.id) ? k : -1).filter(k => k >= 0), pk = a => idx.map(k => a[k]);
  const H1d = median(pk(kt.D20_clim_m[0].map((_, k) => kt.D20_clim_m.reduce((s, m) => s + m[k], 0) / kt.D20_clim_m.length))), Nd = median(pk(kt.N_upper_s)), Ht = median(pk(kt.H_m));
  const DATA = {U: median(c.wind.U_equiv_peak_ms), lat: Math.abs(A.lat_deg), H1: H1d, H2: Ht - H1d, drho: 1025 * Nd * Nd * H1d / 9.81, dh: A.dh_lift};
  const SRC = {U: "ERA5: angin setara di puncak musim", lat: "lintang acuan kartu kasus", H1: "GLORYS12: isoterm 20 °C rata-rata", H2: "GLORYS12: kedalaman dasar dikurangi H₁", drho: "GLORYS12: dari N² lapisan atas", dh: "asumsi (tidak ada data langsung)"};
  CIN.forEach(s => { DATA[s.k] = snap(DATA[s.k], s); });
  const P = Object.assign({}, DATA), L = c.coast_length_km;
  document.getElementById("calc-in").innerHTML = CIN.map(s => `<label><span>${s.lab}<small>${SRC[s.k]}</small></span><output id="co-${s.k}"></output><input type="range" id="ci-${s.k}" min="${s.min}" max="${s.max}" step="${s.step}" value="${P[s.k]}"></label>`).join("");
  document.querySelectorAll("#calc-mode button").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll("#calc-mode button").forEach(q => { q.classList.toggle("on", q === b); q.setAttribute("aria-pressed", q === b); });
    const V = b.dataset.mode === "h3" ? H3 : DATA; CIN.forEach(s => { document.getElementById("ci-" + s.k).value = V[s.k]; }); upd();
  }));
  // penampang
  const svg = document.getElementById("xsec");
  svg.innerHTML = `<defs><linearGradient id="xs-cold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F86B3"/><stop offset="1" stop-color="#0D3D5E"/></linearGradient></defs>
    <rect width="640" height="360" fill="#0B2D47"/>
    <path id="xs-cold" fill="url(#xs-cold)"/><path id="xs-warm" fill="#E5735C" opacity=".28"/>
    <rect id="xs-mld" x="100" y="60" width="540" height="10" fill="#fff" opacity=".07"/>
    <path id="xs-tc" fill="none" stroke="#9EDDF0" stroke-width="2.6"/>
    <path id="xs-tc0" fill="none" stroke="#9EDDF0" stroke-width="1.2" stroke-dasharray="5 5" opacity=".5"/>
    <path d="M0,40 H70 L132,360 H0 Z" fill="#20384A"/><path d="M70,60 H640" stroke="#9EDDF0" stroke-width="1.2" opacity=".55"/>
    <g id="xs-wind"></g><g id="xs-ek"></g><g id="xs-up"></g>
    <g id="xs-r" stroke="#B9CBD4" stroke-width="1.3"></g>
    <text x="14" y="28" fill="#B9CBD4" font-size="14" font-weight="600">pantai</text><text x="626" y="28" fill="#B9CBD4" font-size="14" font-weight="600" text-anchor="end">laut lepas</text>
    <text id="xs-tl" fill="#E8F8FD" font-size="13" font-weight="600"></text><text id="xs-ml" fill="#B9CBD4" font-size="12"></text>
    <text x="620" y="110" fill="#F4B8AA" font-size="13" text-anchor="end">air hangat</text><text x="620" y="300" fill="#CDEFFA" font-size="13" text-anchor="end">air dingin</text>`;
  const ref = calcOut(DATA, L);
  function upd() {
    CIN.forEach(s => { P[s.k] = +document.getElementById("ci-" + s.k).value; document.getElementById("co-" + s.k).textContent = fmt(P[s.k], s.step < 1 ? 2 : 0); });
    const o = calcOut(P, L), x0 = 100, sy = 1.05, yb = 60 + P.H1 * sy, dhp = Math.min(P.dh * sy, P.H1 * sy - 6), Rp = Math.max(25, Math.min(520, o.R / 1e3 * 2.2));
    const pts = []; for (let x = x0; x <= 640; x += 8) pts.push([x, yb - dhp * Math.exp(-(x - x0) / Rp)]);
    const line = "M" + pts.map(p => `${p[0]},${p[1].toFixed(1)}`).join(" L");
    document.getElementById("xs-tc").setAttribute("d", line);
    document.getElementById("xs-tc0").setAttribute("d", `M${x0},${yb} H640`);
    document.getElementById("xs-warm").setAttribute("d", `M70,60 H640 V${pts.at(-1)[1].toFixed(1)} ` + pts.slice().reverse().map(p => `L${p[0]},${p[1].toFixed(1)}`).join(" ") + " Z");
    document.getElementById("xs-cold").setAttribute("d", line + " L640,360 L100,360 Z");
    const hp = Math.min(o.h * sy, 260); const ml = document.getElementById("xs-mld"); ml.setAttribute("height", hp.toFixed(1));
    const tl = document.getElementById("xs-tl"); tl.setAttribute("x", x0 + 14); tl.setAttribute("y", (yb - dhp - 10).toFixed(1)); tl.textContent = "termoklin terangkat";
    const mt = document.getElementById("xs-ml"); mt.setAttribute("x", 360); mt.setAttribute("y", (60 + hp + 14).toFixed(1)); mt.textContent = `lapisan campuran h ≈ ${fmt(o.h, 0)} m`;
    // angin sejajar pantai: simbol masuk bidang gambar, besarnya ikut U
    const rw = 8 + P.U * 1.6; document.getElementById("xs-wind").innerHTML = `<circle cx="300" cy="30" r="${rw}" fill="none" stroke="#fff" stroke-width="2"/><path d="M${300 - rw * .6},${30 - rw * .6} L${300 + rw * .6},${30 + rw * .6} M${300 + rw * .6},${30 - rw * .6} L${300 - rw * .6},${30 + rw * .6}" stroke="#fff" stroke-width="2"/><text x="${300 + rw + 10}" y="35" fill="#fff" font-size="13" font-weight="600">angin sejajar pantai, U = ${fmt(P.U, 1)} m/s</text>`;
    // transpor Ekman: panjang panah ikut M, kecepatan aliran ikut M
    const ek = Math.max(40, Math.min(330, 40 + o.M * 38)), dur = Math.max(.35, 2.4 / Math.max(.3, o.M));
    document.getElementById("xs-ek").innerHTML = `<path class="flow" d="M140,76 H${140 + ek}" stroke="#E5735C" stroke-width="4" fill="none" style="animation-duration:${dur}s"/><path d="M${128 + ek},68 L${142 + ek},76 L${128 + ek},84" stroke="#E5735C" stroke-width="4" fill="none"/><text x="${150 + ek}" y="81" fill="#F4B8AA" font-size="12.5" font-weight="600">M = ${fmt(o.M, 2)} m²/s</text>`;
    // aliran naik di pita R: makin cepat w, makin cepat animasinya
    const wd = Math.max(.3, 1.6 / Math.max(.2, o.wE * 86400)), xs = [x0 + Rp * .15, x0 + Rp * .45, x0 + Rp * .8].filter(x => x < 620);
    document.getElementById("xs-up").innerHTML = xs.map(x => `<path class="flow" d="M${x},${Math.min(345, yb + 50)} V${Math.max(90, yb - dhp + 16)}" stroke="#CDEFFA" stroke-width="3" style="animation-duration:${wd}s"/>`).join("");
    document.getElementById("xs-r").innerHTML = `<path d="M${x0},340 H${x0 + Rp} M${x0},333 V347 M${x0 + Rp},333 V347"/><text x="${x0 + Rp / 2}" y="330" fill="#E8F8FD" stroke="none" font-size="12.5" text-anchor="middle">R ≈ ${fmt(o.R / 1e3, 0)} km</text>`;
    // angka besar dengan pembanding data
    document.getElementById("bignums").innerHTML = [
      [fmt(o.T0, 0), "hari", "jeda angin ke SST, T₀", `data: ${fmt(c.wind.lag_median_days, 0)} hari`],
      [fmt(o.R / 1e3, 0), "km", "lebar pita, R", `data: ${fmt(kt.R_8S_km, 0)} km`],
      [fmt(o.wE * 86400, 1), "m/hari", "kecepatan naik, w", `asumsi naik Δh = ${fmt(P.dh, 0)} m`],
      [fmt(o.c1, 2), "m/s", "kecepatan Kelvin, c₁", `data: ${fmt(kt.c1_8S_ms, 2)} m/s`]
    ].map(([v, u, l, d]) => `<div class="bn"><div class="v">${v}<small>${u}</small></div><div class="l">${l}</div><div class="d">${d}</div></div>`).join("");
    const rows = [["Tegangan angin τ = ρₐC_DU²", o.tau, 3, "N/m²"], ["Transpor Ekman M = τ/(ρ₀|f|)", o.M, 2, "m²/s"], ["Gravitasi tereduksi g′ = gΔρ/ρ₀", o.gp, 3, "m/s²"],
      ["Kecepatan Kelvin c₁ = √(g′H₁H₂/(H₁+H₂))", o.c1, 2, "m/s"], ["Radius deformasi R = c₁/|f|", o.R / 1e3, 0, "km"], ["Kecepatan naik w = M/R", o.wE * 86400, 1, "m/hari"],
      ["Jeda angin ke SST T₀ = Δh/w", o.T0, 0, "hari"], ["Lapisan campuran h = 1,7u*/√(N|f|)", o.h, 0, "m"], ["Waktu tempuh Kelvin sepanjang pantai L/c₁", o.transit, 1, "hari"]];
    document.getElementById("calc-out").innerHTML = `<tr><th>Keluaran dan rumus</th><th>Nilai</th></tr>` + rows.map(r => `<tr><td>${r[0]}</td><td class="n">${fmt(r[1], r[2])} ${r[3]}</td></tr>`).join("");
    const Us = Array.from({length: 21}, (_, i) => 2 + i * .5);
    Plotly.react("calc-chart", [
      {x: Us, y: Us.map(u => calcOut(Object.assign({}, P, {U: u}), L).T0), name: "Jeda T₀ (hari)", line: {color: COL.warm, width: 2.6}},
      {x: Us, y: Us.map(u => calcOut(Object.assign({}, P, {U: u}), L).h), name: "Lapisan campuran h (m)", yaxis: "y2", line: {color: COL.deep, width: 2.6}},
      {x: [P.U], y: [o.T0], mode: "markers", marker: {color: COL.warm, size: 12}, showlegend: false, hovertemplate: "U sekarang %{x} m/s: T₀ %{y:.0f} hari<extra></extra>"}],
      lay({xaxis: {title: "Kecepatan angin sejajar pantai U (m/s)"}, yaxis: {title: "T₀ (hari)", rangemode: "tozero"}, yaxis2: {title: "h (m)", overlaying: "y", side: "right", rangemode: "tozero", showgrid: false}, legend: {orientation: "h", y: -.28}, margin: {l: 60, r: 60, t: 10, b: 80}}), PL);
  }
  CIN.forEach(s => document.getElementById("ci-" + s.k).addEventListener("input", upd));
  upd();
  document.getElementById("calc-callout").innerHTML = `<p>${T(`<b>Kenapa rumus dan data berbeda?</b> Dengan nilai dari data, rumus sederhana memberi jeda sekitar ${fmt(ref.T0, 0)} hari, sedangkan data menunjukkan ${fmt(c.wind.lag_median_days, 0)} hari dari awal musim angin, atau ${fmt(c.wind.lag_xcorr_median_days, 0)} hari menurut korelasi tertunda. Rumus ini menganggap termoklin diam sebelum angin bertiup. Di Jawa, [[gelombang Kelvin]] justru menekan termoklin pada Mei–Juni, sehingga angin harus bekerja lebih lama. Model 2 lapis juga memberi c₁ ${fmt(ref.c1, 2)} m/s, lebih kecil dari ${fmt(kt.c1_8S_ms, 2)} m/s dari profil GLORYS, karena stratifikasi di bawah termoklin diabaikan.`, {c})}</p>`;
}
INIT.kalkulator = initCalc;
