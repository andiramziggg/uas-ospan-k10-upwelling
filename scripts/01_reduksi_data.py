"""Langkah 1: ringkas data mentah menjadi file kecil untuk analisis dan dashboard.
Kelompok 10 UAS OSPAN. Dijalankan di laptop (data mentah beberapa GB tidak masuk repo).

Masukan : data mentah di RAW (default ../data/raw relatif terhadap folder repo)
Keluaran: data/interim/*.csv dan *.nc (beberapa MB)
  box_daily_<var>.csv   rata-rata harian per kotak pantai (kolom b100 ... b124 = bujur 100-101 ... 124-125 BT)
  eq_daily_sla.csv      SLA harian di ekuator (1 LS-1 LU) per 1 derajat bujur 80-100 BT
  map_monthly_<var>.nc  rata-rata bulanan di grid 0,25 derajat
  box_profiles_ts.nc    profil T/S bulanan per kotak (piksel dalam >= 1000 m)
"""
import sys, time
from pathlib import Path
import numpy as np, pandas as pd, xarray as xr

REPO = Path(__file__).resolve().parents[1] if "__file__" in globals() else Path.cwd()
RAW = Path(sys.argv[1]) if len(sys.argv) > 1 else (REPO.parent / "data" / "raw")
OUT = REPO / "data" / "interim"
OUT.mkdir(parents=True, exist_ok=True)
YEARS = range(2015, 2025)
BOX = xr.open_dataarray(REPO / "data" / "derived" / "kotak_pantai_k10.nc")
NB = 25
COLS = [f"b{100+k}" for k in range(NB)]

def coords(ds):
    la = "latitude" if "latitude" in ds.coords else "lat"
    lo = "longitude" if "longitude" in ds.coords else "lon"
    return la, lo

def box_on_grid(ds):
    la, lo = coords(ds)
    b = BOX.reindex(latitude=ds[la].values, longitude=ds[lo].values, method="nearest", tolerance=0.06)
    return np.nan_to_num(b.values, nan=-1).astype(int)

def box_means(da, boxgrid):
    v = da.values.reshape(da.shape[0], -1)
    g = boxgrid.ravel()
    out = np.full((da.shape[0], NB), np.nan, dtype="float32")
    with np.errstate(all="ignore"):
        for k in range(NB):
            idx = np.where(g == k)[0]
            if idx.size:
                out[:, k] = np.nanmean(v[:, idx], axis=1)
    return pd.DataFrame(out, index=pd.to_datetime(da["time"].values).normalize(), columns=COLS)

def files(folder):
    fs = sorted((RAW / folder).glob("*.nc"))
    return [f for f in fs if any(str(y) in f.name for y in YEARS)]

def run_field(folder, var, name, coarsen, scale=1.0, offset=0.0, eq=False):
    t0 = time.time(); daily, monthly, eqs = [], [], []
    fs = files(folder)
    if not fs:
        print(f"  {name}: tidak ada file di {RAW/folder}, dilewati"); return
    for f in fs:
        with xr.open_dataset(f) as ds:
            la, lo = coords(ds)
            da = (ds[var].astype("float32") * scale + offset)
            if "depth" in da.dims:
                da = da.isel(depth=0)
            bg = box_on_grid(ds)
            da = da.load()
            daily.append(box_means(da, bg))
            m = da.resample(time="1MS").mean()
            m = m.coarsen({la: coarsen, lo: coarsen}, boundary="trim").mean()
            monthly.append(m.rename({la: "latitude", lo: "longitude"}).astype("float32"))
            if eq:
                e = da.where((da[la] >= -1) & (da[la] <= 1), drop=True).mean(la)
                e = e.where((e[lo] >= 80) & (e[lo] < 100), drop=True)
                e = e.groupby_bins(lo, np.arange(80, 101)).mean()
                eqs.append(pd.DataFrame(e.values.T if e.dims[0] != "time" else e.values,
                                        index=pd.to_datetime(da["time"].values).normalize(),
                                        columns=[f"e{80+i}" for i in range(20)]))
        print(f"  {name}: {f.name} selesai")
    pd.concat(daily).to_csv(OUT / f"box_daily_{name}.csv", float_format="%.4f")
    xr.concat(monthly, "time").to_dataset(name=name).to_netcdf(OUT / f"map_monthly_{name}.nc")
    if eq:
        pd.concat(eqs).to_csv(OUT / f"eq_daily_{name}.csv", float_format="%.4f")
    print(f"  {name}: tersimpan ({time.time()-t0:.0f} s)")

def run_glorys2d():
    t0 = time.time(); fs = files("D6_GLORYS_2D_harian")
    if not fs:
        print("  GLORYS 2D tidak ada, dilewati"); return
    mld, zos = [], []
    for f in fs:
        with xr.open_dataset(f) as ds:
            bg = box_on_grid(ds)
            mld.append(box_means(ds["mlotst"].astype("float32").load(), bg))
            zos.append(box_means(ds["zos"].astype("float32").load(), bg))
        print(f"  glorys2d: {f.name} selesai")
    pd.concat(mld).to_csv(OUT / "box_daily_mld.csv", float_format="%.3f")
    pd.concat(zos).to_csv(OUT / "box_daily_zos.csv", float_format="%.4f")
    print(f"  glorys2d: tersimpan ({time.time()-t0:.0f} s)")

def run_profiles():
    t0 = time.time(); fs = files("D6_GLORYS_3D_bulanan_TS")
    if not fs:
        print("  GLORYS T/S tidak ada, dilewati"); return
    dep = xr.open_dataset(RAW / "D8_BATIMETRI" / "glorys12_deptho.nc")["deptho"]
    out = []
    for f in fs:
        with xr.open_dataset(f) as ds:
            bg = box_on_grid(ds)
            deep = (dep.reindex_like(ds, method="nearest").values >= 1000)
            T = ds["thetao"].astype("float32").load().values
            S = ds["so"].astype("float32").load().values
            nt, nz = T.shape[:2]
            Tp = np.full((nt, nz, NB), np.nan, "float32"); Sp = Tp.copy(); H = np.full(NB, np.nan)
            for k in range(NB):
                m = (bg == k) & deep
                if not m.any():
                    m = (bg == k)
                if m.any():
                    with np.errstate(all="ignore"):
                        Tp[:, :, k] = np.nanmean(T[:, :, m], axis=2)
                        Sp[:, :, k] = np.nanmean(S[:, :, m], axis=2)
                    H[k] = float(np.nanmedian(dep.reindex_like(ds, method="nearest").values[m]))
            out.append(xr.Dataset({"thetao": (("time", "depth", "box"), Tp), "so": (("time", "depth", "box"), Sp)},
                                  coords={"time": ds["time"].values, "depth": ds["depth"].values, "box": np.arange(NB)}))
            bottom = H
        print(f"  profil: {f.name} selesai")
    res = xr.concat(out, "time"); res["bottom_depth"] = ("box", bottom)
    res.to_netcdf(OUT / "box_profiles_ts.nc")
    print(f"  profil: tersimpan ({time.time()-t0:.0f} s)")

if __name__ == "__main__":
    print("Data mentah:", RAW.resolve()); print("Keluaran  :", OUT.resolve())
    run_field("D4_SST", "analysed_sst", "sst", coarsen=5, offset=-273.15)
    run_field("D3_SLA", "sla", "sla", coarsen=2, eq=True)
    run_field("D5_CHL", "CHL", "chl", coarsen=6)
    run_glorys2d()
    run_profiles()
    print("SELESAI. Kirim isi folder data/interim ke Claude.")
