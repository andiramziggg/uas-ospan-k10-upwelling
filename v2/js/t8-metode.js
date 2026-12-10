/* t8-metode.js: tab 8. Alur data, dataset, langkah, keterbatasan, kamus istilah, dan anggota. */
function domStr(r) {
  const n = v => fmt(+v, Number.isInteger(+v) ? 0 : 1), la = v => +v < 0 ? `${n(-v)}° LS` : (+v > 0 ? `${n(v)}° LU` : "0°");
  return `${n(r.lon_min)}–${n(r.lon_max)}° BT, ${la(r.lat_min)} sampai ${la(r.lat_max)}`;
}
async function initMethods() {
  const c = await load("calc.json"), ds = await load("datasets.json"), h = await load("h8.json");
  // alur data
  const pipe = document.getElementById("pipe"), det = document.getElementById("pipe-detail");
  pipe.innerHTML = NARR.pipeline.map(([t], i) => `<li><button type="button" data-i="${i}" class="${i === 0 ? "on" : ""}"><b>${t}</b></button></li>`).join("");
  const sel = i => { pipe.querySelectorAll("button").forEach(b => b.classList.toggle("on", +b.dataset.i === i)); det.innerHTML = NARR.pipeline[i][1]; };
  pipe.querySelectorAll("button").forEach(b => { b.addEventListener("click", () => sel(+b.dataset.i)); b.addEventListener("mouseenter", () => sel(+b.dataset.i)); });
  sel(0);
  if (ds) document.getElementById("dslist").innerHTML = ds.rows.map(r => `<article class="ds"><div class="ds-h"><span class="ds-k">${r.kode.replace(/_/g, " ")}</span><h4>${r.nama}</h4></div>
      <p class="ds-id">${r.produk}<br><span>${r.dataset_id}</span></p>
      <dl class="ds-m"><div><dt>Variabel</dt><dd>${r.variabel || "–"}</dd></div><div><dt>Versi</dt><dd>${r.versi || "–"}</dd></div>
        <div><dt>Domain</dt><dd>${r.lon_min ? domStr(r) : "indeks iklim"}${r.kedalaman ? ", kedalaman " + r.kedalaman : ""}</dd></div>
        <div><dt>Periode</dt><dd>${r.periode === r.resolusi_waktu ? r.periode : `${r.periode}, ${r.resolusi_waktu}`}</dd></div>
        <div><dt>Diunduh</dt><dd>${r.tanggal_unduh}</dd></div><div><dt>DOI</dt><dd>${r.doi ? `<a href="https://doi.org/${r.doi}" target="_blank" rel="noopener">${r.doi}</a>` : "–"}</dd></div></dl></article>`).join("");
  document.getElementById("steps").innerHTML = NARR.steps.map(s => `<li>${tpl(s, {c, h})}</li>`).join("");
  document.getElementById("limits").innerHTML = NARR.limits.map(s => `<li>${tpl(s, {c, h})}</li>`).join("") + `<li>${NARR.h8.limits.split(". ").slice(1).join(". ")}</li>`;
  document.getElementById("repo").innerHTML = NARR.repo + ` Skenario kesuburan dibuat ulang dengan <code>scripts/h8_predictions.py</code> (sekali, sebelum analisis) lalu <code>scripts/03_h8_klorofil.py</code>.<br><br><b>Kaitan dengan jadwal tugas besar:</b> prediksi awal dikumpulkan sebagai proposal H3; skenario kesuburan adalah skenario tambahan H8; versi yang dinilai dibekukan pada H14.`;
  document.getElementById("teamnote").textContent = NARR.teamnote || "";
  const initials = n => { const w = n.split(" "); return w[0][0] + w[w.length - 1][0]; };
  document.getElementById("team").innerHTML = NARR.team.map(([nama, nim, foto]) =>
    `<li tabindex="0"><span class="ava">${foto ? `<img src="${foto}" alt="Foto ${nama}" width="128" height="128" loading="lazy">` : `<span aria-hidden="true">${initials(nama)}</span>`}</span>` +
    `<b>${nama}</b><small>${nim}</small></li>`).join("");
  // revisi metode dan daftar pustaka
  const RV = NARR.revisi;
  document.getElementById("rev-lead").innerHTML = T(RV.lead, {c, h});
  document.getElementById("rev-tbl").innerHTML = `<thead><tr><th>Parameter</th><th>Versi lama</th><th>Versi sekarang</th><th>Rujukan</th></tr></thead><tbody>` +
    RV.rows.map(r => `<tr>${r.map((x, i) => `<td${i === 0 ? ' class="pk"' : ""}>${T(x, {c, h})}</td>`).join("")}</tr>`).join("") + `</tbody>`;
  document.getElementById("rev-eff").innerHTML = `<thead><tr><th>Hasil</th><th>Versi lama</th><th>Versi sekarang</th></tr></thead><tbody>` +
    RV.effect.map(r => `<tr>${r.map((x, i) => `<td${i === 0 ? ' class="pk"' : ""}>${T(x, {c, h})}</td>`).join("")}</tr>`).join("") + `</tbody>`;
  document.getElementById("rev-note").innerHTML = T(RV.note, {c, h});
  const esc = t => t.replace(/</g, "&lt;").replace(/>/g, "&gt;");
  document.getElementById("refs").innerHTML = NARR.pustaka.map(([t, doi]) =>
    `<li>${t} <a href="https://doi.org/${encodeURI(doi)}" target="_blank" rel="noopener">doi:${esc(doi)}</a></li>`).join("");
  // kamus yang bisa dicari
  const gl = document.getElementById("glosslist");
  gl.innerHTML = NARR.gloss.map(g => `<div data-s="${(g[1] + " " + g[2]).toLowerCase()}"><dt>${g[1]}</dt><dd>${tpl(g[2], {c})}</dd></div>`).join("");
  document.getElementById("gloss-q").addEventListener("input", e => { const q = e.target.value.trim().toLowerCase(); gl.querySelectorAll("div").forEach(d => { d.hidden = q && !d.dataset.s.includes(q); }); });
}
INIT.metode = initMethods;
