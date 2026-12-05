# Kapan upwelling dimulai di selatan Sumatra, Jawa, dan Nusa Tenggara?

Tugas Besar (UAS) Oseanografi Pantai (OSPAN), FITB ITB, Kelompok 10.
Lokasi 100–125° BT, 6–12° LS; periode 2015–2024.

## Isi
- `scripts/b1_predictions.py`: prediksi a priori B1 / proposal H3 (dibuat sebelum data dianalisis).
- `scripts/01_reduksi_data.py`: meringkas data mentah (`../data/raw`, tidak masuk repo) menjadi `data/interim/`.
- `scripts/02_analisis.py`: analisis, menulis semua JSON di `data/derived/` yang dibaca dashboard.
- `docs/`: dashboard (Leaflet + Plotly) dan `proposal_H3.md`.

## Menjalankan ulang
1. `pip install -r scripts/requirements.txt`
2. `python scripts/01_reduksi_data.py` (perlu data mentah di `../data/raw`)
3. `python scripts/02_analisis.py`
4. Buka dashboard lokal: klik ganda `buka_dashboard.bat`, atau `python -m http.server 8000` lalu buka http://localhost:8000/docs/

Di GitHub Pages: Settings > Pages > Deploy from a branch > `main` / root.
