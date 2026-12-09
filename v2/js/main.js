/* main.js: menyalakan dashboard. */
(async () => {
  initHero();
  showTab(location.hash.slice(1) || "ringkasan", false);
  const c = await load("calc.json");
  if (c) document.getElementById("buildinfo").textContent = `Data turunan dibuat ${c.generated}.`;
})();
