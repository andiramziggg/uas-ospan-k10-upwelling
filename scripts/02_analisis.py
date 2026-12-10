"""Langkah 2: analisis Kelompok 10 dari data/interim, menulis JSON untuk dashboard.

Masukan : data/interim/*  (hasil scripts/01_reduksi_data.py)
          RAW/D7_ERA5/era5_monthly_flux_stress_2015_2024.nc, RAW/D10_INDEKS/indeks_iklim_bulanan.csv
          ../data/data_sources.csv, data/derived/b1_predictions.json, data/derived/kotak_pantai_k10.nc
          (opsional) RAW/D7_ERA5/daily_uv_6h/*.nc  angin harian ERA5
Keluaran: data/derived/calc.json, boxes.json, hovmoller.json, kelvin.json, profiles.json,
          years.json, map_<lapisan>.json, datasets.json
Jalankan: python scripts/02_analisis.py [RAW]
"""
import json, math, sys, warnings
from pathlib import Path
import numpy as np, pandas as pd, xarray as xr
from scipy import linalg, signal, stats

warnings.filterwarnings("ignore", category=RuntimeWarning)
REPO = Path(__file__).resolve().parents[1]
RAW = Path(sys.argv[1]) if len(sys.argv) > 1 else (REPO.parent / "data" / "raw")
INT, DER = REPO / "data" / "interim", REPO / "data" / "derived"
DER.mkdir(parents=True, exist_ok=True)

NB = 25
COLS = [f"b{100 + k}" for k in range(NB)]
LONC = [100.5 + k for k in range(NB)]
RHO0, RHOA, CD, OMEGA, G = 1025.0, 1.22, 1.2e-3, 7.2921e-5, 9.81
# Ambang awal upwelling: persentil ke-25 simpangan SST harian tiap kotak (2015-2024).
# Herdiyeni dkk. (2026) memakai persentil ke-25 anomali SST (sekitar -1 C) sebagai batas bawah
# deteksi upwelling di selatan Jawa; di sini diterapkan per kotak supaya kotak dengan amplitudo
# musiman kecil (Sumatra) tetap punya ambang yang setara.
THR_PCT = 25
THR_SENS_PCT = [20, 25, 30]      # uji sensitivitas persentil (per kotak)
THR_OLD = -0.5                   # ambang tetap versi lama, disimpan sebagai pembanding
# Durasi minimal 14 hari: Herdiyeni dkk. (2026) memakai jendela dua minggu dan merujuk skala waktu
# event upwelling 2-4 minggu di selatan Jawa.
MINRUN = 14
MINRUN_OLD = 10
SMOOTH = 7                       # rata-rata bergerak 7 hari
CHL_RATIO = math.log10(1.5)      # klorofil: 1,5 kali median tahunan klimatologi
SEARCH = (91, 334)               # cari awal musim antara 1 April dan 30 November
REGIONS = {"Sumatra": (100, 104), "Jawa Barat": (105, 108), "Jawa Tengah": (109, 111),
           "Jawa Timur-Bali": (112, 115), "NTB": (116, 118), "NTT": (119, 124)}


# ---------------------------------------------------------------- utilitas
def clean(o):
    if isinstance(o, dict):
        return {str(k): clean(v) for k, v in o.items()}
    if isinstance(o, (list, tuple)):
        return [clean(v) for v in o]
    if isinstance(o, np.ndarray):
        return clean(o.tolist())
    if isinstance(o, (np.floating, float)):
        return None if not np.isfinite(o) else round(float(o), 4)
    if isinstance(o, np.integer):
        return int(o)
    return o


def jsave(name, obj):
    with open(DER / name, "w", encoding="utf-8") as fh:
        json.dump(clean(obj), fh, ensure_ascii=False, separators=(",", ":"))
    print(f"  tulis {name} ({(DER / name).stat().st_size / 1e3:.0f} kB)")


def doy365(idx):
    d = idx.dayofyear.values.copy()
    d[(idx.is_leap_year) & (d > 59)] -= 1
    return d


def read_box(name):
    f = INT / f"box_daily_{name}.csv"
    if not f.exists():
        return None
    d = pd.read_csv(f, index_col=0, parse_dates=True)
    d = d[~d.index.duplicated()].asfreq("D")
    return d.interpolate(limit=5, limit_area="inside")


def clim_doy(df):
    c = df.groupby(doy365(df.index)).mean()
    c = c.reindex(range(1, 366))
    big = pd.concat([c.iloc[-30:], c, c.iloc[:30]])
    big = big.rolling(SMOOTH, center=True, min_periods=1).mean()
    return big.iloc[30:-30]


def runs(mask):
    out, start = [], None
    for i, v in enumerate(mask):
        if v and start is None:
            start = i
        if not v and start is not None:
            out.append((start, i - 1)); start = None
    if start is not None:
        out.append((start, len(mask) - 1))
    return out


def onset_end(values, doys, below=True, thr=THR_OLD, minrun=None):
    """values: deret harian satu tahun (sudah dihaluskan); kembalikan (awal, akhir) DOY."""
    MINRUN_ = MINRUN if minrun is None else minrun
    v = np.asarray(values, float)
    m = (v <= thr) if below else (v >= thr)
    m &= np.isfinite(v)
    rr = [(a, b) for a, b in runs(m) if b - a + 1 >= MINRUN_ and SEARCH[0] <= doys[a] <= SEARCH[1]]
    if not rr:
        return np.nan, np.nan
    a0 = rr[0][0]
    # akhir musim = ujung periode dingin terakhir (>= MINRUN hari); jeda hangat singkat di tengah musim tidak mengakhiri musim
    end = max(b for a, b in runs(m) if b - a + 1 >= MINRUN_ and a >= a0)
    return float(doys[a0]), float(doys[end])


def hav(lat1, lon1, lat2, lon2):
    p1, p2 = np.radians(lat1), np.radians(lat2)
    dphi, dl = p2 - p1, np.radians(lon2 - lon1)
    a = np.sin(dphi / 2) ** 2 + np.cos(p1) * np.cos(p2) * np.sin(dl / 2) ** 2
    return 6371.0 * 2 * np.arcsin(np.sqrt(a))


def regress(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float)
    ok = np.isfinite(x) & np.isfinite(y)
    if ok.sum() < 4:
        return None
    r = stats.linregress(x[ok], y[ok])
    return {"slope": r.slope, "intercept": r.intercept, "r2": r.rvalue ** 2, "p": r.pvalue,
            "n": int(ok.sum()), "slope_se": r.stderr}


