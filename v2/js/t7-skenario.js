/* t7-skenario.js: tab 7. Skenario kesuburan (skenario tambahan buatan kelompok): kapan perairan paling subur (klorofil-a). Data: data/derived/h8.json */
async function initH8() {
  const h = await load("h8.json"), c = await load("calc.json"); const ctx = {c, h};
  if (!h) { document.getElementById("h8-q").textContent = "File data/derived/h8.json belum ada. Jalankan scripts/03_h8_klorofil.py."; return; }
  const N = NARR.h8;
  document.getElementById("h8-q").innerHTML = T(N.q, ctx);
  document.getElementById("h8-mech").innerHTML = T(N.mech, ctx);
  document.getElementById("h8-kkp").innerHTML = `<p>${T(N.kkp, ctx)}</p>`;
  document.getElementById("h8-limit").innerHTML = T(N.limits, ctx);
  // kalender kesuburan: strip harian per wilayah
  const regs = Object.entries(h.regions), VW = 1000, L = 150, PR = 12, RH = 46, top = 26, PW = VW - L - PR, VH = top + regs.length * RH + 8;
  const x = d => L + (d - 1) / 365 * PW;
  let mode = "ratio";
  const draw = () => {
    let s = `<svg viewBox="0 0 ${VW} ${VH}" role="img" aria-label="Kalender kesuburan per wilayah">`;
    [1, 32, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335].forEach((d, i) => { s += `<text class="mlab" x="${x(d) + 4}" y="${top - 10}">${BLN[i]}</text>`; });
    regs.forEach(([n, r], i) => {
      const y0 = top + i * RH, hh = RH - 14;
      s += `<text class="rlab" x="0" y="${y0 + 16}">${n}</text><text class="rsub" x="0" y="${y0 + 31}">puncak ${doyStr(r.peak)}, ×${fmt(r.peak_ratio, 1)}</text>`;
      r.curve.forEach((v, d) => { const val = mode === "ratio" ? Math.log10(v) : Math.log10(v * r.peak_mg / r.peak_ratio); const t = mode === "ratio" ? (val + .15) / .6 : (val + 1.2) / 1.3;
        s += `<rect x="${x(d + 1).toFixed(2)}" y="${y0}" width="${(PW / 365 + .4).toFixed(2)}" height="${hh}" fill="${rgb(cmap("chl", t))}"><title>${n}, ${doyStr(d + 1)}: ${mode === "ratio" ? "×" + fmt(v, 2) + " median" : fmt(v * r.peak_mg / r.peak_ratio, 2) + " mg/m³"}</title></rect>`; });
      const ks = r.boxes.map(b => +b.slice(1) - 100), so = median(ks.map(k => h.boxes.sst_on[k])), se = median(ks.map(k => h.boxes.sst_end[k]));
      s += `<rect class="sstwin" x="${x(so)}" y="${y0 - 2}" width="${x(se) - x(so)}" height="${hh + 4}" rx="4"><title>Musim air dingin (SST): ${doyStr(so)} sampai ${doyStr(se)}</title></rect><circle class="pk" cx="${x(r.peak)}" cy="${y0 + hh / 2}" r="4"><title>Puncak klorofil ${doyStr(r.peak)}</title></circle>`;
    });
    s += `</svg><div class="cal-legend"><span><i class="lg-chl"></i>${mode === "ratio" ? "klorofil dibanding median tahunan: hijau tua rendah, kuning tinggi" : "klorofil-a, mg/m³ (skala log)"}</span><span><i class="lg-sst"></i>musim air dingin (SST)</span><span><i class="lg-pk"></i>puncak klorofil</span></div>`;
    document.getElementById("h8-cal").innerHTML = s;
  };
  document.querySelectorAll("#h8-mode button").forEach(b => b.addEventListener("click", () => { mode = b.dataset.mode; document.querySelectorAll("#h8-mode button").forEach(q => { q.classList.toggle("on", q === b); q.setAttribute("aria-pressed", q === b); }); draw(); }));
  draw();
  // kartu temuan dengan grafik mini
  const R = regs.map(([n, r]) => [n.replace("Jawa Timur-Bali", "Jatim–Bali"), r]);
  const bars = (vals, unit, d = 0, ref = null, refLab = "") => { const mx = Math.max(...vals.map(v => v[1]), ref || 0) * 1.12, Lw = 74, W = 240, rh = 13, xx = v => Lw + v / mx * (W - Lw - 30);
    return `<svg viewBox="0 0 ${W} ${vals.length * rh + (ref ? 24 : 6)}" role="img">${vals.map(([n, v], i) => `<text class="ml" x="${Lw - 6}" y="${i * rh + 10}" text-anchor="end">${n}</text><rect class="lb" x="${Lw}" y="${i * rh + 2}" width="${Math.max(1, xx(v) - Lw)}" height="9" rx="2"><title>${n}: ${fmt(v, d)} ${unit}</title></rect><text class="mv" x="${xx(v) + 4}" y="${i * rh + 10}">${fmt(v, d)}</text>`).join("")}${ref ? `<line class="t0" x1="${xx(ref)}" x2="${xx(ref)}" y1="-2" y2="${vals.length * rh + 2}"/><text class="mx" x="${xx(ref)}" y="${vals.length * rh + 16}" text-anchor="middle">${refLab}</text>` : ""}</svg>`; };
  const pred = Object.fromEntries(h.compare.map(q => [q.key, q]));
  const comp = h.composite_iod, ks = ["negatif", "netral", "positif"].filter(k => comp[k] != null), mxi = Math.max(...ks.map(k => comp[k])) * 1.15;
  const iodSvg = `<svg viewBox="0 0 240 92" role="img">${ks.map((k, i) => { const bw = 52, gap = (240 - 3 * bw) / 4, x0 = gap + i * (bw + gap), yy = 72 - comp[k] / mxi * 62; return `<rect class="ib ${k}" x="${x0}" y="${yy}" width="${bw}" height="${72 - yy}" rx="3"><title>IOD ${k}: ×${fmt(comp[k], 2)}</title></rect><text class="mv" x="${x0 + bw / 2}" y="${yy - 5}" text-anchor="middle">×${fmt(comp[k], 1)}</text><text class="ml" x="${x0 + bw / 2}" y="88" text-anchor="middle">IOD ${k === "netral" ? "netral" : k === "positif" ? "+" : "−"}</text>`; }).join("")}<line class="base" x1="0" x2="240" y1="72" y2="72"/></svg>`;
  const diverge = vals => { const mx = Math.max(...vals.map(v => Math.abs(v[1]))) * 1.25, Lw = 74, W = 240, rh = 13, mid = Lw + (W - Lw) / 2, half = (W - Lw) / 2 - 22, xx = v => mid + v / mx * half;
    return `<svg viewBox="0 0 ${W} ${vals.length * rh + 24}" role="img" aria-label="Selisih hari puncak klorofil terhadap SST terdingin">${vals.map(([n, v], i) => `<text class="ml" x="${Lw - 6}" y="${i * rh + 10}" text-anchor="end">${n}</text><rect class="lb" x="${Math.min(mid, xx(v))}" y="${i * rh + 2}" width="${Math.max(1.5, Math.abs(xx(v) - mid))}" height="9" rx="2"><title>${n}: ${v > 0 ? "+" : ""}${fmt(v, 0)} hari</title></rect><text class="mv" x="${v >= 0 ? xx(v) + 4 : xx(v) - 4}" y="${i * rh + 10}" text-anchor="${v >= 0 ? "start" : "end"}">${v > 0 ? "+" : ""}${fmt(v, 0)}</text>`).join("")}<line class="t0" x1="${mid}" x2="${mid}" y1="-2" y2="${vals.length * rh + 2}"/><text class="mx" x="${mid}" y="${vals.length * rh + 16}" text-anchor="middle">0 = bersamaan dengan SST terdingin (hari)</text></svg>`; };
  const viz = {peak: diverge(R.map(([n, r]) => [n, r.lag_peak])), mag: bars(R.map(([n, r]) => [n, r.peak_mg]), "mg/m³", 2),
    dur: bars(R.map(([n, r]) => [n, r.dur]), "hari", 0), iod: iodSvg};
  document.getElementById("h8-finds").innerHTML = N.finds.map(f => `<article class="find find-${f.k}"><div class="mini">${viz[f.k]}</div><h3>${f.t}</h3><p>${T(f.s, ctx)}</p></article>`).join("");
  // prediksi vs data
  document.getElementById("h8-lock").innerHTML = `Prediksi dikunci di <code>data/derived/h8_predictions.json</code> (${h.pred_created}) sebelum klorofil dianalisis. ${h.locked_note.split(". ").slice(1).join(". ")}`;
  const fv = (q, v) => typeof v === "string" ? v : `${fmt(v, q.unit === "kali" || q.key === "r_dmi" ? 2 : 0)}${q.unit && q.unit !== "kali" ? " " + q.unit : q.unit === "kali" ? "×" : ""}`;
  document.getElementById("h8-pred").innerHTML = h.compare.map(q => `<div class="h8p${q.known ? " known" : ""}"><b>${q.label}</b><span class="chip ${q.ok ? "cocok" : "meleset"}">${q.ok ? "Cocok" : "Meleset"}</span>
    <span class="v">Prediksi <strong>${fv(q, q.pred)}</strong>${q.tol != null ? ` (±${fmt(q.tol, q.unit === "kali" || q.key === "r_dmi" ? 2 : 0)})` : ""}, data <strong>${fv(q, q.obs)}</strong>${q.known ? ", sudah diketahui sebelumnya" : ""}</span><span class="why">${q.why}</span></div>`).join("");
  // klorofil musim timur per tahun terhadap DMI
  const Y = h.years;
  Plotly.newPlot("h8-year", [{x: Y.map(y => y.dmi_son), y: Y.map(y => y.jjaso_ratio), text: Y.map(y => y.year), mode: "markers+text", textposition: "top center", textfont: {size: 11, color: COL.mut},
      marker: {size: 13, color: Y.map(y => y.iod === "positif" ? COL.deep : y.iod === "negatif" ? COL.warm : COL.grey), line: {color: "#fff", width: 1.5}}, hovertemplate: "%{text}: DMI %{x:.2f}, klorofil ×%{y:.2f}<extra></extra>"}],
    lay({xaxis: {title: "DMI September–November"}, yaxis: {title: "Klorofil Jun–Okt (× rata-rata)", type: "log", tickvals: [.4, .5, .7, 1, 1.5, 2, 3], ticktext: ["0,4", "0,5", "0,7", "1", "1,5", "2", "3"]}, margin: {l: 64, r: 15, t: 10, b: 50}, showlegend: false,
      shapes: [{type: "line", xref: "paper", x0: 0, x1: 1, y0: 1, y1: 1, line: {color: COL.grey, dash: "dot", width: 1}}]}), PL);
  document.getElementById("h8-yearnote").innerHTML = `Biru = tahun IOD positif, merah = IOD negatif, abu-abu = netral. Korelasi r = ${fmt(h.r_dmi_son, 2)} (DMI Sep–Nov) dan ${fmt(h.r_dmi_jja, 2)} (DMI Jun–Agu), 10 tahun.`;
}
INIT.skenario = initH8;
