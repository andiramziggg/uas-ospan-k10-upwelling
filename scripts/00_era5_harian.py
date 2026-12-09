"""Ubah angin ERA5 (u10, v10) per jam atau per 6 jam menjadi rata-rata harian.

Masukan : <folder_masukan>/u10_v10_<tahun>.nc  (unduhan CDS, dimensi valid_time/time, latitude, longitude)
Keluaran: <folder_keluaran>/era5_daily_uv_<tahun>.nc  (variabel u10, v10 dalam m/s; dimensi time, latitude, longitude)

Domain dipotong ke 100-125 BT, 0-12 LS. Rata-rata harian dihitung dalam UTC (00-23 UTC). Hari dengan kurang dari 20 jam data (atau
kurang dari 4 langkah 6-jaman) dibuang supaya hari yang terpotong tidak bias.

Jalankan: python scripts/00_era5_harian.py <folder_masukan> [folder_keluaran]
Bawaan folder_keluaran: ../data/raw/D7_ERA5/daily_uv_6h  (dibaca oleh 02_analisis.py)
"""
import sys
from pathlib import Path

import numpy as np
import xarray as xr

REPO = Path(__file__).resolve().parents[1]
SRC = Path(sys.argv[1])
DST = Path(sys.argv[2]) if len(sys.argv) > 2 else REPO.parent / "data" / "raw" / "D7_ERA5" / "daily_uv_6h"
DST.mkdir(parents=True, exist_ok=True)

for f in sorted(SRC.glob("u10_v10_*.nc")):
    ds = xr.open_dataset(f)
    if "valid_time" in ds.dims:
        ds = ds.rename({"valid_time": "time"})
    ds = ds[["u10", "v10"]].sortby("latitude", ascending=False).sortby("longitude")
    # potong ke domain yang sama untuk semua tahun (satu file unduhan ada yang sampai 23 LS)
    ds = ds.sel(latitude=slice(0.0, -12.0), longitude=slice(100.0, 125.0))
    t = ds.time.to_index()
    dt_h = float(np.median(np.diff(t.values)) / np.timedelta64(1, "h"))
    min_n = 20 if dt_h <= 1.01 else 4
    grp = ds.resample(time="1D")
    daily = grp.mean()
    n = grp.count()["u10"].isel(latitude=0, longitude=0).values
    daily = daily.isel(time=np.where(n >= min_n)[0])
    daily = daily.drop_vars([c for c in ("number", "expver") if c in daily.coords])
    daily = daily.astype("float32")
    daily["u10"].attrs.update(units="m s-1", long_name="10 m u-component of wind, daily mean")
    daily["v10"].attrs.update(units="m s-1", long_name="10 m v-component of wind, daily mean")
    daily.attrs = {"source": f"ERA5 hourly single levels (Copernicus CDS), file {f.name}",
                   "processing": f"daily mean (UTC) of {dt_h:g}-hourly data by scripts/00_era5_harian.py",
                   "input_step_hours": dt_h}
    year = int(t[len(t) // 2].year)
    out = DST / f"era5_daily_uv_{year}.nc"
    enc = {v: {"zlib": True, "complevel": 4} for v in ("u10", "v10")}
    daily.to_netcdf(out, encoding=enc)
    print(f"{f.name}: langkah {dt_h:g} jam, {t.size} waktu -> {daily.sizes['time']} hari "
          f"({str(daily.time.values[0])[:10]} s.d. {str(daily.time.values[-1])[:10]}) -> {out.name}")
    ds.close()