# ---------------------------------------------------------------- 1. geometri kotak
print("1. Geometri kotak pantai")
BOX = xr.open_dataarray(DER / "kotak_pantai_k10.nc")
lat, lon, bm = BOX.latitude.values, BOX.longitude.values, BOX.values
geo = []
for k in range(NB):
    r, c = np.where(bm == k)
    clat, clon = float(lat[r].mean()), float(lon[c].mean())
    # garis pantai = tepi utara kotak per kolom; tangen dari kotak k-1..k+1
    rr, cc = np.where(np.isin(bm, [k - 1, k, k + 1]))
    cols = np.unique(cc)
    edge = np.array([lat[rr[cc == j]].max() for j in cols])
    slope = np.polyfit(lon[cols], edge, 1)[0]          # derajat lintang per derajat bujur
    ex, ey = math.cos(math.radians(clat)), slope       # vektor tangen ke timur (km relatif)
    nrm = math.hypot(ex, ey); ex, ey = ex / nrm, ey / nrm
    geo.append({"k": k, "id": COLS[k], "lon_c": LONC[k], "clat": clat, "clon": clon,
                "coast_lat": float(edge[(lon[cols] >= 100 + k) & (lon[cols] < 101 + k)].max()),
                "npix": int(r.size), "tx": -ex, "ty": -ey,   # arah sejajar pantai yang memicu upwelling (ke barat)
                "f": 2 * OMEGA * math.sin(math.radians(clat)),
                "lat_min": float(lat[r].min()), "lat_max": float(lat[r].max()),
                "lon_min": 100.0 + k, "lon_max": 101.0 + k})
d = [0.0]
for k in range(NB - 2, -1, -1):
    d.insert(0, d[0] + float(hav(geo[k]["clat"], geo[k]["clon"], geo[k + 1]["clat"], geo[k + 1]["clon"])))
for k in range(NB):
    geo[k]["dist_from_east_km"] = d[k]
    geo[k]["dist_from_west_km"] = d[0] - d[k]
    geo[k]["region"] = next(n for n, (a, b) in REGIONS.items() if a <= 100 + k <= b)
DIST_E = np.array([g["dist_from_east_km"] for g in geo])
DIST_W = np.array([g["dist_from_west_km"] for g in geo])
COAST_KM = float(DIST_E[0])

calc = {"settings": {"thr_pct": THR_PCT, "thr_C_old": THR_OLD, "thr_sens_pct": THR_SENS_PCT,
                     "minrun_days": MINRUN, "minrun_days_old": MINRUN_OLD, "smooth_days": SMOOTH,
                     "chl_ratio": 10 ** CHL_RATIO, "search_doy": SEARCH, "coast_band_km": 100},
        "coast_length_km": COAST_KM}

# ---------------------------------------------------------------- 2. SST dan klorofil: awal/akhir musim
print("2. Awal dan akhir upwelling dari SST dan klorofil")
sst = read_box("sst")
YEARS = sorted(set(sst.index.year))
calc["years"] = YEARS
sst_s = sst.rolling(SMOOTH, center=True, min_periods=3).mean()
sst_clim = clim_doy(sst)
ref = sst_clim.mean()                                   # rata-rata tahunan klimatologi per kotak
dep = sst_s - ref                                       # simpangan dari rata-rata tahunan
dep_clim = sst_clim - ref
DOYS = np.arange(1, 366)


def onsets_for(dep_df, dep_clim_df, thr, below=True, minrun=None):
    """thr: satu angka untuk semua kotak, atau array 25 nilai (ambang per kotak)."""
    th = np.broadcast_to(np.asarray(thr, float), (NB,))
    clim_on = np.full((NB, 2), np.nan)
    for k, c in enumerate(COLS):
        clim_on[k] = onset_end(dep_clim_df[c].values, DOYS, below, th[k], minrun)
    yr = np.full((len(YEARS), NB, 2), np.nan)
    for i, y in enumerate(YEARS):
        s = dep_df[dep_df.index.year == y]
        dy = doy365(s.index)
        for k, c in enumerate(COLS):
            yr[i, k] = onset_end(s[c].values, dy, below, th[k], minrun)
    return clim_on, yr


def thr_box(pct):
    return np.array([np.nanpercentile(dep[c].values, pct) for c in COLS])


THR_BOX = thr_box(THR_PCT)
calc["settings"].update({"thr_C_box": THR_BOX, "thr_C_median": float(np.median(THR_BOX)),
                         "thr_C_pooled": float(np.nanpercentile(dep[COLS].values.ravel(), THR_PCT)),
                         "thr_C": float(np.median(THR_BOX))})   # thr_C dipertahankan untuk template lama
sst_on_clim, sst_on_yr = onsets_for(dep, dep_clim, THR_BOX)
sst_on_clim_old, sst_on_yr_old = onsets_for(dep, dep_clim, THR_OLD, minrun=MINRUN_OLD)
sens = {}
for key, t in [(f"p{q}", thr_box(q)) for q in THR_SENS_PCT] + [("fixed_-0.5", THR_OLD)]:
    co, yo = onsets_for(dep, dep_clim, t)
    rg = regress(DIST_E, co[:, 0])
    sens[key] = {"onset_clim": co[:, 0], "end_clim": co[:, 1], "thr_C_median": float(np.median(np.broadcast_to(t, (NB,)))),
                    "speed_km_day": (1 / rg["slope"]) if rg and rg["slope"] != 0 else None,
                    "r2": rg["r2"] if rg else None,
                    "spread_days": float(np.nanmax(co[:, 0]) - np.nanmin(co[:, 0]))}

chl = read_box("chl")
chl_on_clim = chl_on_yr = None
if chl is not None:
    lc = np.log10(chl.clip(lower=1e-3))
    lc_s = lc.rolling(SMOOTH, center=True, min_periods=3).mean()
    lc_clim = clim_doy(lc)
    lref = lc_clim.median()
    chl_on_clim, chl_on_yr = onsets_for(lc_s - lref, lc_clim - lref, CHL_RATIO, below=False)
    chl_dep_clim = lc_clim - lref
else:
    chl_dep_clim = None


def prop(on):
    rg = regress(DIST_E, on)
    if not rg:
        return None
    rg["speed_km_day"] = 1 / rg["slope"] if rg["slope"] else None
    # galat baku laju dari propagasi galat: d(1/b) = db / b^2
    rg["speed_se_km_day"] = rg["slope_se"] / rg["slope"] ** 2 if rg["slope"] else None
    rg["direction"] = "ke barat" if rg["slope"] > 0 else "ke timur"
    return rg


