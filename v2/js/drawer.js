/* drawer.js: laci profil satu kotak pantai. Dibuka dari peta pantai (tab 1), peta interaktif (tab 2), dan Hovmöller (tab 3). */
async function openBox(k) {
  const bx = (await load("boxes.json")).boxes, h = await load("hovmoller.json"), c = await load("calc.json"), Y = (await load("years.json")).years;
  const b = bx[k], dr = document.getElementById("drawer"); SEL_BOX = k;
  document.getElementById("dr-k").textContent = `Kotak pantai ${k + 1} dari ${bx.length}`;
  document.getElementById("dr-title").textContent = `${b.region}, ${fmt(b.lon_min, 0)}–${fmt(b.lon_max, 0)}° BT`;
  const lag = b.onset_sst != null && b.onset_wind != null ? b.onset_sst - b.onset_wind : null;
  document.getElementById("dr-stats").innerHTML = [
    [doyStr(b.onset_sst), "upwelling mulai"], [doyStr(b.end_sst), "upwelling berakhir"],
    [doyStr(b.onset_wind), "angin tenggara mulai"], [lag == null ? "–" : `${fmt(lag, 0)} hari`, "jeda angin ke SST"],
    [`${fmt(b.peak_dep_C, 1)} °C`, "simpangan SST terdingin"], [`${fmt(b.c1, 2)} m/s`, "c₁ gelombang Kelvin"]
  ].map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join("");
  dr.classList.add("open"); dr.setAttribute("aria-hidden", "false"); document.getElementById("scrim").hidden = false;
  document.getElementById("dr-x").focus();
  const doy = h.doy.map(doyIso);
  Plotly.react("dr-c1", [
    {x: doy, y: h.sst_dep[k], name: "Simpangan SST (°C)", line: {color: COL.cyan, width: 2.2}, hovertemplate: "%{x|%d %b}: %{y:.2f} °C<extra></extra>"},
    {x: doy, y: h.tau_along[k], name: "Angin sejajar pantai (N/m²)", yaxis: "y2", line: {color: "#B9CBD4", width: 1.4, dash: "dot"}, hovertemplate: "%{x|%d %b}: %{y:.3f} N/m²<extra></extra>"}],
    lay({title: {text: "Setahun rata-rata: SST dan angin", font: {size: 13}, x: 0, xanchor: "left"}, margin: {l: 44, r: 62, t: 28, b: 28}, showlegend: false,
      xaxis: {type: "date", tickformat: "%b", dtick: "M2"}, yaxis: {title: "°C"}, yaxis2: {title: "N/m²", overlaying: "y", side: "right", showgrid: false}}, true), PL);
  const D20 = c.kelvin_theory.D20_clim_m.map(m => m[k]);
  Plotly.react("dr-c2", [{x: BLN, y: D20, type: "bar", marker: {color: D20.map(v => rgb(cmap("ramp", 1 - (v - Math.min(...D20)) / (Math.max(...D20) - Math.min(...D20) || 1))))}, hovertemplate: "%{x}: %{y:.0f} m<extra></extra>"}],
    lay({title: {text: "Kedalaman termoklin (isoterm 20 °C)", font: {size: 13}, x: 0, xanchor: "left"}, margin: {l: 44, r: 10, t: 28, b: 28}, yaxis: {title: "m", autorange: "reversed"}}, true), PL);
  Plotly.react("dr-c3", [{x: Y.map(y => y.year), y: Y.map(y => y.onset_doy[k] != null && y.end_doy[k] != null ? y.end_doy[k] - y.onset_doy[k] : null), type: "bar",
      marker: {color: Y.map(y => y.iod === "positif" ? COL.cyan : y.iod === "negatif" ? COL.warm : "#7F9BAA")}, customdata: Y.map(y => `IOD ${y.iod}, mulai ${doyStr(y.onset_doy[k])}`), hovertemplate: "%{x}: %{y:.0f} hari<br>%{customdata}<extra></extra>"}],
    lay({title: {text: "Lama musim per tahun (cyan = IOD+, merah = IOD−)", font: {size: 13}, x: 0, xanchor: "left"}, margin: {l: 44, r: 10, t: 28, b: 28}, yaxis: {title: "hari"}, xaxis: {dtick: 1}}, true), PL);
}
function closeBox() { const dr = document.getElementById("drawer"); dr.classList.remove("open"); dr.setAttribute("aria-hidden", "true"); document.getElementById("scrim").hidden = true; }
document.getElementById("dr-x").addEventListener("click", closeBox);
document.getElementById("scrim").addEventListener("click", closeBox);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeBox(); });
document.getElementById("dr-go").addEventListener("click", () => { closeBox(); showTab("deret"); setTimeout(() => window.setBox && setBox(SEL_BOX), 300); });
