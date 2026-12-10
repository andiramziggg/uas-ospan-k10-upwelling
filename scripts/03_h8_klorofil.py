"""Skenario H8: kapan perairan pantai selatan paling subur (klorofil-a), berapa lama, dan pengaruh IOD.

Masukan : data/interim/box_daily_chl.csv (GlobColour L4, mg/m3, per kotak pantai),
          data/derived/boxes.json, calc.json, years.json, h8_predictions.json (prediksi terkunci)
Keluaran: data/derived/h8.json (dibaca tab 7 dashboard)

Definisi (sama dengan kajian utama):
  - klimatologi harian 2015-2024 per kotak, dihaluskan 7 hari, dalam log10;
  - "subur" = klorofil >= 1,5 kali median tahunan kotak itu selama >= 14 hari berturut-turut (dicari sejak 1 April);
  - puncak = hari dengan klorofil klimatologi tertinggi (dihaluskan 15 hari) antara 1 April dan 31 Desember.
Jalankan: python scripts/03_h8_klorofil.py
"""
import json, math
from pathlib import Path

import numpy as np
import pandas as pd
from scipy import stats

REPO = Path(__file__).resolve().parents[1]
INT, DER = REPO / "data" / "interim", REPO / "data" / "derived"
NB, SMOOTH, MINRUN, SEARCH = 25, 7, 14, (91, 334)   # 14 hari: Herdiyeni dkk. (2026); versi lama 10 hari
COLS = [f"b{100 + k}" for k in range(NB)]
CHL_RATIO = math.log10(1.5)
DOYS = np.arange(1, 366)


def clean(o):
    if isinstance(o, dict): return {str(k): clean(v) for k, v in o.items()}
    if isinstance(o, (list, tuple)): return [clean(v) for v in o]
    if isinstance(o, np.ndarray): return clean(o.tolist())
    if isinstance(o, (np.floating, float)): return None if not np.isfinite(o) else round(float(o), 4)
    if isinstance(o, np.integer): return int(o)
    return o


def doy365(idx):
    d = idx.dayofyear.values.copy(); d[(idx.is_leap_year) & (d > 59)] -= 1; return d


def clim_doy(df, win):
    c = df.groupby(doy365(df.index)).mean().reindex(range(1, 366))
    big = pd.concat([c.iloc[-30:], c, c.iloc[:30]]).rolling(win, center=True, min_periods=1).mean()
    return big.iloc[30:-30]


def runs(m):
    out, s = [], None
    for i, v in enumerate(m):
        if v and s is None: s = i
        if not v and s is not None: out.append((s, i - 1)); s = None
    if s is not None: out.append((s, len(m) - 1))
    return out


def onset_end(v, doys, thr):
    v = np.asarray(v, float); m = (v >= thr) & np.isfinite(v)
    rr = [(a, b) for a, b in runs(m) if b - a + 1 >= MINRUN and SEARCH[0] <= doys[a] <= SEARCH[1]]
    if not rr: return np.nan, np.nan
    a0 = rr[0][0]; end = max(b for a, b in runs(m) if b - a + 1 >= MINRUN and a >= a0)
    return float(doys[a0]), float(doys[end])


chl = pd.read_csv(INT / "box_daily_chl.csv", index_col=0, parse_dates=True)
chl = chl[~chl.index.duplicated()].asfreq("D").interpolate(limit=5, limit_area="inside")
boxes = json.load(open(DER / "boxes.json"))["boxes"]
calc = json.load(open(DER / "calc.json"))
years = json.load(open(DER / "years.json"))["years"]
pred = json.load(open(DER / "h8_predictions.json"))
YEARS = [y["year"] for y in years]

lc = np.log10(chl.clip(lower=1e-3))
lc_s = lc.rolling(SMOOTH, center=True, min_periods=3).mean()
lc_clim = clim_doy(lc, SMOOTH)
lc_clim15 = clim_doy(lc, 15)
lref = lc_clim.median()                                   # median tahunan (log10) per kotak
ratio_clim = 10 ** (lc_clim - lref)                       # kali median tahunan
ratio15 = 10 ** (lc_clim15 - lref)