calc["onset"] = {
    "sst_clim_doy": sst_on_clim[:, 0], "sst_clim_end_doy": sst_on_clim[:, 1],
    "sst_prop": prop(sst_on_clim[:, 0]), "sst_end_prop": prop(sst_on_clim[:, 1]),
    "sst_spread_days": float(np.nanmax(sst_on_clim[:, 0]) - np.nanmin(sst_on_clim[:, 0])),
    "first_box": COLS[int(np.nanargmin(sst_on_clim[:, 0]))] if np.isfinite(sst_on_clim[:, 0]).any() else None,
    "last_box": COLS[int(np.nanargmax(sst_on_clim[:, 0]))] if np.isfinite(sst_on_clim[:, 0]).any() else None,
    "n_boxes_with_onset": int(np.isfinite(sst_on_clim[:, 0]).sum()),
    "sensitivity": sens,
    "yearly_speed_km_day": [ (prop(sst_on_yr[i, :, 0]) or {}).get("speed_km_day") for i in range(len(YEARS))],
    "yearly_spread_days": [float(np.nanmax(sst_on_yr[i, :, 0]) - np.nanmin(sst_on_yr[i, :, 0]))
                           if np.isfinite(sst_on_yr[i, :, 0]).sum() > 1 else None for i in range(len(YEARS))],
    "peak_dep_C": dep_clim.min().values, "peak_doy": dep_clim.idxmin().values,
    # versi lama (ambang tetap -0,5 C, minimal 10 hari) sebagai pembanding
    "sst_clim_doy_old": sst_on_clim_old[:, 0], "sst_clim_end_doy_old": sst_on_clim_old[:, 1],
    "sst_spread_days_old": float(np.nanmax(sst_on_clim_old[:, 0]) - np.nanmin(sst_on_clim_old[:, 0])),
    "sst_prop_old": prop(sst_on_clim_old[:, 0]), "sst_end_prop_old": prop(sst_on_clim_old[:, 1]),
    "n_box_years_without_onset": int((~np.isfinite(sst_on_yr[:, :, 0])).sum()),
    "n_box_years_without_onset_old": int((~np.isfinite(sst_on_yr_old[:, :, 0])).sum()),
}
print("   kotak  THR_k(C)  awal_lama awal_baru  akhir_lama akhir_baru")
for k in range(NB):
    print(f"   {COLS[k]}  {THR_BOX[k]:7.2f}  {sst_on_clim_old[k,0]:8.0f} {sst_on_clim[k,0]:9.0f}  {sst_on_clim_old[k,1]:9.0f} {sst_on_clim[k,1]:10.0f}")
print("   kotak tanpa awal (klim):", [COLS[k] for k in range(NB) if not np.isfinite(sst_on_clim[k, 0])],
      "| per tahun:", {int(y): [COLS[k] for k in range(NB) if not np.isfinite(sst_on_yr[i, k, 0])] for i, y in enumerate(YEARS)})
print(f"   ambang median {np.median(THR_BOX):.2f} C, gabungan semua kotak {calc['settings']['thr_C_pooled']:.2f} C")
if chl_on_clim is not None:
    calc["onset"].update({"chl_clim_doy": chl_on_clim[:, 0], "chl_clim_end_doy": chl_on_clim[:, 1],
                          "chl_prop": prop(chl_on_clim[:, 0]),
                          "chl_minus_sst_days": np.nanmedian(chl_on_clim[:, 0] - sst_on_clim[:, 0])})

reg = {}
for n, (a, b) in REGIONS.items():
    ks = [k for k in range(NB) if a <= 100 + k <= b]
    reg[n] = {"boxes": [COLS[k] for k in ks],
              "onset_doy": float(np.nanmedian(sst_on_clim[ks, 0])) if np.isfinite(sst_on_clim[ks, 0]).any() else None,
              "end_doy": float(np.nanmedian(sst_on_clim[ks, 1])) if np.isfinite(sst_on_clim[ks, 1]).any() else None,
              "peak_dep_C": float(np.nanmin(dep_clim[[COLS[k] for k in ks]].values)),
              "onset_chl_doy": (float(np.nanmedian(chl_on_clim[ks, 0])) if chl_on_clim is not None
                                and np.isfinite(chl_on_clim[ks, 0]).any() else None),
              "onset_doy_old": float(np.nanmedian(sst_on_clim_old[ks, 0])),
              "end_doy_old": float(np.nanmedian(sst_on_clim_old[ks, 1]))}
    reg[n]["duration_days"] = (reg[n]["end_doy"] - reg[n]["onset_doy"]) if reg[n]["end_doy"] and reg[n]["onset_doy"] else None
calc["regions"] = reg

# ---------------------------------------------------------------- 3. angin ERA5 (bulanan; harian jika ada)
print("3. Angin dan fluks ERA5")
era = xr.open_dataset(RAW / "D7_ERA5" / "era5_monthly_flux_stress_2015_2024.nc")
era = era.rename({"valid_time": "time"}) if "valid_time" in era.dims else era
era = era.drop_vars([v for v in ("expver", "number") if v in era.variables])
bg = BOX.reindex(latitude=era.latitude.values, longitude=era.longitude.values, method="nearest", tolerance=0.13)
bg = np.nan_to_num(bg.values, nan=-1).astype(int)
mon = {}
for v in ["ewss", "nsss", "ssr", "str", "slhf", "sshf"]:
    a = (era[v].values / 86400.0).reshape(era.sizes["time"], -1)
    mon[v] = np.stack([np.nanmean(a[:, bg.ravel() == k], axis=1) if (bg == k).any() else np.full(a.shape[0], np.nan)
                       for k in range(NB)], axis=1)
tmon = pd.to_datetime(era["time"].values).to_period("M").to_timestamp()
tx = np.array([g["tx"] for g in geo]); ty = np.array([g["ty"] for g in geo])
tau_al = mon["ewss"] * tx + mon["nsss"] * ty                    # N m-2, positif = memicu upwelling
qnet = mon["ssr"] + mon["str"] + mon["slhf"] + mon["sshf"]     # W m-2, positif = laut menerima panas
tau_mag = np.hypot(mon["ewss"], mon["nsss"])
fk = np.array([g["f"] for g in geo])
M_ek = tau_al / (RHO0 * np.abs(fk))
dfm = lambda a: pd.DataFrame(a, index=tmon, columns=COLS)
tau_al_c = dfm(tau_al).groupby(tmon.month).mean()
qnet_c = dfm(qnet).groupby(tmon.month).mean()


def monthly_to_daily(c):
    mid = np.array([15, 45, 74, 105, 135, 166, 196, 227, 258, 288, 319, 349])
    x = np.concatenate([mid - 365, mid, mid + 365])
    out = {}
    for col in c.columns:
        y = np.tile(c[col].values, 3)
        out[col] = np.interp(DOYS, x, y)
    return pd.DataFrame(out, index=DOYS)


