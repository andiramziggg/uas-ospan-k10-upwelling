/* Teks naratif dashboard. Angka TIDAK diketik di sini: setiap {c.x.y:d} diisi dari data/derived/calc.json.
   {doy:c.x} = tanggal dari hari ke-x dalam setahun; {abs:c.x:d} = nilai mutlak; d = jumlah desimal. */
window.NARR = {
  summary: `
<p><b>Musim [[upwelling]] tidak dimulai serentak.</b> Air dingin muncul paling awal di Nusa Tenggara Timur, sekitar {doy:c.regions.NTT.onset_doy}, lalu bergeser ke barat: Jawa Tengah sekitar {doy:c.regions.Jawa Tengah.onset_doy}, Jawa Barat sekitar {doy:c.regions.Jawa Barat.onset_doy}, dan pantai Sumatra baru sekitar {doy:c.regions.Sumatra.onset_doy}. Ujung timur dan ujung barat berselisih sekitar {c.onset.sst_spread_days:0} hari.</p>
<p><b>Angin tenggara pemicunya, tetapi laut tidak langsung dingin.</b> Angin sejajar pantai mulai dominan memicu upwelling sekitar {doy:c.wind.onset_by_region.NTT} di NTT dan {doy:c.wind.onset_by_region.Sumatra} di Sumatra (titik terendah [[indeks upwelling kumulatif]]), tetapi suhu permukaan laut ([[SST]]) baru turun melewati ambang sekitar {c.wind.lag_median_days:0} hari kemudian. Cara kedua, korelasi tertunda antara angin dan pendinginan, memberi jeda sekitar {c.wind.lag_xcorr_median_days:0} hari. Jeda di Jawa lebih panjang daripada di NTT, kemungkinan karena [[termoklin]] sedang ditekan [[gelombang Kelvin]] dari Samudra Hindia.</p>
<p><b>Musim juga berakhir dari timur ke barat.</b> Air kembali hangat sekitar {doy:c.regions.NTT.end_doy} di NTT dan sekitar {doy:c.regions.Sumatra.end_doy} di Sumatra.</p>
<p><b>Tiap tahun bisa berbeda jauh.</b> Pada tahun [[IOD]] positif musimnya rata-rata {c.interannual.composite_iod.duration_mean_days.positif:0} hari, pada tahun IOD negatif hanya {c.interannual.composite_iod.duration_mean_days.negatif:0} hari.</p>
<p><b>Saran untuk peta prakiraan KKP:</b> pakai tanggal awal dan akhir musim per wilayah seperti tabel di samping, bukan satu tanggal untuk seluruh pantai selatan. Mulai April, pantau angin tenggara di wilayah sendiri, SST yang mulai turun, dan prakiraan IOD.</p>`,
  kpi: [
    {v: "{c.onset.sst_spread_days:0} hari", l: "selisih awal musim antara ujung timur dan ujung barat"},
    {v: "{c.onset.sst_prop.speed_km_day:0} km/hari", l: "laju rambat awal upwelling, {c.onset.sst_prop.direction} (± {c.onset.sst_prop.speed_se_km_day:0} km/hari)"},
    {v: "{c.wind.lag_median_days:0} hari", l: "jeda dari awal musim angin (indeks upwelling kumulatif) ke awal pendinginan, median"},
    {v: "{c.kelvin_theory.c1_8S_ms:1} m/s", l: "kecepatan gelombang Kelvin baroklinik di 8° LS (≈ {c.kelvin_theory.c1_8S_km_day:0} km/hari)"}
  ],
  pred: {
    c1: "Model 2 lapis di proposal hanya memakai satu loncatan densitas di 100 m. Profil N² GLORYS memperhitungkan seluruh stratifikasi sampai dasar (sekitar {c.kelvin_theory.c1_8S_min:1}–{c.kelvin_theory.c1_8S_max:1} m/s antar kotak), sehingga c₁ lebih besar.",
    R: "Mengikuti c₁ karena R = c₁/|f|.",
    ckelvin_obs: "Sinyal SLA memang merambat ke timur dari ekuator ke pantai Sumatra lalu ke NTT, tetapi lebih cepat dari c₁ mode-1. Korelasi tertunda juga menangkap bagian sinyal yang dipaksa angin di banyak tempat hampir bersamaan, sehingga laju ini kemungkinan batas atas.",
    tau: "Angin musim timur ERA5 sedikit lebih kencang dari asumsi U = 6,5 m/s (setara U ≈ {c.wind.U_equiv_peak_ms.10:1} m/s di Jawa Tengah).",
    M: "Mengikuti τ dan lintang tiap kotak.",
    speed: "Dengan ambang persentil ke-25 per kotak, laju data ({c.onset.sst_prop.speed_km_day:0} ± {c.onset.sst_prop.speed_se_km_day:0} km/hari) dekat dengan prediksi. Dengan ambang tetap lama, lajunya hanya {c.onset.sst_prop_old.speed_km_day:0} km/hari, jadi angka ini peka terhadap definisi awal musim.",
    dir: "Sesuai hipotesis H1: awal musim makin lambat ke arah barat. Ini sejalan dengan angin tenggara yang juga datang lebih dulu di timur ({c.wind.onset_prop.speed_km_day:0} km/hari ke barat).",
    end_dir: "Hipotesis H3 tidak didukung: akhir musim tidak serentak dan tidak bergerak ke timur seperti gelombang Kelvin, melainkan ikut bergeser ke barat. Akhir musim lebih mengikuti melemahnya angin daripada datangnya gelombang Kelvin.",
    spread: "Lebih besar dari dugaan, terutama karena kotak Sumatra baru mendingin sekitar {doy:c.regions.Sumatra.onset_doy}.",
    lag: "Jauh lebih lama dari T₀ teori. Dengan awal angin dari titik terendah indeks upwelling kumulatif (Bograd dkk., 2009) jedanya {c.wind.lag_median_days:0} hari; dengan korelasi tertunda (Chen dkk., 2015) {c.wind.lag_xcorr_median_days:0} hari. Kedua cara memberi jeda lebih pendek di NTT ({c.wind.lag_by_region.NTT:0} dan {c.wind.lag_xcorr_by_region.NTT:0} hari) daripada di Jawa Tengah ({c.wind.lag_by_region.Jawa Tengah:0} dan {c.wind.lag_xcorr_by_region.Jawa Tengah:0} hari). Profil GLORYS menunjukkan penyebabnya. Di Jawa Tengah, isoterm 20 °C justru mendalam dari April ({c.kelvin_theory.D20_region_m.Jawa Tengah.apr:0} m) ke Juni ({c.kelvin_theory.D20_region_m.Jawa Tengah.jun:0} m) walaupun angin tenggara sudah bertiup, dan baru terangkat pada Agustus ({c.kelvin_theory.D20_region_m.Jawa Tengah.aug:0} m). Di NTT, isoterm itu sudah naik dari April ({c.kelvin_theory.D20_region_m.NTT.apr:0} m) ke Juni ({c.kelvin_theory.D20_region_m.NTT.jun:0} m). Pendalaman termoklin Mei–Juni di Jawa sejalan dengan gelombang Kelvin downwelling dari Samudra Hindia (Sprintall dkk., 2000), sehingga angin lokal perlu lebih lama untuk mengangkat air dingin sampai melewati ambang persentil ke-25.",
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
    spread: {t: "Tidak serentak", s: "Awal upwelling di kotak paling timur dan paling barat berselisih {c.onset.sst_spread_days:0} hari, jauh di atas batas 14 hari (skala waktu satu event upwelling, 2–4 minggu). Awal musim bergeser {c.onset.sst_prop.direction} sekitar {c.onset.sst_prop.speed_km_day:0} ± {c.onset.sst_prop.speed_se_km_day:0} km/hari (R² = {c.onset.sst_prop.r2:2})."},
    lag: {t: "Tidak langsung", s: "[[SST]] baru turun sekitar {c.wind.lag_median_days:0} hari setelah awal musim angin menurut [[indeks upwelling kumulatif]] di kotak yang sama. Dengan korelasi tertunda antara tegangan angin dan pendinginan, jedanya sekitar {c.wind.lag_xcorr_median_days:0} hari. Keduanya jauh di atas batas 7 hari untuk tanggapan yang dianggap langsung. Sumber angin: {c.wind.source}."},
    iod: {t: "Berubah antartahun", s: "Tahun [[IOD]] positif ({c.interannual.years_iod_pos}) rata-rata {c.interannual.composite_iod.duration_mean_days.positif:0} hari, tahun IOD negatif ({c.interannual.years_iod_neg}) {c.interannual.composite_iod.duration_mean_days.negatif:0} hari. ", s2: "Korelasi DMI (Sep–Nov) dengan lama musim r = {c.interannual.r_dmi_duration:2} ({pv:c.interannual.p_dmi_duration}, 10 tahun); dengan anomali SST Jun–Okt r = {c.interannual.r_dmi_sstanom:2} ({pv:c.interannual.p_dmi_sstanom}). Uji t Welch IOD positif lawan negatif: {pv:c.claim.evidence.2.welch_p}, tetapi hanya {c.claim.evidence.2.n_pos:0} lawan {c.claim.evidence.2.n_neg:0} tahun."}
  },
  claimnote: "Titik biru: tanggal awal pendinginan per kotak, beserta garis regresinya. Segitiga abu-abu: awal musim angin (titik terendah indeks upwelling kumulatif). Garis putus-putus merah: kalau awal musim dibawa gelombang Kelvin yang masuk dari barat (Sumatra) dengan c₁ = {c.kelvin_theory.c1_8S_ms:1} m/s, titik-titik akan mengikuti garis itu.",
  hovnote: "Warna menunjukkan simpangan dari rata-rata tahunan kotak tersebut. Titik hitam: awal pendinginan (simpangan di bawah persentil ke-25 simpangan SST kotak itu, median {c.settings.thr_C_median:1} °C, minimal {c.settings.minrun_days:0} hari berturut-turut). Lingkaran: akhir musim. Segitiga: awal musim angin (titik terendah indeks upwelling kumulatif).",
  knote: "SLA dikurangi klimatologi harian, lalu disaring band-pass 20–90 hari (Butterworth orde 4) supaya tinggal sinyal intramusiman. Sumbu tegak adalah jarak di sepanjang jalur dari 80° BT di ekuator ke pantai Sumatra lalu ke timur. Gelombang Kelvin tampak sebagai pita miring. Laju teramati: {c.kelvin_obs.speed_km_day:0} ± {c.kelvin_obs.speed_se_km_day:0} km/hari, dari {c.kelvin_obs.n_used:0} titik dengan korelasi bermakna.",
  predlead: "Sebelum mengolah data, kami menebak angka-angka ini dengan rumus sederhana (proposal H3, <code>data/derived/b1_predictions.json</code>). Di sini tebakan itu dibandingkan dengan hasil data dari <code>scripts/02_analisis.py</code>.",

  /* ---- lapisan pemahaman untuk pembaca mahasiswa oseanografi tingkat awal ---- */
  mech: [
    "Angin tenggara bertiup sejajar pantai ke arah barat. Anginnya datang lebih dulu di timur.",
    "Rotasi Bumi membelokkan aliran air permukaan ke kiri arah angin (belahan bumi selatan), sehingga air permukaan terdorong menjauhi pantai. Aliran ini disebut [[transpor Ekman]].",
    "Air dingin dan kaya nutrien dari bawah [[termoklin]] naik mengisi kekosongan di pita pantai selebar sekitar {c.kelvin_theory.R_8S_km:0} km ([[radius deformasi]]).",
    "Prosesnya butuh waktu: SST baru turun sekitar {c.wind.lag_median_days:0} hari setelah angin mulai dominan. [[Gelombang Kelvin]] dari Samudra Hindia bisa menekan termoklin dan menunda upwelling."
  ],
  guide: [
    ["peta", "Peta interaktif", "Lihat SST, klorofil, muka laut, dan angin bulan demi bulan."],
    ["deret", "Deret waktu", "Ikuti kapan tiap kotak pantai mendingin, dan jejak gelombang Kelvin."],
    ["prediksi", "Prediksi vs hasil", "Bandingkan tebakan proposal dengan hasil data, dan kenapa meleset."],
    ["klaim", "Uji klaim", "Putusan untuk klaim \u201cupwelling serentak begitu angin datang\u201d."],
    ["kalkulator", "Bagaimana jika", "Ubah angin, lintang, atau termoklin dan lihat akibatnya."],
    ["skenario", "Skenario H8", "Jawaban untuk skenario tambahan dari dosen."],
    ["metode", "Metode dan data", "Sumber data, langkah pengolahan, keterbatasan, dan kamus istilah."]
  ],
  gist: {
    peta: "Mulai pertengahan tahun, pita biru (air dingin) dan hijau (klorofil tinggi) muncul di sepanjang pantai selatan, lebih dulu di Nusa Tenggara. Pada saat yang sama panah angin mengarah ke barat, sejajar pantai.",
    deret: "Di diagram pertama, titik hitam (awal upwelling) membentuk garis miring: makin ke barat, makin lambat. Di diagram terakhir, pita miring menunjukkan gelombang Kelvin yang merambat ke timur sekitar {c.kelvin_obs.speed_km_day:0} km/hari.",
    klaim: "Klaim ini kami uji dengan tiga pertanyaan: apakah serentak, apakah langsung, dan apakah sama setiap tahun.",
    kalkulator: "Kalkulator ini memakai rumus sederhana dari proposal. Nilai awalnya diambil dari data lokasi kami. Geser satu masukan, lalu tebak arah perubahannya sebelum melihat angka."
  },
  howto: {
    hov: "<p>Sumbu datar adalah waktu dalam setahun, sumbu tegak adalah bujur (bawah = Sumatra, atas = NTT). Setiap baris adalah satu [[kotak pantai]].</p><p>Biru berarti lebih dingin dari rata-rata tahunan kotak itu. Kalau upwelling dimulai serentak, titik hitam akan berbaris tegak. Karena titiknya miring ke kanan bawah, awal musim makin lambat ke arah barat.</p>",
    series: "<p>Empat grafik ini berbagi sumbu waktu. Bagian yang diarsir adalah musim upwelling di kotak itu.</p><p>Saat upwelling: SST turun di bawah garis titik-titik (rata-rata), [[klorofil]] naik, [[SLA]] turun, dan lapisan campuran ([[MLD]]) menipis.</p>",
    kelvin: "<p>Sumbu tegak adalah jarak di sepanjang jalur dari ekuator Samudra Hindia ke pantai Sumatra lalu ke timur sepanjang Jawa. Pita merah = muka laut naik, biru = turun.</p><p>Pita yang miring ke kanan atas berarti sinyal bergerak menjauh dari ekuator menyusuri pantai: itulah [[gelombang Kelvin]]. Makin landai miringnya, makin lambat gelombangnya.</p>",
    claim: "<p>Kalau klaim benar, titik biru akan sejajar mendatar (tanggal sama di semua tempat) dan menempel pada segitiga (langsung setelah angin). Kenyataannya titik biru miring dan jauh di atas segitiga.</p>",
    pred: "<p>Lingkaran kosong adalah prediksi proposal, titik penuh adalah hasil data. Makin jauh jaraknya, makin besar melesetnya. \u201cCocok\u201d berarti selisihnya paling besar 15%.</p>"
  },
  layerdesc: {
    sst: "Suhu permukaan laut. Cari pita biru di dekat pantai selatan pada Juni\u2013Oktober: itulah air dingin hasil upwelling.",
    sst_anom: "SST dibanding rata-ratanya. Biru = lebih dingin dari biasanya, merah = lebih hangat.",
    chl: "Klorofil-a, penanda fitoplankton. Warna hijau-kuning di pantai selatan berarti perairan lebih subur karena nutrien terangkat.",
    sla: "Tinggi muka laut dibanding rata-ratanya. Muka laut turun di dekat pantai biasanya berarti termoklin terangkat."
  },
  predshort: {
    c1: "Model 2 lapis terlalu sederhana; stratifikasi sebenarnya membuat gelombang lebih cepat.",
    R: "Mengikuti c\u2081, karena R = c\u2081/|f|.",
    ckelvin_obs: "Sinyal muka laut merambat lebih cepat dari teori; angka data kemungkinan batas atas.",
    tau: "Angin musim timur sedikit lebih kencang dari asumsi.",
    M: "Mengikuti tegangan angin, jadi hampir tepat.",
    speed: "Arah dan laju dekat dugaan, tetapi peka terhadap definisi ambang.",
    dir: "Sesuai: awal musim makin lambat ke arah barat.",
    end_dir: "Akhir musim ikut bergeser ke barat, bukan ke timur seperti dugaan.",
    spread: "Selisih timur\u2013barat lebih besar dari dugaan.",
    lag: "Laut butuh waktu jauh lebih lama dari teori; jeda di NTT lebih pendek daripada di Jawa.",
    mld: "Lapisan campuran tidak menebal, karena upwelling mengangkat termoklin.",
    sst: "Pendinginan lebih kuat dari dugaan.",
    iod_end: "Sesuai: tahun IOD positif berakhir sekitar sebulan lebih lambat."
  },
  quiz: [
    {q: "Termoklin jauh lebih dangkal, misalnya H\u2081 = 30 m. Upwelling lebih cepat atau lebih lambat terasa?", a: "Lebih cepat. c\u2081 dan R mengecil, sehingga transpor Ekman yang sama terkumpul di pita yang lebih sempit. Kecepatan naik w = M/R membesar dan T\u2080 memendek."},
    {q: "Lokasi digeser ke dekat ekuator (\u03c6 = 2\u00b0 LS). Apa yang terjadi pada M, R, dan T\u2080?", a: "M dan R sama-sama membesar karena f mengecil, dan keduanya saling menghapus: w = \u03c4/(\u03c1\u2080c\u2081) tidak bergantung pada f, jadi T\u2080 tidak berubah. Yang berubah adalah lebar pitanya, dan lapisan campuran jadi lebih dalam."},
    {q: "Angin tenggara melemah menjadi 3 m/s. Berapa kali lebih lama jedanya?", a: "Tegangan angin sebanding U\u00b2, jadi M turun sekitar 5 kali dibanding 6,5 m/s, dan T\u2080 naik sekitar 5 kali. Geser slider U untuk memeriksa angkanya."},
    {q: "Angin berbalik arah (bertiup ke timur). Apa yang terjadi?", a: "Transpor Ekman berbalik ke arah pantai, air menumpuk di pantai, dan termoklin tertekan: downwelling, bukan upwelling. Kalkulator ini hanya menghitung besarnya, jadi arahnya harus dinalar."}
  ],
  gloss: [
    ["upwelling", "Upwelling", "Naiknya air dari lapisan bawah, yang dingin dan kaya nutrien, ke permukaan. Di pantai selatan Jawa terjadi saat angin tenggara bertiup sejajar pantai."],
    ["transpor ekman", "Transpor Ekman", "Total aliran air lapisan permukaan yang didorong angin. Karena rotasi Bumi, di belahan bumi selatan arahnya 90\u00b0 ke kiri arah angin."],
    ["termoklin", "Termoklin", "Lapisan tempat suhu turun cepat terhadap kedalaman; batas antara air hangat di atas dan air dingin di bawah. Makin dangkal termoklin, makin mudah air dingin naik."],
    ["gelombang kelvin", "Gelombang Kelvin", "Gelombang panjang yang merambat menyusuri pantai atau ekuator. Di belahan bumi selatan pantai berada di sebelah kirinya, jadi di selatan Jawa ia merambat ke timur. Gelombang ini menaikkan atau menekan termoklin."],
    ["radius deformasi", "Radius deformasi (R)", "Lebar pita pantai tempat efek upwelling dan gelombang Kelvin terasa. Dihitung dari R = c\u2081/|f|."],
    ["sst", "SST", "Sea surface temperature, suhu permukaan laut. Diukur satelit setiap hari."],
    ["sla", "SLA", "Sea level anomaly, tinggi muka laut dibanding rata-ratanya, diukur satelit altimetri. Muka laut turun biasanya berarti termoklin terangkat."],
    ["klorofil", "Klorofil-a", "Pigmen fitoplankton. Naik saat upwelling membawa nutrien ke permukaan, jadi penanda kesuburan perairan."],
    ["mld", "MLD (lapisan campuran)", "Mixed layer depth: lapisan atas yang suhunya hampir seragam karena diaduk angin dan gelombang."],
    ["iod", "IOD", "Indian Ocean Dipole: beda suhu permukaan antara Samudra Hindia bagian barat dan timur. Saat IOD positif, perairan dekat Indonesia lebih dingin dan angin tenggara lebih kuat."],
    ["enso", "ENSO", "El Ni\u00f1o\u2013Southern Oscillation, variasi suhu Pasifik tropis. El Ni\u00f1o cenderung memperkuat upwelling di selatan Jawa."],
    ["kotak pantai", "Kotak pantai", "Satu dari 25 area analisis selebar 1\u00b0 bujur, dari garis pantai sampai 100 km ke laut."],
    ["klimatologi", "Klimatologi", "Rata-rata tiap hari atau bulan dalam setahun dari banyak tahun (di sini 2015\u20132024). Menggambarkan tahun yang \u201cbiasa\u201d."],
    ["simpangan", "Simpangan atau anomali", "Selisih nilai dari rata-ratanya. Simpangan SST negatif berarti lebih dingin dari rata-rata."],
    ["awal upwelling", "Awal upwelling", "Hari pertama sejak 1 April ketika simpangan SST kotak itu berada di bawah persentil ke-25 simpangan hariannya (median 25 kotak {c.settings.thr_C_median:1} \u00b0C) selama minimal {c.settings.minrun_days:0} hari berturut-turut."],
    ["persentil", "Persentil ke-25", "Nilai yang lebih kecil dari 75% data. Di sini: batas simpangan SST yang hanya dilewati pada seperempat hari paling dingin di kotak itu."],
    ["indeks upwelling kumulatif", "Indeks upwelling kumulatif", "Jumlah tegangan angin sejajar pantai sejak 1 Januari. Titik terendahnya menandai hari setelah angin pemicu upwelling mulai dominan (Bograd dkk., 2009)."],
    ["tegangan angin", "Tegangan angin (\u03c4)", "Gaya dorong angin per luas permukaan laut, dalam N/m\u00b2. Sebanding dengan kuadrat kecepatan angin."],
    ["hovmoller", "Diagram Hovm\u00f6ller", "Grafik dengan satu sumbu tempat dan satu sumbu waktu. Pola miring berarti sesuatu bergerak dari satu tempat ke tempat lain."],
    ["c1", "c\u2081 (kecepatan Kelvin baroklinik)", "Kecepatan rambat naik-turunnya termoklin sebagai gelombang Kelvin mode pertama."],
    ["coriolis", "Coriolis (f)", "Efek rotasi Bumi yang membelokkan arus. Nol di ekuator dan makin besar ke arah kutub."]
  ],
  h8: `<p><b>Skenario tambahan dari dosen akan diumumkan pada H8.</b> Bagian ini akan diisi dengan pertanyaan skenario, jawaban dengan kerangka yang sama (data, hitungan, kesimpulan), dan grafik pendukung.</p>`,
  steps: [
    "Unduh data dengan <code>Download_Data_UAS_K10.ipynb</code> dan <code>Download_ERA5_*.ipynb</code>. ID produk, versi, domain, dan tanggal unduh tercatat di tabel Dataset.",
    "Tentukan 25 kotak pantai per 1° bujur (100–125° BT): pita 0–100 km dari pantai selatan daratan besar, dengan masker daratan dari SST ESA CCI.",
    "Ringkas data mentah menjadi deret harian per kotak dan peta bulanan 0,25° (<code>scripts/01_reduksi_data.py</code>).",
    "Hitung klimatologi harian, haluskan 7 hari, lalu hitung simpangan SST dari rata-rata tahunan klimatologi tiap kotak.",
    "Tentukan awal musim: hari pertama antara 1 April dan 30 November ketika simpangan berada di bawah persentil ke-25 simpangan SST harian kotak itu, dihitung dari semua hari 2015–2024 (median 25 kotak {c.settings.thr_C_median:1} °C; Herdiyeni dkk., 2026), selama minimal {c.settings.minrun_days:0} hari berturut-turut. Cara yang sama dipakai untuk klimatologi dan untuk tiap tahun; tahun yang tidak punya periode dingin sepanjang itu ditandai \u201ctidak terdeteksi\u201d. Akhir musim: hari terakhir periode dingin terakhir (minimal {c.settings.minrun_days:0} hari) sehingga jeda hangat singkat di tengah musim tidak dihitung sebagai akhir. Ambang diuji pada persentil ke-20 dan ke-30, dan pada ambang tetap lama {c.settings.thr_C_old:1} °C.",
    "Laju rambat: regresi tanggal awal terhadap jarak sepanjang pantai; galat baku laju dari galat baku kemiringan regresi. Klorofil dipakai sebagai cek silang: awal subur = klorofil di atas 1,5 kali median tahunan kotak itu selama minimal {c.settings.minrun_days:0} hari (ambang relatif terhadap median, mengikuti pendekatan Siegel dkk., 2002, dan Racault dkk., 2012).",
    "Angin: angin 10 m ERA5 per jam dirata-ratakan harian (<code>scripts/00_era5_harian.py</code>), diubah menjadi tegangan angin dengan rumus bulk (ρₐ = 1,22 kg/m³, C_D = 1,2 × 10⁻³), lalu diproyeksikan ke arah sejajar pantai tiap kotak. Awal musim angin: titik terendah indeks upwelling kumulatif, yaitu jumlah tegangan sejajar pantai sejak 1 Januari (Bograd dkk., 2009). Jeda = awal pendinginan SST dikurangi awal musim angin di kotak yang sama, lalu diambil mediannya. Sebagai pembanding, jeda juga dihitung dengan korelasi tertunda 0–90 hari antara tegangan angin klimatologi dan pendinginan (Chen dkk., 2015). Peta vektor angin dan fluks panas memakai ERA5 bulanan.",
    "c₁ dan R: mode-1 persamaan struktur vertikal dari profil N² (TEOS-10, paket gsw) GLORYS12 rata-rata tahunan per kotak.",
    "Kelvin teramati: SLA disaring band-pass 20–90 hari (Iskandar dkk., 2005; Pujiana & McPhaden, 2020), lalu tiap titik di sepanjang jalur ekuator dan pantai dikorelasikan dengan titik acuan di ekuator 90,5° BT pada jeda −20 sampai 40 hari. Titik dipakai bila korelasi maksimumnya bermakna (p < 0,05) dengan jumlah data efektif (Bretherton dkk., 1999). Laju = kemiringan regresi jarak terhadap jeda.",
    "Lapisan campuran: MLD GLORYS Juni–September dibanding Januari–Maret; teori Pollard dkk. (1973) h = 1,7 u*/√(N f) dihitung dari tegangan angin ERA5 dan N profil GLORYS.",
    "IOD dan ENSO: rata-rata DMI dan ONI September–November; komposit tahun positif, negatif, dan netral. Tahun IOD positif bila DMI ≥ 0,4 dan negatif bila DMI ≤ −0,4; El Niño bila ONI ≥ 0,5 dan La Niña bila ONI ≤ −0,5. Korelasi diuji dengan uji t (Thomson & Emery, 2014), dan prakiraan kalender diuji dengan validasi silang tinggalkan-satu (Michaelsen, 1987).",
    "Uji klaim: \u201cserentak\u201d dibantah bila awal musim antar kotak berselisih lebih dari 14 hari (skala waktu satu event upwelling, 2–4 minggu); \u201cbegitu angin datang\u201d dibantah bila jeda lebih dari 7 hari (sekitar 4 kali π/|f|, skala tanggapan lapisan campuran; Pollard dkk., 1973). Bukti antartahun dihitung bermakna bila korelasi DMI dengan lama musim p < 0,05."
  ],
  limits: [
    "Klimatologi hanya 10 tahun (2015–2024), bukan 30 tahun, sehingga rata-rata acuan ikut dipengaruhi tahun ekstrem.",
    "Klorofil L4 gap-free mengisi celah awan dengan interpolasi, sehingga sebagian nilai pada musim hujan bukan pengamatan langsung.",
    "Tegangan angin dihitung dari angin ERA5 0,25°. Angin dekat pantai (efek darat-laut, topografi) tidak terwakili penuh.",
    "c₁ dihitung dari profil rata-rata tahunan. Stratifikasi musiman mengubah c₁ beberapa persen.",
    "Ambang persentil ke-25 dihitung per kotak, sehingga tiap kotak menghabiskan porsi hari yang sama di bawah ambang. Lama musim antar kotak karena itu sebagian ikut ditentukan oleh definisinya; bandingkan dengan uji sensitivitas dan ambang tetap lama.",
    "Korelasi antartahun memakai 10 tahun dan komposit IOD hanya {c.claim.evidence.2.n_pos:0} lawan {c.claim.evidence.2.n_neg:0} tahun, jadi nilai p dan selisih komposit perlu dibaca hati-hati. Nilai p sinyal Kelvin sedikit optimistis karena jedanya dipilih dari korelasi maksimum.",
    "Pengukuran lapangan yang diperlukan: mooring suhu dan arus di beberapa titik pantai (misalnya Pacitan, Cilacap, dan Sumba) untuk memastikan tanggal awal musim dan jeda angin ke SST."
  ],
  repo: "Kode dan data turunan ada di repositori GitHub kelompok. Jalankan <code>scripts/01_reduksi_data.py</code> (perlu data mentah) lalu <code>scripts/02_analisis.py</code> untuk membuat ulang semua file di <code>data/derived/</code>.",
  teamnote: "Semua anggota mengerjakan seluruh tahap bersama: unduh dan pengolahan data, analisis, dashboard, dan ringkasan teknis.",
  team: [["Andi Ramzi Ghaisan", "12923078"], ["Adrevi Chepa Muhammad", "12923085"], ["Al May Rafi Izdhihar", "12923089"], ["Andi Muyassar Alfarizi Hatta", "12923103"], ["Jabat Hardipa Berutu", "12923110"]]
};