on = np.full(NB, np.nan); en = np.full(NB, np.nan); pk = np.full(NB, np.nan); pr = np.full(NB, np.nan); pmg = np.full(NB, np.nan)
for k, c in enumerate(COLS):
    on[k], en[k] = onset_end((lc_clim[c] - lref[c]).values, DOYS, CHL_RATIO)
    seg = ratio15[c].loc[91:365]
    pk[k] = float(seg.idxmax()); pr[k] = float(seg.max()); pmg[k] = float(10 ** lc_clim15[c].loc[int(pk[k])])
sst_on = np.array([b["onset_sst"] if b["onset_sst"] is not None else np.nan for b in boxes], float)
sst_en = np.array([b["end_sst"] if b["end_sst"] is not None else np.nan for b in boxes], float)
sst_pk = np.array(calc["onset"]["peak_doy"], float)

# per tahun: awal/akhir subur per kotak, dan rata-rata Jun-Okt (geometrik) per kotak
yr_on = np.full((len(YEARS), NB), np.nan); yr_en = np.full((len(YEARS), NB), np.nan); jjaso = np.full((len(YEARS), NB), np.nan)
for i, y in enumerate(YEARS):
    s = lc_s[lc_s.index.year == y]; dy = doy365(s.index)
    for k, c in enumerate(COLS):
        yr_on[i, k], yr_en[i, k] = onset_end((s[c] - lref[c]).values, dy, CHL_RATIO)
    m = lc[(lc.index.year == y) & (lc.index.month >= 6) & (lc.index.month <= 10)]
    jjaso[i] = m.mean().values
jj_anom = jjaso - np.nanmean(jjaso, axis=0)               # log10, per kotak
coast_anom = np.nanmean(jj_anom, axis=1)                  # rata-rata 25 kotak
coast_mg = 10 ** np.nanmean(jjaso, axis=1)

REG = {}
for b in boxes:
    REG.setdefault(b["region"], []).append(b["k"])
regions = {}
for n, ks in REG.items():
    ks = np.array(ks)
    regions[n] = {"boxes": [COLS[k] for k in ks],
                  "on": np.nanmedian(on[ks]), "end": np.nanmedian(en[ks]), "peak": np.nanmedian(pk[ks]),
                  "peak_ratio": np.nanmedian(pr[ks]), "peak_mg": np.nanmedian(pmg[ks]),
                  "dur": np.nanmedian(en[ks] - on[ks]), "sst_dur": np.nanmedian(sst_en[ks] - sst_on[ks]),
                  "lag_on": np.nanmedian(on[ks] - sst_on[ks]), "lag_peak": np.nanmedian(pk[ks] - sst_pk[ks]),
                  "curve": np.nanmedian(ratio15.iloc[:, ks].values, axis=1),
                  "yr_dur": [np.nanmedian(yr_en[i, ks] - yr_on[i, ks]) if np.isfinite(yr_on[i, ks]).any() else None for i in range(len(YEARS))],
                  "yr_anom": [float(10 ** np.nanmean(jj_anom[i, ks])) for i in range(len(YEARS))]}

iod = [y["iod"] for y in years]
comp = {g: float(10 ** np.nanmean([coast_anom[i] for i in range(len(YEARS)) if iod[i] == g])) for g in ["negatif", "netral", "positif"] if g in iod}
dmi = np.array([y["dmi_son"] for y in years]); dmij = np.array([y["dmi_jja"] for y in years])
r_son = stats.pearsonr(dmi, coast_anom); r_jja = stats.pearsonr(dmij, coast_anom)
peak_region = max(regions, key=lambda n: regions[n]["peak_mg"])

obs = {"peak_lag": float(np.nanmedian(pk - sst_pk)), "peak_ratio": float(np.nanmedian(pr)), "peak_region": peak_region,
       "season_short": float(np.nanmedian((sst_en - sst_on) - (en - on))), "iod_ratio": comp.get("positif", np.nan) / comp.get("negatif", np.nan),
       "r_dmi": float(r_son[0]), "onset_lag": float(np.nanmedian(on - sst_on))}
compare = []
for it in pred["items"]:
    o = obs[it["key"]]
    if isinstance(it["pred"], str): ok = it["pred"] == o
    else: ok = abs(o - it["pred"]) <= it["tol"]
    compare.append(dict(it, obs=o, ok=bool(ok)))