tau_al_daily = monthly_to_daily(tau_al_c)
wind_source = "ERA5 bulanan (interpolasi ke harian)"
uvf = sorted((RAW / "D7_ERA5" / "daily_uv_6h").glob("era5_daily_uv_*.nc"))
if uvf:
    uv = xr.open_mfdataset(uvf, combine="by_coords")
    bgu = BOX.reindex(latitude=uv.latitude.values, longitude=uv.longitude.values, method="nearest", tolerance=0.13)
    bgu = np.nan_to_num(bgu.values, nan=-1).astype(int)
    U = uv.u10.values.reshape(uv.sizes["time"], -1); V = uv.v10.values.reshape(uv.sizes["time"], -1)
    ub = np.stack([np.nanmean(U[:, bgu.ravel() == k], 1) for k in range(NB)], 1)
    vb = np.stack([np.nanmean(V[:, bgu.ravel() == k], 1) for k in range(NB)], 1)
    sp = np.hypot(ub, vb)
    tau_d = pd.DataFrame(RHOA * CD * sp * (ub * tx + vb * ty), index=pd.to_datetime(uv.time.values), columns=COLS)
    tau_al_daily = clim_doy(tau_d)
    step_h = uv.attrs.get("input_step_hours", None)
    step_txt = "per jam" if step_h is not None and float(step_h) <= 1.01 else "6-jaman"
    wind_source = f"ERA5 {step_txt}, rata-rata harian, rumus bulk"
# Awal musim angin: Spring Transition Index (Bograd dkk., 2009) = hari ketika indeks upwelling
# kumulatif (CUI, jumlah tau sejajar pantai sejak 1 Januari) mencapai minimum, yaitu hari setelah
# tau pemicu upwelling mulai dominan. Akhir musim angin (END) = hari CUI maksimum.
CUI = tau_al_daily.cumsum()
wind_on = np.array([float(CUI[c].idxmin()) for c in COLS])
wind_end = np.array([float(CUI[c].idxmax()) for c in COLS])
early = [COLS[k] for k in range(NB) if wind_on[k] <= 15]
if early:
    print("   PERHATIAN: STI <= DOY 15 (tau sudah positif sejak awal tahun) di", early)
# metode lama: tau >= 50% puncak musiman selama 10 hari, disimpan sebagai pembanding
wind_on_old = np.full(NB, np.nan)
for k, c in enumerate(COLS):
    s_ = tau_al_daily[c].values
    wind_on_old[k], _ = onset_end(-s_, DOYS, below=True, thr=-0.5 * np.nanmax(s_), minrun=MINRUN_OLD)

# Jeda dengan korelasi tertunda (Chen dkk., 2015): korelasi tau klimatologi harian dengan pendinginan
# (-simpangan SST) yang digeser 0-90 hari secara melingkar; jeda = geseran dengan korelasi maksimum.
# Chen dkk. (2015) memakai jeda 0-20 hari untuk sinyal intramusiman; di sini yang diukur siklus
# musiman (periode 365 hari), sehingga jendela diperlebar sampai 90 hari (seperempat periode).
XLAGS = np.arange(0, 91)
lag_x = np.full(NB, np.nan); r_x = np.full(NB, np.nan)
for k, c in enumerate(COLS):
    xw = tau_al_daily[c].values; yc = -dep_clim[c].values
    rr_ = [np.corrcoef(xw, np.roll(yc, -L))[0, 1] for L in XLAGS]
    lag_x[k] = XLAGS[int(np.nanargmax(rr_))]; r_x[k] = float(np.nanmax(rr_))

_lag = sst_on_clim[:, 0] - wind_on
_lag_old = sst_on_clim_old[:, 0] - wind_on_old
rbox = lambda a: {n: float(np.nanmedian(a[[COLS.index(b) for b in r["boxes"]]])) for n, r in calc["regions"].items()}
calc["wind"] = {"source": wind_source, "onset_doy": wind_on, "end_doy": wind_end, "onset_prop": prop(wind_on),
                "tau_along_peak_Nm2": np.nanmax(tau_al_daily.values, axis=0),
                "M_ekman_peak_m2s": np.nanmax(tau_al_daily.values, axis=0) / (RHO0 * np.abs(fk)),
                "lag_sst_minus_wind_days": _lag, "lag_median_days": float(np.nanmedian(_lag)),
                "lag_by_region": rbox(_lag), "onset_by_region": rbox(wind_on), "end_by_region": rbox(wind_end),
                "U_equiv_peak_ms": np.sqrt(np.nanmax(tau_al_daily.values, axis=0) / (RHOA * CD)),
                "qnet_clim_Wm2": qnet_c.values,
                "onset_definition": "titik minimum indeks upwelling kumulatif (Bograd dkk., 2009)",
                "onset_spread_days": float(np.nanmax(wind_on) - np.nanmin(wind_on)),
                "lag_xcorr_days": lag_x, "lag_xcorr_r": r_x, "lag_xcorr_median_days": float(np.nanmedian(lag_x)),
                "lag_xcorr_by_region": rbox(lag_x), "lag_xcorr_window_days": [0, 90],
                # versi lama sebagai pembanding
                "onset_doy_halfpeak_old": wind_on_old, "lag_median_days_old": float(np.nanmedian(_lag_old)),
                "lag_by_region_old": rbox(_lag_old),
                "onset_definition_old": "tegangan angin sejajar pantai >= 50% puncak musiman, 10 hari berturut-turut"}
print("   kotak  STI  END  STI_lama  jeda_baru  jeda_lama  jeda_xcorr (r)")
for k in range(NB):
    print(f"   {COLS[k]} {wind_on[k]:4.0f} {wind_end[k]:4.0f} {wind_on_old[k]:8.0f} {_lag[k]:9.0f} {_lag_old[k]:10.0f} {lag_x[k]:8.0f} ({r_x[k]:.2f})")

# ---------------------------------------------------------------- 4. profil GLORYS: N2, c1, R, D20
print("4. Profil GLORYS: N2, c1, R")
import gsw
prof = xr.open_dataset(INT / "box_profiles_ts.nc")
z = prof.depth.values
ann_T = prof.thetao.mean("time").values; ann_S = prof.so.mean("time").values
c1 = np.full(NB, np.nan); Hk = np.full(NB, np.nan); Nup = np.full(NB, np.nan)
prof_out = {"depth": z[z <= 500], "T": [], "N2": [], "boxes": COLS}


def mode1(T, S, la, lo):
    ok = np.isfinite(T) & np.isfinite(S)
    if ok.sum() < 8:
        return np.nan, np.nan, None, np.nan
    zz, TT, SS = z[ok], T[ok], S[ok]
    p = gsw.p_from_z(-zz, la)
    SA = gsw.SA_from_SP(SS, p, lo, la); CT = gsw.CT_from_pt(SA, TT)
    N2, pm = gsw.Nsquared(SA, CT, p, la)
    zm = -gsw.z_from_p(pm, la)
    H = float(zz[-1])
    dz = 10.0
    zg = np.arange(dz, H, dz)
    n2 = np.clip(np.interp(zg, zm, N2), 1e-7, None)
    n = zg.size
    A = (np.diag(2 * np.ones(n)) - np.diag(np.ones(n - 1), 1) - np.diag(np.ones(n - 1), -1)) / dz ** 2
    lam = linalg.eigh(A, np.diag(n2), eigvals_only=True, subset_by_index=[0, 0])[0]
    nup = math.sqrt(np.nanmean(np.clip(np.interp(np.arange(10, 160, 10), zm, N2), 0, None)))
    return 1 / math.sqrt(lam), H, (zm, N2), nup


