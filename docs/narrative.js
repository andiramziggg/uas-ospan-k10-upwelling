/* Teks naratif dashboard. Angka TIDAK diketik di sini: setiap {c.x.y:d} diisi dari data/derived/calc.json.
   {doy:c.x} = tanggal dari hari ke-x dalam setahun; {abs:c.x:d} = nilai mutlak; d = jumlah desimal. */
window.NARR = {
  summary: `
<p><b>Musim upwelling tidak dimulai serentak.</b> Air dingin muncul paling awal di Nusa Tenggara Timur, sekitar {doy:c.regions.NTT.onset_doy}, lalu bergeser ke barat: Jawa Tengah sekitar {doy:c.regions.Jawa Tengah.onset_doy}, Jawa Barat sekitar {doy:c.regions.Jawa Barat.onset_doy}, dan pantai Sumatra baru sekitar {doy:c.regions.Sumatra.onset_doy}. Dari ujung timur ke ujung barat selisihnya sekitar {c.onset.sst_spread_days:0} hari, atau bergeser rata-rata {c.onset.sst_prop.speed_km_day:0} km per hari.</p>
<p><b>Angin tenggara memang pemicunya, tetapi laut tidak langsung dingin.</b> Angin tenggara juga datang lebih dulu di timur, dan suhu permukaan laut biasanya baru turun sekitar {c.wind.lag_median_days:0} hari setelah angin di pantai yang sama bertiup kencang.</p>
<p><b>Musim juga berakhir dari timur ke barat.</b> Air kembali hangat sekitar {doy:c.regions.NTT.end_doy} di NTT dan sekitar {doy:c.regions.Sumatra.end_doy} di Sumatra.</p>
<p><b>Tahun IOD positif berbeda jauh.</b> Pada tahun IOD positif musim rata-rata berlangsung {c.interannual.composite_iod.duration_mean_days.positif:0} hari, sedangkan pada tahun IOD negatif hanya {c.interannual.composite_iod.duration_mean_days.negatif:0} hari.</p>
<p><b>Saran untuk peta prakiraan:</b> pakai tanggal awal dan akhir musim yang berbeda untuk tiap wilayah, seperti pada tabel di samping, bukan satu tanggal untuk seluruh pantai selatan. Mulai April, pantau angin tenggara di wilayah sendiri, suhu permukaan laut yang mulai turun, dan prakiraan IOD.</p>`,
  kpi: [
    {v: "{c.onset.sst_spread_days:0} hari", l: "selisih awal musim antara ujung timur dan ujung barat"},
    {v: "{c.onset.sst_prop.speed_km_day:0} km/hari", l: "laju rambat awal upwelling, {c.onset.sst_prop.direction}"},
    {v: "{c.wind.lag_median_days:0} hari", l: "jeda dari awal angin tenggara ke awal pendinginan (median)"},
    {v: "{c.kelvin_theory.c1_8S_ms:1} m/s", l: "kecepatan gelombang Kelvin baroklinik di 8° LS (≈ {c.kelvin_theory.c1_8S_km_day:0} km/hari)"}
  ],
  pred: {
    c1: "Model 2 lapis di proposal hanya memakai satu loncatan densitas di 100 m. Profil N² GLORYS memperhitungkan seluruh stratifikasi sampai dasar (sekitar {c.kelvin_theory.c1_8S_min:1}–{c.kelvin_theory.c1_8S_max:1} m/s antar kotak), sehingga c₁ lebih besar.",
    R: "Mengikuti c₁ karena R = c₁/|f|.",
    ckelvin_obs: "Sinyal SLA memang merambat ke timur dari ekuator ke pantai Sumatra lalu ke NTT, tetapi lebih cepat dari c₁ mode-1. Korelasi tertunda juga menangkap bagian sinyal yang dipaksa angin di banyak tempat hampir bersamaan, sehingga laju ini kemungkinan batas atas.",
    tau: "Angin musim timur ERA5 sedikit lebih kencang dari asumsi U = 6,5 m/s (setara U ≈ {c.wind.U_equiv_peak_ms.10:1} m/s di Jawa Tengah).",
    M: "Mengikuti τ dan lintang tiap kotak.",
    speed: "Arah sesuai H1 tetapi lajunya lebih lambat dari dugaan, karena awal musim di Sumatra jauh lebih lambat dari yang dihipotesiskan (14 Juli).",
    dir: "Sesuai hipotesis H1: awal musim makin lambat ke arah barat. Ini sejalan dengan angin tenggara yang juga datang lebih dulu di timur ({c.wind.onset_prop.speed_km_day:0} km/hari ke barat).",
    end_dir: "Hipotesis H3 tidak didukung: akhir musim tidak serentak dan tidak bergerak ke timur seperti gelombang Kelvin, melainkan ikut bergeser ke barat. Akhir musim lebih mengikuti melemahnya angin daripada datangnya gelombang Kelvin.",
    spread: "Lebih dari dua kali dugaan, terutama karena kotak Sumatra baru mendingin pada Agustus–September.",
    lag: "Tetap jauh lebih lama dari T₀ teori, walaupun awal angin sudah dihitung dari angin ERA5 per jam yang dirata-ratakan harian. Jedanya berbeda per wilayah: NTT sekitar {c.wind.lag_by_region.NTT:0} hari, dekat T₀, sedangkan Jawa Barat {c.wind.lag_by_region.Jawa Barat:0} hari dan Jawa Tengah {c.wind.lag_by_region.Jawa Tengah:0} hari. Profil GLORYS menunjukkan penyebabnya. Di Jawa Tengah, isoterm 20 °C justru mendalam dari April ({c.kelvin_theory.D20_region_m.Jawa Tengah.apr:0} m) ke Juni ({c.kelvin_theory.D20_region_m.Jawa Tengah.jun:0} m) walaupun angin tenggara sudah bertiup, dan baru terangkat pada Agustus ({c.kelvin_theory.D20_region_m.Jawa Tengah.aug:0} m). Di NTT, isoterm itu sudah naik dari April ({c.kelvin_theory.D20_region_m.NTT.apr:0} m) ke Juni ({c.kelvin_theory.D20_region_m.NTT.jun:0} m). Pendalaman termoklin Mei–Juni di Jawa sejalan dengan gelombang Kelvin downwelling dari Samudra Hindia (Sprintall dkk., 2000), sehingga angin lokal perlu lebih lama untuk mengangkat air dingin sampai melewati ambang 0,5 °C.",
    mld: "Teori Pollard dkk. (1973) memberi {c.mld.prt_median_m:0} m, tetapi GLORYS hampir tidak mendalam selama musim timur (perubahan median {c.mld.deepening_median_m:1} m). Pengangkatan termoklin oleh upwelling melawan pendalaman oleh angin. Ini contoh tempat teori sederhana gagal (B4d).",
    sst: "Pendinginan lebih kuat dari dugaan, terutama di Jawa Timur–Bali.",
    iod_end: "Sesuai prediksi: tahun IOD positif berakhir sekitar sebulan lebih lambat."
  },
  verdict: {
    "salah": "Klaim ini <b>salah</b>: upwelling tidak serentak dan tidak langsung muncul saat angin datang. Bagian yang benar hanya bahwa angin tenggara adalah pemicunya.",
    "benar sebagian": "Klaim ini <b>benar sebagian</b>. Angin tenggara memang memicu upwelling, tetapi awal musimnya tidak serentak dan tidak langsung.",
    "benar": "Data tidak memberi bukti yang menentang klaim ini."
  },
  evidence: {
    spread: {t: "Tidak serentak", s: "Awal upwelling di kotak paling timur dan paling barat berselisih {c.onset.sst_spread_days:0} hari. Awal musim bergeser {c.onset.sst_prop.direction} sekitar {c.onset.sst_prop.speed_km_day:0} km/hari (R² = {c.onset.sst_prop.r2:2})."},
    lag: {t: "Tidak langsung", s: "SST baru turun sekitar {c.wind.lag_median_days:0} hari setelah angin tenggara di kotak yang sama mencapai separuh puncaknya. Sumber angin: {c.wind.source}."},
    iod: {t: "Berubah antartahun", s: "Tahun IOD positif ({c.interannual.years_iod_pos}) rata-rata {c.interannual.composite_iod.duration_mean_days.positif:0} hari, tahun IOD negatif ({c.interannual.years_iod_neg}) {c.interannual.composite_iod.duration_mean_days.negatif:0} hari. ", s2: "Korelasi DMI (Sep–Nov) dengan lama musim r = {c.interannual.r_dmi_duration:2}; dengan anomali SST Jun–Okt r = {c.interannual.r_dmi_sstanom:2}."}
  },
  claimnote: "Titik biru: tanggal awal pendinginan per kotak, beserta garis regresinya. Segitiga abu-abu: tanggal awal angin tenggara. Garis putus-putus merah: kalau awal musim dibawa gelombang Kelvin yang masuk dari barat (Sumatra) dengan c₁ = {c.kelvin_theory.c1_8S_ms:1} m/s, titik-titik akan mengikuti garis itu.",
  hovnote: "Warna menunjukkan simpangan dari rata-rata tahunan kotak tersebut. Titik hitam: awal pendinginan (ambang {c.settings.thr_C:1} °C, minimal {c.settings.minrun_days:0} hari berturut-turut). Lingkaran: akhir musim. Segitiga: awal angin tenggara.",
  knote: "SLA dikurangi klimatologi harian dan rata-rata bergerak 121 hari, lalu dihaluskan 5 hari. Sumbu tegak adalah jarak di sepanjang jalur dari 80° BT di ekuator ke pantai Sumatra lalu ke timur. Gelombang Kelvin tampak sebagai pita miring. Laju teramati: {c.kelvin_obs.speed_km_day:0} km/hari.",
  predlead: "Prediksi diambil dari proposal H3 (<code>data/derived/b1_predictions.json</code>), yang dibuat sebelum data dianalisis. Nilai data dihitung oleh <code>scripts/02_analisis.py</code>.",
  h8: `<p><b>Skenario tambahan dari dosen akan diumumkan pada H8.</b> Bagian ini akan diisi dengan pertanyaan skenario, jawaban dengan kerangka yang sama (data, hitungan, kesimpulan), dan grafik pendukung.</p>`,
  steps: [
    "Unduh data dengan <code>Download_Data_UAS_K10.ipynb</code> dan <code>Download_ERA5_*.ipynb</code>. ID produk, versi, domain, dan tanggal unduh tercatat di tabel Dataset.",
    "Tentukan 25 kotak pantai per 1° bujur (100–125° BT): pita 0–100 km dari pantai selatan daratan besar, dengan masker daratan dari SST ESA CCI.",
    "Ringkas data mentah menjadi deret harian per kotak dan peta bulanan 0,25° (<code>scripts/01_reduksi_data.py</code>).",
    "Hitung klimatologi harian, haluskan 7 hari, lalu hitung simpangan SST dari rata-rata tahunan klimatologi tiap kotak.",
    "Tentukan awal musim: hari pertama sejak 1 April ketika simpangan ≤ {c.settings.thr_C:1} °C selama minimal {c.settings.minrun_days:0} hari. Akhir musim: hari terakhir periode dingin terakhir (minimal {c.settings.minrun_days:0} hari) sehingga jeda hangat singkat di tengah musim tidak dihitung sebagai akhir. Ambang diuji pada −0,3 dan −1,0 °C.",
    "Laju rambat: regresi tanggal awal terhadap jarak sepanjang pantai. Klorofil dipakai sebagai cek silang (ambang 1,5 kali median tahunan).",
    "Angin: angin 10 m ERA5 per jam dirata-ratakan harian (<code>scripts/00_era5_harian.py</code>), diubah menjadi tegangan angin dengan rumus bulk (ρₐ = 1,22 kg/m³, C_D = 1,2 × 10⁻³), lalu diproyeksikan ke arah sejajar pantai tiap kotak. Awal angin: hari pertama tegangan ≥ 50% puncak musiman. Peta vektor angin dan fluks panas memakai ERA5 bulanan.",
    "c₁ dan R: mode-1 persamaan struktur vertikal dari profil N² (TEOS-10, paket gsw) GLORYS12 rata-rata tahunan per kotak.",
    "Kelvin teramati: korelasi tertunda SLA tersaring di sepanjang jalur ekuator dan pantai.",
    "IOD dan ENSO: rata-rata DMI dan ONI September–November; komposit tahun positif, negatif, dan netral."
  ],
  limits: [
    "Klimatologi hanya 10 tahun (2015–2024), bukan 30 tahun, sehingga rata-rata acuan ikut dipengaruhi tahun ekstrem.",
    "Klorofil L4 gap-free mengisi celah awan dengan interpolasi, sehingga sebagian nilai pada musim hujan bukan pengamatan langsung.",
    "Tegangan angin dihitung dari angin ERA5 0,25°. Angin dekat pantai (efek darat-laut, topografi) tidak terwakili penuh.",
    "c₁ dihitung dari profil rata-rata tahunan. Stratifikasi musiman mengubah c₁ beberapa persen.",
    "Pengukuran lapangan yang diperlukan: mooring suhu dan arus di beberapa titik pantai (misalnya Pacitan, Cilacap, dan Sumba) untuk memastikan tanggal awal musim dan jeda angin ke SST."
  ],
  repo: "Kode dan data turunan ada di repositori GitHub kelompok. Jalankan <code>scripts/01_reduksi_data.py</code> (perlu data mentah) lalu <code>scripts/02_analisis.py</code> untuk membuat ulang semua file di <code>data/derived/</code>.",
  teamnote: "Semua anggota mengerjakan seluruh tahap bersama: unduh dan pengolahan data, analisis, dashboard, dan ringkasan teknis.",
  team: [["Andi Ramzi Ghaisan", "12923078"], ["Adrevi Chepa Muhammad", "12923085"], ["Al May Rafi Izdhihar", "12923089"], ["Andi Muyassar Alfarizi Hatta", "12923103"], ["Jabat Hardipa Berutu", "12923110"]]
};
