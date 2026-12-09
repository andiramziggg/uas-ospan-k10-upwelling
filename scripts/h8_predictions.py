"""Prediksi a priori untuk skenario H8 (klorofil-a / kesuburan), dibuat SEBELUM klorofil dianalisis lebih lanjut.

Skenario (dibuat kelompok): Dinas KP ingin tahu kapan perairan pantai selatan paling subur, berapa lama
masa subur bertahan, dan seberapa besar beda tahun IOD positif dan negatif, untuk menjadwalkan penangkapan
ikan pelagis kecil. Variabel utamanya klorofil-a (D5), berbeda dari kajian utama (SST dan angin).

Yang SUDAH diketahui dari kajian utama sebelum skenario ini dibuat (bukan prediksi buta):
  - awal kenaikan klorofil sekitar 18 hari setelah awal pendinginan SST (calc.json, chl_minus_sst_days)
  - awal kenaikan klorofil merambat ke barat seperti SST.
Besaran di bawah ini BELUM pernah dihitung saat file ini dibuat.

Jalankan: python scripts/h8_predictions.py  -> data/derived/h8_predictions.json
"""
import json
from datetime import datetime
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]

# Dasar penalaran (orde besaran):
#  - laju tumbuh fitoplankton saat nutrien cukup ~0,5-1 per hari, sehingga biomassa naik berlipat dalam 1-2 minggu
#    setelah nutrien mencapai zona eufotik; puncak biomassa diperkirakan dekat puncak upwelling (SST terdingin).
#  - upwelling pantai selatan Jawa dilaporkan membuat klorofil naik beberapa kali lipat dari latar musim barat
#    (Susanto dkk., 2001), jadi puncak diduga sekitar 3 kali median tahunan.
#  - wilayah dengan pendinginan terkuat (Jawa Timur-Bali) diduga punya puncak klorofil tertinggi.
#  - nutrien habis dan stratifikasi kembali sebelum SST pulih penuh, jadi musim subur diduga lebih pendek dari musim
#    dingin SST sekitar 3 minggu (ditambah keterlambatan awal 18 hari yang sudah diketahui).
#  - IOD positif memperkuat upwelling, jadi rata-rata klorofil Jun-Okt diduga sedikit-dikitnya 1,5 kali lebih tinggi
#    pada tahun IOD positif dibanding IOD negatif, dan berkorelasi kuat dengan DMI (r >= 0,7).
P = {
    "created": datetime.now().strftime("%Y-%m-%d %H:%M"),
    "locked_note": "Prediksi H8 dibuat sebelum klorofil dianalisis untuk skenario ini. Awal kenaikan klorofil (+18 hari setelah SST) sudah diketahui dari kajian utama.",
    "items": [
        {"key": "peak_lag", "label": "Puncak klorofil dibanding SST terdingin", "unit": "hari", "pred": 0, "tol": 15,
         "why": "Fitoplankton tumbuh paling cepat saat suplai nutrien paling besar, yaitu saat upwelling paling kuat."},
        {"key": "peak_ratio", "label": "Puncak klorofil dibanding median tahunan", "unit": "kali", "pred": 3.0, "tol": 1.0,
         "why": "Upwelling selatan Jawa membuat klorofil naik beberapa kali lipat dari latar (Susanto dkk., 2001)."},
        {"key": "peak_region", "label": "Wilayah dengan puncak klorofil tertinggi", "unit": "", "pred": "Jawa Timur-Bali", "tol": None,
         "why": "Wilayah dengan pendinginan SST terkuat mengangkat nutrien paling banyak."},
        {"key": "season_short", "label": "Musim subur lebih pendek dari musim dingin SST", "unit": "hari", "pred": 39, "tol": 15,
         "why": "Awal terlambat 18 hari (sudah diketahui) ditambah nutrien habis sekitar 3 minggu sebelum SST pulih."},
        {"key": "iod_ratio", "label": "Klorofil Jun-Okt tahun IOD+ dibanding IOD-", "unit": "kali", "pred": 1.5, "tol": 0.3,
         "why": "IOD positif memperkuat angin tenggara dan mengangkat termoklin, sehingga suplai nutrien lebih besar."},
        {"key": "r_dmi", "label": "Korelasi DMI Sep-Nov dengan klorofil Jun-Okt", "unit": "", "pred": 0.7, "tol": 0.15,
         "why": "Sama seperti korelasi DMI dengan lama musim SST di kajian utama."},
        {"key": "onset_lag", "label": "Awal kenaikan klorofil setelah awal pendinginan SST", "unit": "hari", "pred": 18, "tol": 7,
         "why": "Sudah diketahui dari kajian utama (bukan prediksi buta).", "known": True},
    ],
    "refs": ["Susanto, R. D., Gordon, A. L., dan Zheng, Q. (2001): Upwelling along the coasts of Java and Sumatra and its relation to ENSO, Geophysical Research Letters, 28, 1599-1602. https://doi.org/10.1029/2000GL011844"],
}
out = REPO / "data" / "derived" / "h8_predictions.json"
if out.exists():
    raise SystemExit(f"{out} sudah ada dan terkunci. Hapus secara sadar hanya jika memang ingin membuat ulang prediksi.")
out.write_text(json.dumps(P, ensure_ascii=False, indent=1), encoding="utf-8")
print("tulis", out)