for k in range(NB):
    c1[k], Hk[k], n2, Nup[k] = mode1(ann_T[:, k], ann_S[:, k], geo[k]["clat"], geo[k]["clon"])
    prof_out["T"].append(ann_T[z <= 500, k])
    prof_out["N2"].append(np.interp(z[z <= 500], n2[0], n2[1]) if n2 else [None] * int((z <= 500).sum()))


def d20(T):
    ok = np.isfinite(T)
    t, zz = T[ok], z[ok]
    i = np.where((t[:-1] >= 20) & (t[1:] < 20))[0]
    if not i.size:
        return np.nan
    i = i[0]
    return zz[i] + (20 - t[i]) * (zz[i + 1] - zz[i]) / (t[i + 1] - t[i])


mT = prof.thetao.groupby("time.month").mean().values      # (12, z, box)
D20 = np.array([[d20(mT[m, :, k]) for k in range(NB)] for m in range(12)])
f8 = 2 * OMEGA * math.sin(math.radians(-8.0))
near8 = [k for k in range(NB) if -8.6 <= geo[k]["coast_lat"] <= -7.4]
calc["kelvin_theory"] = {"c1_ms": c1, "H_m": Hk, "R_km": c1 / abs(f8) / 1e3,
                         "boxes_near_8S": [COLS[k] for k in near8],
                         "c1_8S_ms": float(np.nanmean(c1[near8])), "c1_8S_min": float(np.nanmin(c1[near8])),
                         "c1_8S_max": float(np.nanmax(c1[near8])),
                         "R_8S_km": float(np.nanmean(c1[near8]) / abs(f8) / 1e3), "f_8S": f8,
                         "c1_8S_km_day": float(np.nanmean(c1[near8]) * 86.4),
                         "transit_days": COAST_KM / (float(np.nanmean(c1[near8])) * 86.4),
                         "D20_clim_m": D20, "N_upper_s": Nup}
prof_out["D20"] = D20
# kedalaman isoterm 20 C per wilayah: April (awal angin tenggara) vs Juni dan Agustus
calc["kelvin_theory"]["D20_region_m"] = {n: {"apr": float(np.nanmedian(D20[3, [COLS.index(b) for b in r["boxes"]]])),
                                            "jun": float(np.nanmedian(D20[5, [COLS.index(b) for b in r["boxes"]]])),
                                            "aug": float(np.nanmedian(D20[7, [COLS.index(b) for b in r["boxes"]]]))}
                                         for n, r in calc["regions"].items()}

# ---------------------------------------------------------------- 5. SLA: sinyal Kelvin teramati
print("5. SLA: rambat sinyal Kelvin")
sla = read_box("sla"); eq = None
if (INT / "eq_daily_sla.csv").exists():
    eq = pd.read_csv(INT / "eq_daily_sla.csv", index_col=0, parse_dates=True).asfreq("D").interpolate(limit=5)
path = pd.concat([eq, sla], axis=1) if eq is not None else sla.copy()
pnames = list(path.columns)
plon = [80.5 + i for i in range(20)] if eq is not None else []
plat = [0.0] * len(plon)
plon += [g["clon"] for g in geo]; plat += [g["clat"] for g in geo]
pdist = [0.0]
for i in range(1, len(plon)):
    pdist.append(pdist[-1] + float(hav(plat[i - 1], plon[i - 1], plat[i], plon[i])))
pdist = np.array(pdist)
pa = path - clim_doy(path).reindex(doy365(path.index)).values      # anomali terhadap klimatologi harian
# Band-pass Butterworth orde 4, 20-90 hari (pita intramusiman gelombang Kelvin; Iskandar dkk., 2005;
# Pujiana & McPhaden, 2020), dijalankan maju-mundur (sosfiltfilt) supaya tidak ada geseran fase.
# Celah kecil diisi interpolasi linear sebelum disaring.
SOS = signal.butter(4, [1 / 90, 1 / 20], btype="bandpass", fs=1.0, output="sos")
pa_f = pa.interpolate(limit_direction="both")
hp = pd.DataFrame(signal.sosfiltfilt(SOS, pa_f.values, axis=0), index=pa.index, columns=pa.columns)
hp_old = pa - pa.rolling(121, center=True, min_periods=30).mean()      # metode lama, untuk pembanding
hp_old = hp_old.rolling(5, center=True, min_periods=2).mean()
refc = pnames[len(plon) - NB - 10] if eq is not None else pnames[0]
lags = np.arange(-20, 41)


def ac1(x):
    x = np.asarray(x, float); x = x[np.isfinite(x)]
    return float(np.corrcoef(x[:-1], x[1:])[0, 1])


def lagcorr(H):
    out = []
    for c in pnames:
        cc = [H[refc].corr(H[c].shift(-L)) for L in lags]
        out.append((lags[int(np.nanargmax(cc))], float(np.nanmax(cc))))
    return np.array([b[0] for b in out], float), np.array([b[1] for b in out])


blag, bcor = lagcorr(hp)
# Signifikansi dengan jumlah data efektif (Bretherton dkk., 1999, pers. 31):
# N_eff = N (1 - r1 r2) / (1 + r1 r2), r1 dan r2 = autokorelasi lag-1 kedua deret.
# Catatan: lag dipilih dari korelasi maksimum, jadi nilai p ini sedikit optimistis.
r1 = ac1(hp[refc].values)
n_eff = np.full(len(pnames), np.nan); pval = np.full(len(pnames), np.nan); npair = np.zeros(len(pnames), int)
for j, c in enumerate(pnames):
    pair = pd.concat([hp[refc], hp[c].shift(-int(blag[j]))], axis=1).dropna()
    N = len(pair); npair[j] = N
    r2_ = ac1(hp[c].values)
    ne = N * (1 - r1 * r2_) / (1 + r1 * r2_)
    n_eff[j] = ne
    if ne > 3 and abs(bcor[j]) < 1:
        t = bcor[j] * math.sqrt((ne - 2) / (1 - bcor[j] ** 2))
        pval[j] = 2 * stats.t.sf(abs(t), ne - 2)
    else:
        pval[j] = 0.0 if abs(bcor[j]) >= 1 else np.nan
