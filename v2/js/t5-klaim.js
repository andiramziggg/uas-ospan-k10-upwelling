/* t5-klaim.js: tab 5. Uji klaim "upwelling serentak begitu angin tenggara datang". */
async function initClaim() {
  const c = await load("calc.json"), bx = (await load("boxes.json")).boxes, yr = (await load("years.json")).years, ctx = {c};
  const st = document.getElementById("stamp"); st.textContent = c.claim.verdict.toUpperCase(); st.classList.remove("drop"); void st.offsetWidth; st.classList.add("drop");
  document.getElementById("verdict").innerHTML = T(NARR.verdict[c.claim.verdict] || "", ctx);
  document.getElementById("evidence").innerHTML = c.claim.evidence.map(e => { const t = NARR.evidence[e.text_key];
    return `<article class="ev"><h4><span>${e.ok ? "✗" : "✓"}</span>${t.t}</h4><p>${T(t.s + (t.s2 || ""), ctx)}</p><small>${e.ok ? "Bertentangan dengan klaim." : "Tidak bertentangan dengan klaim."}</small></article>`; }).join("");
  const x = bx.map(b => b.dist_from_west_km), on = bx.map(b => b.onset_sst), wo = bx.map(b => b.onset_wind), Lt = Math.max(...x), pr = c.onset.sst_prop, cK = c.kelvin_theory.c1_8S_km_day;
  const tr = [
    {x, y: on.map(d => d ? doyIso(d) : null), mode: "markers", name: "Awal upwelling (SST)", marker: {color: COL.deep, size: 9}, text: bx.map(b => `${b.region} ${fmt(b.lon_min, 0)}° BT`), hovertemplate: "%{text}: %{y|%d %b}<extra></extra>"},
    {x, y: wo.map(d => d ? doyIso(d) : null), mode: "markers", name: "Awal angin tenggara", marker: {color: COL.grey, size: 9, symbol: "triangle-up"}, text: bx.map(b => `${b.region} ${fmt(b.lon_min, 0)}° BT`), hovertemplate: "%{text}: %{y|%d %b}<extra></extra>"}];
  if (pr) tr.push({x: [0, Lt], y: [0, Lt].map(v => doyIso(pr.intercept + pr.slope * (Lt - v))), mode: "lines", name: `Regresi (${fmt(pr.speed_km_day, 0)} km/hari ke barat)`, line: {color: COL.deep, width: 2}});
  if (on[0] && cK) tr.push({x: [0, Lt], y: [doyIso(on[0]), doyIso(on[0] + Lt / cK)], mode: "lines", name: `Kalau dibawa Kelvin (${fmt(cK, 0)} km/hari ke timur)`, line: {color: COL.warm, dash: "dash", width: 2}});
  Plotly.newPlot("claimchart", tr, lay({xaxis: {title: "Jarak dari ujung barat (km): kiri Sumatra, kanan NTT"}, yaxis: {title: "Tanggal", type: "date", tickformat: "%d %b"}, legend: {orientation: "h", y: -.32}, margin: {l: 64, r: 15, t: 10, b: 100}}), PL);
  document.getElementById("claimnote").innerHTML = tpl(NARR.claimnote, ctx);
  const comp = c.interannual.composite_iod, cls = ["negatif", "netral", "positif"].filter(k => comp.duration_mean_days[k] != null);
  Plotly.newPlot("iodchart", [{x: cls.map(k => "IOD " + k), y: cls.map(k => comp.duration_mean_days[k]), type: "bar", marker: {color: cls.map(k => k === "positif" ? COL.deep : k === "negatif" ? "#E5A492" : COL.grey)}, text: cls.map(k => fmt(comp.duration_mean_days[k], 0) + " hari"), textposition: "outside", cliponaxis: false, hovertemplate: "%{x}: %{y:.0f} hari<extra></extra>"}],
    lay({yaxis: {title: "Rata-rata lama musim (hari)"}, showlegend: false, margin: {l: 64, r: 15, t: 34, b: 40}}), PL);
  const pill = (t, k) => `<span class="pill ${k}">${t}</span>`;
  document.getElementById("yeartab").innerHTML = `<tr><th>Tahun</th><th>IOD (DMI Sep–Nov)</th><th>ENSO (ONI Sep–Nov)</th><th>Mulai rata-rata</th><th>Akhir rata-rata</th><th>Lama</th><th>Anomali SST Jun–Okt</th><th>Laju rambat</th></tr>` +
    yr.map(r => `<tr><td><b>${r.year}</b></td><td>${pill(r.iod, r.iod)} ${fmt(r.dmi_son, 2)}</td><td>${pill(r.enso, r.enso.split(" ")[0])} ${fmt(r.oni_son, 2)}</td><td class="n">${doyStr(r.onset_mean_doy)}</td><td class="n">${doyStr(r.end_mean_doy)}</td><td class="n">${fmt(r.duration_mean_days, 0)} hari</td><td class="n">${r.sst_anom_JJASO_C > 0 ? "+" : ""}${fmt(r.sst_anom_JJASO_C, 2)} °C</td><td class="n">${fmt(r.speed_km_day, 0)} km/hari</td></tr>`).join("");
}
INIT.klaim = initClaim;