out = {"settings": {"ratio": 1.5, "minrun_days": MINRUN, "minrun_days_old": 10, "smooth_days": SMOOTH, "peak_smooth_days": 15, "season_months": "Jun-Okt"},
       "boxes": {"on": on, "end": en, "peak": pk, "peak_ratio": pr, "peak_mg": pmg, "lon": [b["lon_min"] for b in boxes],
                 "sst_on": sst_on, "sst_end": sst_en, "sst_peak": sst_pk},
       "regions": regions, "peak_region": peak_region,
       "years": [{"year": y, "iod": iod[i], "enso": years[i]["enso"], "dmi_son": dmi[i], "dmi_jja": dmij[i],
                  "jjaso_mg": coast_mg[i], "jjaso_ratio": float(10 ** coast_anom[i]),
                  "dur": float(np.nanmedian(yr_en[i] - yr_on[i])) if np.isfinite(yr_on[i]).any() else None} for i, y in enumerate(YEARS)],
       "composite_iod": comp, "r_dmi_son": r_son[0], "p_dmi_son": r_son[1], "r_dmi_jja": r_jja[0], "p_dmi_jja": r_jja[1],
       "prop": None, "compare": compare, "obs": obs,
       "pred_created": pred["created"], "locked_note": pred["locked_note"]}
# Uji sensitivitas ambang subur (klimatologi per kotak). Ambang relatif terhadap median mengikuti pendekatan
# fenologi fitoplankton Siegel dkk. (2002) dan Racault dkk. (2012), yang memakai median + 5%; faktor 1,5 dipakai
# di sini supaya hanya kenaikan yang jelas dihitung. Ambang 2 x RMS April-Juni (Horii dkk., 2023) ikut diuji.
sens = {}
for key, fac in [("f105", 1.05), ("f150", 1.5), ("f200", 2.0)]:
    o = np.array([onset_end((lc_clim[c] - lref[c]).values, DOYS, math.log10(fac))[0] for c in COLS])
    sens[key] = {"factor": fac, "onset_median": float(np.nanmedian(o)), "n_empty": int(np.isnan(o).sum()),
                 "onset_lag_median": float(np.nanmedian(o - sst_on))}
amj = chl[chl.index.month.isin([4, 5, 6])]
thr_h = np.array([2 * np.sqrt(np.nanmean(amj[c].values ** 2)) for c in COLS])
chl_clim_lin = clim_doy(chl, SMOOTH)
o = np.array([onset_end(np.log10(chl_clim_lin[c].values), DOYS, math.log10(thr_h[k]))[0] for k, c in enumerate(COLS)])
sens["horii_2rms"] = {"thr_mg_box": thr_h, "thr_mg_java": float(np.mean(thr_h[6:15])), "onset_median": float(np.nanmedian(o)),
                      "n_empty": int(np.isnan(o).sum()), "empty_boxes": [COLS[k] for k in range(NB) if np.isnan(o[k])]}
out["sensitivity"] = sens
out["n_empty"] = int(np.isnan(on).sum())
# laju rambat awal subur sepanjang pantai (sama dengan cara SST)
dist_e = np.array([b["dist_from_east_km"] for b in boxes]); okm = np.isfinite(on)
rg = stats.linregress(dist_e[okm], on[okm]); out["prop"] = {"speed_km_day": 1 / rg.slope, "r2": rg.rvalue ** 2, "n": int(okm.sum()), "direction": "ke barat" if rg.slope > 0 else "ke timur"}
with open(DER / "h8.json", "w", encoding="utf-8") as fh:
    json.dump(clean(out), fh, ensure_ascii=False, separators=(",", ":"))
print("tulis h8.json")
for c in compare: print(f"  {c['key']:13s} prediksi {c['pred']!s:16s} data {c['obs']!s:22s} {'cocok' if c['ok'] else 'meleset'}")
for n, r in regions.items(): print(f"  {n:16s} subur {r['on']:.0f}-{r['end']:.0f} puncak {r['peak']:.0f} x{r['peak_ratio']:.2f} {r['peak_mg']:.2f} mg/m3")
print("  IOD", comp, "r_son", round(r_son[0], 2), "p", round(r_son[1], 3), "r_jja", round(r_jja[0], 2))