iref = pnames.index(refc)
use = (np.arange(len(pnames)) >= iref) & (pval < 0.05)
rg = regress(blag[use], pdist[use])
blag_o, bcor_o = lagcorr(hp_old)
use_o = (np.arange(len(pnames)) >= iref) & (bcor_o > 0.3)
rg_o = regress(blag_o[use_o], pdist[use_o])
print(f"   band-pass 20-90 hari: {int(use.sum())} titik dipakai, N_eff median {np.nanmedian(n_eff):.0f}")
calc["kelvin_obs"] = {"ref_point": refc, "lag_days": blag, "max_corr": bcor, "path_dist_km": pdist,
                      "speed_km_day": rg["slope"] if rg else None, "speed_ms": (rg["slope"] / 86.4) if rg else None,
                      "r2": rg["r2"] if rg else None, "n": rg["n"] if rg else 0,
                      "speed_se_km_day": rg["slope_se"] if rg else None,
                      "p_values": pval, "n_eff": n_eff, "n_pairs": npair, "n_used": int(use.sum()),
                      "filter": "Butterworth band-pass orde 4, 20-90 hari, sosfiltfilt",
                      "method": "korelasi tertunda SLA band-pass 20–90 hari (Butterworth orde 4), titik dipakai bila p < 0,05 dengan N efektif",
                      # versi lama sebagai pembanding
                      "speed_km_day_old": rg_o["slope"] if rg_o else None, "r2_old": rg_o["r2"] if rg_o else None,
                      "n_old": rg_o["n"] if rg_o else 0,
                      "method_old": "anomali harian dikurangi rata-rata bergerak 121 hari, dihaluskan 5 hari; titik dipakai bila r > 0,3"}
kelvin_json = {"names": pnames, "lon": plon, "lat": plat, "dist_km": pdist, "n_eq": len(plon) - NB,
               "time": [t.strftime("%Y-%m-%d") for t in hp.index], "sla_hp_cm": (hp.values * 100).round(1).T}

# ---------------------------------------------------------------- 6. lapisan campuran
print("6. Lapisan campuran")
mld = read_box("mld")
mld_c = mld.groupby(mld.index.month).mean()
pre = mld_c.loc[[1, 2, 3]].mean(); peak = mld_c.loc[[6, 7, 8, 9]].mean()
ustar = np.sqrt(np.maximum(tau_mag, 0) / RHO0)
us_c = dfm(ustar).groupby(tmon.month).mean()
h_prt = 1.7 * us_c.loc[[6, 7, 8, 9]].mean().values / np.sqrt(Nup * np.abs(fk))
calc["mld"] = {"pre_JFM_m": pre.values, "season_JJAS_m": peak.values, "deepening_m": (peak - pre).values,
               "deepening_median_m": float(np.nanmedian((peak - pre).values)),
               "season_median_m": float(np.nanmedian(peak.values)),
               "prt_JJAS_m": h_prt, "prt_median_m": float(np.nanmedian(h_prt)),
               "ustar_JJAS_ms": us_c.loc[[6, 7, 8, 9]].mean().values, "N_upper_s": Nup}

# ---------------------------------------------------------------- 7. IOD dan ENSO
print("7. Variasi antartahun, IOD dan ENSO")
idx = pd.read_csv(RAW / "D10_INDEKS" / "indeks_iklim_bulanan.csv", parse_dates=["time"]).set_index("time")
yrs = []
ia = (sst_s - sst_clim.reindex(doy365(sst_s.index)).values)     # anomali antartahun harian
for i, y in enumerate(YEARS):
    son = idx.loc[f"{y}-09-01":f"{y}-11-01"]
    jja = idx.loc[f"{y}-06-01":f"{y}-08-01"]
    dmi = round(float(son["dmi"].mean()), 2); oni = round(float(son["oni"].mean()), 2)   # dibulatkan 2 desimal sebelum diklasifikasi
    on, en = sst_on_yr[i, :, 0], sst_on_yr[i, :, 1]
    s = ia[(ia.index.year == y) & (ia.index.month >= 6) & (ia.index.month <= 10)]
    yrs.append({"year": y, "dmi_son": dmi, "oni_son": oni, "dmi_jja": float(jja["dmi"].mean()),
                "iod": "positif" if dmi >= 0.4 else ("negatif" if dmi <= -0.4 else "netral"),
                "enso": "El Nino" if oni >= 0.5 else ("La Nina" if oni <= -0.5 else "netral"),
                "onset_mean_doy": float(np.nanmean(on)), "end_mean_doy": float(np.nanmean(en)),
                "duration_mean_days": float(np.nanmean(en - on)),
                "n_boxes": int(np.isfinite(on).sum()), "sst_anom_JJASO_C": float(np.nanmean(s.values)),
                "speed_km_day": calc["onset"]["yearly_speed_km_day"][i],
                "onset_doy": on, "end_doy": en})
ydf = pd.DataFrame(yrs)


def comp(col, key):
    g = ydf.groupby(col)[key].mean()
    return {k: float(v) for k, v in g.items()}


def pr_(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float); ok = np.isfinite(x) & np.isfinite(y)
    return float(stats.pearsonr(x[ok], y[ok])[1]) if ok.sum() > 2 else None


calc["interannual"] = {
    "composite_iod": {k: comp("iod", k) for k in ["onset_mean_doy", "end_mean_doy", "duration_mean_days", "sst_anom_JJASO_C"]},
    "composite_enso": {k: comp("enso", k) for k in ["onset_mean_doy", "end_mean_doy", "duration_mean_days", "sst_anom_JJASO_C"]},
    "r_dmi_duration": float(ydf["dmi_son"].corr(ydf["duration_mean_days"])) if len(ydf) > 2 else None,
    "r_dmi_end": float(ydf["dmi_son"].corr(ydf["end_mean_doy"])) if len(ydf) > 2 else None,
    "r_dmi_sstanom": float(ydf["dmi_son"].corr(ydf["sst_anom_JJASO_C"])) if len(ydf) > 2 else None,
    "r_oni_sstanom": float(ydf["oni_son"].corr(ydf["sst_anom_JJASO_C"])) if len(ydf) > 2 else None,
    "p_dmi_duration": pr_(ydf["dmi_son"], ydf["duration_mean_days"]),
    "p_dmi_end": pr_(ydf["dmi_son"], ydf["end_mean_doy"]),
    "p_dmi_sstanom": pr_(ydf["dmi_son"], ydf["sst_anom_JJASO_C"]),
    "p_oni_sstanom": pr_(ydf["oni_son"], ydf["sst_anom_JJASO_C"]),
    "years_iod_pos": [int(y) for y in ydf.loc[ydf.iod == "positif", "year"]],
    "years_iod_neg": [int(y) for y in ydf.loc[ydf.iod == "negatif", "year"]],
}
jsave("years.json", {"years": yrs})
# Validasi silang tinggalkan-satu (Michaelsen, 1987) untuk prakiraan kalender tab 1:
# per wilayah, tanggal awal/akhir (median kotak per tahun) diregresikan terhadap DMI; satu tahun
# dikeluarkan, ditebak dari regresi 9 tahun lainnya, diulang 10 kali; disimpan rata-rata galat absolut.
cv = {}
for n, r in calc["regions"].items():
    ks = [COLS.index(b) for b in r["boxes"]]
    cv[n] = {}
    for ix in ["dmi_jja", "dmi_son"]:
        cv[n][ix] = {}
        for key, j in [("on", 0), ("end", 1)]:
            xv = ydf[ix].values.astype(float)
            yv = np.array([np.nanmedian(sst_on_yr[i, ks, j]) if np.isfinite(sst_on_yr[i, ks, j]).any() else np.nan
                           for i in range(len(YEARS))])
            err = []
            for i in range(len(YEARS)):
                m = np.isfinite(xv) & np.isfinite(yv); m[i] = False
                if m.sum() >= 4 and np.isfinite(yv[i]):
                    b, a = np.polyfit(xv[m], yv[m], 1)
                    err.append(abs(a + b * xv[i] - yv[i]))
            cv[n][ix][key] = float(np.mean(err)) if err else None
            cv[n][ix][key + "_n"] = len(err)
