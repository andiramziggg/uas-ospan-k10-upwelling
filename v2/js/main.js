/* main.js: menyalakan dashboard. */
(async () => {
  const c = await load("calc.json");
  await load("h8.json");
  fillHeads();
  initHero();
  showTab(location.hash.slice(1) || "ringkasan", false);
  if (c) document.getElementById("buildinfo").textContent = `Data turunan dibuat ${c.generated}.`;
})();
