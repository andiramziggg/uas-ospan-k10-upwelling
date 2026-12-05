"""Prediksi a priori B1 / proposal H3, Kelompok 10 UAS OSPAN.
Dikunci di commit pertama repositori, SEBELUM data dianalisis.
Semua masukan adalah asumsi teori/literatur, bukan nilai dari data yang diunduh.
Jalankan: python scripts/b1_predictions.py  -> data/derived/b1_predictions.json
"""
import json, math, os

A = dict(
    lat_deg=-8.0,          # lintang acuan (kartu kasus: c Kelvin dan R di 8 LS)
    U_along=6.5,           # m/s, angin tenggara sejajar pantai musim timur (asumsi orde 6-8 m/s)
    rho_a=1.22,            # kg/m3, densitas udara
    Cd=1.2e-3,             # koefisien seret (Large dan Pond, 1981, untuk 4-11 m/s)
    rho0=1025.0,           # kg/m3, densitas air laut acuan
    H1=100.0,              # m, tebal lapisan atas (kedalaman termoklin, asumsi)
    H2=3000.0,             # m, tebal lapisan bawah (asumsi)
    drho=4.0,              # kg/m3, beda densitas antarlapisan (asumsi, setara dT ~ 10 C)
    dh_lift=50.0,          # m, pengangkatan termoklin agar air dingin mencapai dasar lapisan campuran
    lon_W=100.0, lon_E=125.0,          # rentang pantai kartu kasus
    onset_east_lon=122.0, onset_east_doy=150,   # hipotesis: awal upwelling Nusa Tenggara ~30 Mei
    onset_west_lon=102.0, onset_west_doy=195,   # hipotesis: awal upwelling SW Sumatra ~14 Juli
    end_doy=310,           # hipotesis: akhir musim ~6 November, hampir serentak
    iod_pos_end_delay_d=30,           # hipotesis: IOD+ memperpanjang musim ~1 bulan
    iod_pos_extra_cooling_C=-1.0,     # hipotesis: IOD+ menambah pendinginan ~1 C
    sst_anom_peak_C=-1.5,             # hipotesis orde anomali SST puncak musim (bukan hitungan)
)
g = 9.81
Omega = 7.2921e-5
f = 2 * Omega * math.sin(math.radians(A["lat_deg"]))
tau = A["rho_a"] * A["Cd"] * A["U_along"] ** 2
M = tau / (A["rho0"] * abs(f))                       # transpor Ekman per meter pantai, m2/s
gp = g * A["drho"] / A["rho0"]                       # gravitasi tereduksi
He = A["H1"] * A["H2"] / (A["H1"] + A["H2"])
c1 = math.sqrt(gp * He)                              # kecepatan Kelvin baroklinik (2 lapis)
R = c1 / abs(f)                                      # radius deformasi Rossby baroklinik
wE = M / R                                           # kecepatan upwelling pantai rata-rata di pita R
T0 = A["dh_lift"] / wE                               # waktu spin-up: angin datang -> air dingin muncul
N = math.sqrt(gp / A["H1"])                          # frekuensi apung termoklin (pendekatan 2 lapis)
ustar = math.sqrt(tau / A["rho0"])
h_PRT = 1.7 * ustar / math.sqrt(N * abs(f))          # kedalaman lapisan campuran (Pollard dkk., 1973)
t_PRT = math.pi / abs(f)                             # waktu mencapai h_PRT (setengah periode inersia)
km_per_deg = 111.32 * math.cos(math.radians(abs(A["lat_deg"])))
L = (A["lon_E"] - A["lon_W"]) * km_per_deg * 1e3     # panjang pantai kira-kira, m
t_kelvin = L / c1 / 86400
dist_onset = (A["onset_east_lon"] - A["onset_west_lon"]) * km_per_deg
dt_onset = A["onset_west_doy"] - A["onset_east_doy"]
v_onset = dist_onset / dt_onset                       # km/hari, ke barat
v_kelvin = c1 * 86.4                                  # km/hari, ke timur

P = {
    "f_s-1": f, "tau_Nm2": tau, "M_Ekman_m2s": M,
    "M_Ekman_Sv_per_1000km": M * 1e6 / 1e6,
    "g_prime_ms2": gp, "c1_ms": c1, "c1_km_day": v_kelvin, "R_km": R / 1e3,
    "wE_m_day": wE * 86400, "T0_spinup_days": T0 / 86400,
    "N_s-1": N, "ustar_ms": ustar, "MLD_PRT_m": h_PRT, "t_MLD_days": t_PRT / 86400,
    "coast_length_km": L / 1e3, "kelvin_transit_days": t_kelvin,
    "onset_direction": "ke barat (timur dulu, Sumatra terakhir)",
    "onset_speed_km_day": v_onset, "onset_spread_days": dt_onset,
    "lag_wind_to_sst_days": T0 / 86400,
    "end_direction": "ke timur, hampir serentak (dipicu gelombang Kelvin downwelling November)",
    "end_doy": A["end_doy"],
    "iod_pos_end_delay_days": A["iod_pos_end_delay_d"],
    "iod_pos_extra_cooling_C": A["iod_pos_extra_cooling_C"],
    "sst_anom_peak_C": A["sst_anom_peak_C"],
    "claim_verdict_predicted": "salah sebagian: angin tenggara memang pemicu, tetapi awal upwelling tidak serentak (bergeser ke barat selama ~{:.0f} hari) dan muncul ~{:.0f} hari setelah angin".format(dt_onset, T0 / 86400),
}
out = {"locked_note": "Prediksi a priori H3, dikunci di commit pertama sebelum data dianalisis.",
       "assumptions": A, "predictions": P}
os.makedirs("data/derived", exist_ok=True)
with open("data/derived/b1_predictions.json", "w") as fh:
    json.dump(out, fh, indent=1, ensure_ascii=False)
if __name__ == "__main__":
    for k, v in P.items():
        print(f"{k:28s} {v:.4g}" if isinstance(v, float) else f"{k:28s} {v}")