calc["interannual"]["calendar_cv"] = cv

# ---------------------------------------------------------------- 8. prediksi vs hasil, uji klaim
print("8. Prediksi vs hasil dan uji klaim")
B1 = json.load(open(DER / "b1_predictions.json", encoding="utf-8"))
P = B1["predictions"]
on = calc["onset"]; kt = calc["kelvin_theory"]; ko = calc["kelvin_obs"]
spd = (on["sst_prop"] or {}).get("speed_km_day")
calc["compare"] = [
    {"key": "c1", "label": "Kecepatan Kelvin baroklinik c₁ di 8° LS", "unit": "m/s", "pred": P["c1_ms"], "obs": kt["c1_8S_ms"], "src": "GLORYS12, mode-1 dari profil N²"},
    {"key": "R", "label": "Radius deformasi R di 8° LS", "unit": "km", "pred": P["R_km"], "obs": kt["R_8S_km"], "src": "c₁ / |f|"},
    {"key": "ckelvin_obs", "label": "Rambat sinyal Kelvin teramati (SLA)", "unit": "km/hari", "pred": P["c1_km_day"], "obs": ko["speed_km_day"], "src": "korelasi tertunda SLA"},
    {"key": "tau", "label": "Tegangan angin sejajar pantai puncak (median kotak)", "unit": "N/m²", "pred": P["tau_Nm2"], "obs": float(np.nanmedian(calc["wind"]["tau_along_peak_Nm2"])), "src": calc["wind"]["source"]},
    {"key": "M", "label": "Transpor Ekman puncak (median kotak)", "unit": "m²/s", "pred": P["M_Ekman_m2s"], "obs": float(np.nanmedian(calc["wind"]["M_ekman_peak_m2s"])), "src": "τ / (ρ₀|f|)"},
    {"key": "speed", "label": "Laju rambat awal upwelling", "unit": "km/hari", "pred": P["onset_speed_km_day"], "obs": spd, "src": "regresi awal musim (SST) terhadap jarak sepanjang pantai"},
    {"key": "dir", "label": "Arah rambat awal upwelling", "unit": "", "pred": "ke barat", "obs": (on["sst_prop"] or {}).get("direction"), "src": "tanda kemiringan regresi"},
    {"key": "end_dir", "label": "Arah rambat akhir musim", "unit": "", "pred": "ke timur, hampir serentak", "obs": "{} ({:.0f} km/hari)".format((on["sst_end_prop"] or {}).get("direction"), (on["sst_end_prop"] or {}).get("speed_km_day") or float("nan")), "src": "regresi akhir musim terhadap jarak sepanjang pantai"},
    {"key": "spread", "label": "Sebaran awal musim sepanjang pantai", "unit": "hari", "pred": P["onset_spread_days"], "obs": on["sst_spread_days"], "src": "maks − min awal musim antar kotak"},
    {"key": "lag", "label": "Jeda angin ke penurunan SST (median)", "unit": "hari", "pred": P["lag_wind_to_sst_days"], "obs": calc["wind"]["lag_median_days"], "src": calc["wind"]["source"]},
    {"key": "mld", "label": "Kedalaman lapisan campuran musim timur (median)", "unit": "m", "pred": P["MLD_PRT_m"], "obs": calc["mld"]["season_median_m"], "src": "GLORYS12 mlotst, Jun–Sep"},
    {"key": "sst", "label": "Simpangan SST puncak musim (median kotak)", "unit": "°C", "pred": P["sst_anom_peak_C"], "obs": float(np.nanmedian(on["peak_dep_C"])), "src": "SST ESA CCI, dari rata-rata tahunan"},
    {"key": "iod_end", "label": "IOD+ memperlambat akhir musim", "unit": "hari", "pred": P["iod_pos_end_delay_days"],
     "obs": (calc["interannual"]["composite_iod"]["end_mean_doy"].get("positif", np.nan) - calc["interannual"]["composite_iod"]["end_mean_doy"].get("netral", np.nan)), "src": "komposit IOD+ dikurangi netral"},
]
spread = on["sst_spread_days"]
lagm = calc["wind"]["lag_median_days"]
ev = []
# "serentak" dibantah bila sebaran awal antar kotak > 14 hari: 14 hari = batas bawah skala waktu event
# upwelling 2-4 minggu (Herdiyeni dkk., 2026), jadi beda lebih dari itu bukan lagi satu event yang sama.
ev.append({"id": "spread", "ok": bool(spread > 14), "text_key": "spread"})
# "begitu angin datang" dibantah bila jeda > 7 hari: lapisan campuran menanggapi angin dalam sekitar
# setengah periode inersia, pi/|f| (Pollard dkk., 1973); di 8 LS pi/|f| = 1,8 hari, dan 7 hari
# kira-kira 4 kali skala itu, cukup longgar untuk tanggapan yang dianggap "langsung".
ev.append({"id": "lag", "ok": bool(np.isfinite(lagm) and lagm > 7), "text_key": "lag"})
dd = calc["interannual"]["composite_iod"]["duration_mean_days"]
# IOD: uji signifikansi korelasi Pearson DMI Sep-Nov vs lama musim, n = 10 (Thomson & Emery, 2014)
p_iod = calc["interannual"]["p_dmi_duration"]
dur_pos = ydf.loc[ydf.iod == "positif", "duration_mean_days"].dropna().values
dur_neg = ydf.loc[ydf.iod == "negatif", "duration_mean_days"].dropna().values
welch = stats.ttest_ind(dur_pos, dur_neg, equal_var=False) if len(dur_pos) > 1 and len(dur_neg) > 1 else None
ev.append({"id": "iod", "ok": bool(p_iod is not None and p_iod < 0.05), "text_key": "iod",
           "r": calc["interannual"]["r_dmi_duration"], "p": p_iod, "n": int(ydf["duration_mean_days"].notna().sum()),
           "welch_t": welch.statistic if welch else None, "welch_p": welch.pvalue if welch else None,
           "n_pos": len(dur_pos), "n_neg": len(dur_neg),
           "ok_old": bool("positif" in dd and "negatif" in dd and dd["positif"] - dd["negatif"] > 10)})
