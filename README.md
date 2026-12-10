# Kapan upwelling dimulai di selatan Sumatra, Jawa, dan Nusa Tenggara?

Tugas Besar (UAS) Oseanografi Pantai (OSPAN), FITB ITB, Kelompok 10.
Lokasi 100–125° BT, 6–12° LS; periode 2015–2024.

**Buka dashboard: [andiramziggg.github.io/uas-ospan-k10-upwelling/v2](https://andiramziggg.github.io/uas-ospan-k10-upwelling/v2/)**

## Isi
- `scripts/b1_predictions.py`: prediksi a priori B1 / proposal H3 (dibuat sebelum data dianalisis).
- `scripts/00_era5_harian.py`: mengubah angin ERA5 per jam (`u10_v10_<tahun>.nc`) menjadi rata-rata harian di `../data/raw/D7_ERA5/daily_uv_6h/`.
- `scripts/01_reduksi_data.py`: meringkas data mentah (`../data/raw`, tidak masuk repo) menjadi `data/interim/`.
- `scripts/02_analisis.py`: analisis, menulis semua JSON di `data/derived/` yang dibaca dashboard.
- `scripts/h8_predictions.py` dan `scripts/03_h8_klorofil.py`: skenario H8 (klorofil-a), prediksi dikunci lalu dianalisis.
- `v2/`: dashboard versi baru (satu file JS per tab).
- `docs/`: dashboard versi pertama dan `proposal_H3.md`.

## Menjalankan ulang
1. `pip install -r scripts/requirements.txt`
2. `python scripts/00_era5_harian.py <folder berisi u10_v10_*.nc>`
3. `python scripts/01_reduksi_data.py` (perlu data mentah di `../data/raw`)
4. `python scripts/02_analisis.py`
5. `python scripts/03_h8_klorofil.py`
6. Buka dashboard lokal: klik ganda `buka_dashboard.bat`, atau `python -m http.server 8000` lalu buka http://localhost:8000/v2/ (atau /docs/ untuk versi pertama)

Di GitHub Pages: Settings > Pages > Deploy from a branch > `main` / root.
