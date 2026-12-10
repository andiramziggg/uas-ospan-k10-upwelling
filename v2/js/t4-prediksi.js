/* t4-prediksi.js: tab 4. Uji prediksi awal: prediksi yang dikunci sebelum analisis dibanding hasil data. Cocok = selisih paling besar 15%. */
function predStatus(r) {
  if (typeof r.pred !== "number" || typeof r.obs !== "number") { const w = v => String(v).split(/[ ,(]+/).slice(0, 2).join(" "); return w(r.pred) === w(r.obs) ? "cocok" : "meleset"; }
  return (r.pred ? Math.abs(r.obs - r.pred) / Math.abs(r.pred) : 0) <= .15 ? "cocok" : "meleset";
}
async function initPred() {
  const c = await load("calc.json"), ctx = {c}, st = c.compare.map(predStatus), n = c.compare.length, nOk = st.filter(v => v === "cocok").length;
  // cincin skor: satu ruas per besaran
  const R = 88, cx = 110, cy = 110, gap = .05, seg = 2 * Math.PI / n;
  const arc = (a0, a1) => { const p = a => [cx + R * Math.sin(a), cy - R * Math.cos(a)]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0.toFixed(1)},${y0.toFixed(1)} A${R},${R} 0 0 1 ${x1.toFixed(1)},${y1.toFixed(1)}`; };
  document.getElementById("score-ring").innerHTML = c.compare.map((r, i) => `<path class="ring-seg" d="${arc(i * seg + gap, (i + 1) * seg - gap)}" stroke="${st[i] === "cocok" ? "#5FAE6E" : "#E5735C"}" stroke-width="16" fill="none" stroke-linecap="round" style="animation-delay:${i * 60}ms"><title>${r.label}: ${st[i]}</title></path>`).join("") +
    `<text x="110" y="112" text-anchor="middle" font-family="Spectral" font-size="58" font-weight="300" fill="#fff">${nOk}/${n}</text><text x="110" y="140" text-anchor="middle" font-size="13" fill="#8DAFC0">tebakan cocok</text>`;
  const pct = r => typeof r.pred === "number" && typeof r.obs === "number" && r.pred ? 100 * (r.obs - r.pred) / Math.abs(r.pred) : null;
  const top = c.compare.filter((r, i) => st[i] === "meleset" && pct(r) != null).sort((a, b) => Math.abs(pct(b)) - Math.abs(pct(a))).slice(0, 3)
    .map(r => `${r.label.split(" (")[0].replace(/ sepanjang pantai| teramati/g, "").replace(/^./, ch => ch.toLowerCase())} (${pct(r) > 0 ? "+" : ""}${fmt(pct(r), 0)}%)`);
  document.getElementById("score-txt").innerHTML = `Dari ${n} besaran dalam prediksi awal, yang dikunci sebelum data diolah, <b>${nOk} cocok</b> dengan data (selisih paling besar 15%). Yang paling meleset: ${top.slice(0, -1).join(", ")}, dan ${top.at(-1)}. Bagian yang meleset justru menunjukkan proses yang tidak ada di rumus sederhana.`;
  const flt = document.getElementById("pred-filter");
  flt.innerHTML = [["semua", `Semua (${n})`], ["cocok", `Cocok (${nOk})`], ["meleset", `Meleset (${n - nOk})`]].map(([k, l], i) => `<button type="button" data-f="${k}" class="${i ? "" : "on"}">${l}</button>`).join("");
  flt.querySelectorAll("button").forEach(b => b.addEventListener("click", () => { flt.querySelectorAll("button").forEach(q => q.classList.toggle("on", q === b));
    document.querySelectorAll("#predlist .pr").forEach(a => { a.hidden = b.dataset.f !== "semua" && !a.classList.contains(b.dataset.f); }); document.getElementById("predlist").scrollIntoView({behavior: "smooth", block: "start"}); }));
  document.getElementById("pred-lead").innerHTML = NARR.predlead;
  document.getElementById("predlist").innerHTML = c.compare.map((r, i) => {
    const num = typeof r.pred === "number" && typeof r.obs === "number";
    const d = r.unit === "N/m²" ? 3 : (r.unit === "m/s" || r.unit === "m²/s" ? 2 : (r.unit === "°C" ? 1 : 0));
    const f = v => typeof v === "number" ? fmt(v, d) : (v ?? "–");
    let viz;
    if (num) { const a = Math.abs(r.pred), b = Math.abs(r.obs), mx = Math.max(a, b) * 1.12 || 1, pa = 100 * a / mx, pb = 100 * b / mx;
      viz = `<div class="db" aria-hidden="true"><span class="db-line" style="left:${Math.min(pa, pb)}%;width:${Math.abs(pb - pa)}%"></span><span class="db-p" style="left:${pa}%"></span><span class="db-o" style="left:${pb}%"></span></div>
        <div class="db-v"><span>○ Prediksi <b>${f(r.pred)} ${r.unit}</b></span><span>● Data <b>${f(r.obs)} ${r.unit}</b></span><span class="db-d">${pct(r) > 0 ? "+" : ""}${fmt(pct(r), 0)}%</span></div>`; }
    else viz = `<div class="db-v" style="margin-top:12px"><span>○ Prediksi <b>${f(r.pred)}</b></span><span>● Data <b>${f(r.obs)}</b></span></div>`;
    return `<article class="pr ${st[i]}"><div class="pr-h"><h4>${r.label}</h4><span class="chip ${st[i]}">${st[i] === "cocok" ? "Cocok" : "Meleset"}</span></div>${viz}
      <p class="pr-s">${T(NARR.predshort[r.key] || "", ctx)}</p>
      <details class="pr-more"><summary>Penjelasan lengkap</summary><p>${T(NARR.pred[r.key] || "", ctx)}</p><p class="note">Sumber: ${r.src}</p></details></article>`;
  }).join("");
}
INIT.prediksi = initPred;