# klaim punya dua bagian yang bisa diuji: "serentak" (bukti spread) dan "begitu angin datang" (bukti lag)
core = ev[0]["ok"] + ev[1]["ok"]
core_old = int(on["sst_spread_days_old"] > 14) + int(calc["wind"]["lag_median_days_old"] > 7)
calc["claim"] = {"evidence": ev, "verdict_old": "salah" if core_old == 2 else ("benar sebagian" if core_old == 1 else "benar"),
                 "verdict": "salah" if core == 2 else ("benar sebagian" if core == 1 else "benar"),
                 "wind_spread_days": calc["wind"]["onset_spread_days"]}

# ---------------------------------------------------------------- 9. Hovmoller dan kotak
print("9. Tulis Hovmoller, kotak, profil, Kelvin")
hov = {"doy": DOYS, "boxes": COLS, "lon": LONC, "dist_from_east_km": DIST_E,
       "sst_dep": dep_clim.values.T, "tau_along": tau_al_daily.values.T,
       "mld": clim_doy(mld).values.T if mld is not None else None,
       "sla_dep": ((clim_doy(sla) - clim_doy(sla).mean()) * 100).values.T if sla is not None else None,
       "chl_log_ratio": chl_dep_clim.values.T if chl_dep_clim is not None else None,
       "sst_dep_year": {str(y): (dep[dep.index.year == y].groupby(doy365(dep[dep.index.year == y].index)).mean()
                                 .reindex(DOYS)).values.T for y in YEARS},
       "onset_sst": sst_on_clim[:, 0], "end_sst": sst_on_clim[:, 1], "onset_wind": wind_on,
       "onset_chl": chl_on_clim[:, 0] if chl_on_clim is not None else None,
       "onset_year": {str(y): sst_on_yr[i, :, 0] for i, y in enumerate(YEARS)},
       "end_year": {str(y): sst_on_yr[i, :, 1] for i, y in enumerate(YEARS)}}
jsave("hovmoller.json", hov)
series = {"time": [t.strftime("%Y-%m-%d") for t in sst.index]}
for nm, df, sc in [("sst", sst, 1), ("chl", chl, 1), ("sla", sla, 100), ("mld", mld, 1)]:
    if df is not None:
        series[nm] = (df.reindex(sst.index) * sc).round(3).values.T
series["sst_clim"] = sst_clim.values.T
jsave("series.json", series)
for g, k in zip(geo, range(NB)):
    g.update({"onset_sst": sst_on_clim[k, 0], "end_sst": sst_on_clim[k, 1], "onset_wind": wind_on[k],
              "onset_chl": chl_on_clim[k, 0] if chl_on_clim is not None else None, "c1": c1[k],
              "peak_dep_C": float(dep_clim[COLS[k]].min())})
jsave("boxes.json", {"boxes": geo})
jsave("kelvin.json", kelvin_json)
jsave("profiles.json", prof_out)

# ---------------------------------------------------------------- 10. peta
print("10. Peta bulanan")
MONTHS = [f"clim-{m:02d}" for m in range(1, 13)]


def write_map(name, var, f, transform, digits, anom=False, label="", unit=""):
    p = INT / f
    if not p.exists():
        return
    ds = xr.open_dataset(p)[var]
    ds = transform(ds)
    t = pd.to_datetime(ds.time.values)
    clim = ds.groupby("time.month").mean()
    frames = {}
    if anom:
        ann = clim.mean("month")
        for m in range(1, 13):
            frames[MONTHS[m - 1]] = (clim.sel(month=m) - ann).values
        for i, tt in enumerate(t):
            frames[tt.strftime("%Y-%m")] = (ds.isel(time=i) - clim.sel(month=tt.month)).values
    else:
        for m in range(1, 13):
            frames[MONTHS[m - 1]] = clim.sel(month=m).values
        for i, tt in enumerate(t):
            frames[tt.strftime("%Y-%m")] = ds.isel(time=i).values
    frames = {k: np.round(v, digits) for k, v in frames.items()}
    jsave(f"map_{name}.json", {"name": name, "label": label, "unit": unit, "lat": ds.latitude.values,
                               "lon": ds.longitude.values, "frames": frames})


write_map("sst", "sst", "map_monthly_sst.nc", lambda x: x, 2, label="SST", unit="°C")
write_map("sst_anom", "sst", "map_monthly_sst.nc", lambda x: x, 2, anom=True,
          label="Anomali SST (klimatologi: terhadap rata-rata tahunan; per tahun: terhadap bulan yang sama)", unit="°C")
write_map("chl", "chl", "map_monthly_chl.nc", lambda x: np.log10(x.clip(min=1e-3)), 2, label="log₁₀ klorofil-a", unit="log₁₀ mg/m³")
write_map("sla", "sla", "map_monthly_sla.nc", lambda x: x * 100, 1, label="SLA", unit="cm")
# vektor tegangan angin ERA5 bulanan, 1 derajat
sub = era.isel(latitude=slice(0, None, 4), longitude=slice(0, None, 4))
et = pd.to_datetime(sub.time.values)
ewc = (sub.ewss / 86400).groupby("time.month").mean(); nwc = (sub.nsss / 86400).groupby("time.month").mean()
wf = {}
for m in range(1, 13):
    wf[MONTHS[m - 1]] = [ewc.sel(month=m).values.round(3), nwc.sel(month=m).values.round(3)]
for i, tt in enumerate(et):
    wf[tt.strftime("%Y-%m")] = [(sub.ewss.isel(time=i) / 86400).values.round(3), (sub.nsss.isel(time=i) / 86400).values.round(3)]
jsave("map_wind.json", {"lat": sub.latitude.values, "lon": sub.longitude.values, "frames": wf, "unit": "N/m²"})

# ---------------------------------------------------------------- 11. dataset dan simpan calc
ds_csv = RAW.parent / "data_sources.csv"
cst = RAW / "GARIS_PANTAI" / "coastline_k10_ne10m.geojson"
if cst.exists():
    gj = json.load(open(cst, encoding="utf-8"))
    lines = []
    for ft in gj["features"]:
        gm = ft["geometry"]
        parts = gm["coordinates"] if gm["type"] == "MultiLineString" else [gm["coordinates"]]
        for ln in parts:
            lines.append([[round(c[1], 3), round(c[0], 3)] for c in ln])
    jsave("coastline.json", {"lines": lines, "source": "Natural Earth 10 m"})
if ds_csv.exists():
    dsrc = pd.read_csv(ds_csv, dtype=str, keep_default_na=False)
    dsrc["versi"] = dsrc["versi"].str.replace(r"^(\d+)\.0$", r"\1", regex=True)
    jsave("datasets.json", {"rows": dsrc.drop(columns=["folder"], errors="ignore").to_dict("records")})
calc["b1"] = B1
calc["generated"] = pd.Timestamp.now().strftime("%Y-%m-%d %H:%M")
jsave("calc.json", calc)
print("SELESAI")
