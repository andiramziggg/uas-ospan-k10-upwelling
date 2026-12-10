/* v2. Teks naratif dashboard. Angka TIDAK diketik di sini: setiap {c.x.y:d} diisi dari data/derived/calc.json.
   {doy:c.x} = tanggal dari hari ke-x dalam setahun; {abs:c.x:d} = nilai mutlak; d = jumlah desimal. */
window.NARR = {
  summary: `
<p><b>Musim [[upwelling]] tidak dimulai serentak.</b> Air dingin muncul paling awal di Nusa Tenggara Timur, sekitar {doy:c.regions.NTT.onset_doy}, lalu bergeser ke barat: Jawa Tengah sekitar {doy:c.regions.Jawa Tengah.onset_doy}, Jawa Barat sekitar {doy:c.regions.Jawa Barat.onset_doy}, dan pantai Sumatra baru sekitar {doy:c.regions.Sumatra.onset_doy}. Ujung timur dan ujung barat berselisih sekitar {c.onset.sst_spread_days:0} hari.</p>
<p><b>Angin tenggara pemicunya, tetapi laut tidak langsung dingin.</b> Angin sejajar pantai mulai dominan memicu upwelling sekitar {doy:c.wind.onset_by_region.NTT} di NTT dan {doy:c.wind.onset_by_region.Sumatra} di Sumatra (titik terendah [[indeks upwelling kumulatif]]), tetapi suhu permukaan laut ([[SST]]) baru turun melewati ambang sekitar {c.wind.lag_median_days:0} hari kemudian. Cara kedua, korelasi tertunda antara angin dan pendinginan, memberi jeda sekitar {c.wind.lag_xcorr_median_days:0} hari. Jeda di Jawa lebih panjang daripada di NTT, kemungkinan karena [[termoklin]] sedang ditekan [[gelombang Kelvin]] dari Samudra Hindia.</p>
<p><b>Musim juga berakhir dari timur ke barat.</b> Air kembali hangat sekitar {doy:c.regions.NTT.end_doy} di NTT dan sekitar {doy:c.regions.Sumatra.end_doy} di Sumatra.</p>
<p><b>Tiap tahun bisa berbeda jauh.</b> Pada tahun [[IOD]] positif musimnya rata-rata {c.interannual.composite_iod.duration_mean_days.positif:0} hari, pada tahun IOD negatif hanya {c.interannual.composite_iod.duration_mean_days.negatif:0} hari.</p>
<p><b>Saran untuk peta prakiraan KKP:</b> pakai tanggal mulai dan akhir per wilayah seperti kalender di bawah, bukan satu tanggal untuk seluruh pantai selatan. Mulai April, pantau angin tenggara di wilayah sendiri, SST yang mulai turun, dan prakiraan IOD; kalender bisa menghitung pergeseran musim dari nilai IOD.</p>`,
  lead: "Musim [[upwelling]] tidak dimulai serentak, sehingga satu tanggal untuk seluruh pantai selatan tidak tepat. Empat temuan utama dari data 2015–2024:",
  finds: [
    {k: "spread", t: "Mulai dari timur, merambat ke barat", s: "Air dingin muncul paling awal di NTT ({doy:c.regions.NTT.onset_doy}) dan baru sampai di Sumatra {doy:c.regions.Sumatra.onset_doy}. Selisihnya {c.onset.sst_spread_days:0} hari, atau bergeser sekitar {c.onset.sst_prop.speed_km_day:0} ± {c.onset.sst_prop.speed_se_km_day:0} km per hari."},
    {k: "lag", t: "Laut butuh waktu untuk dingin", s: "[[SST]] baru turun sekitar {c.wind.lag_median_days:0} hari setelah angin tenggara mulai dominan (korelasi tertunda: {c.wind.lag_xcorr_median_days:0} hari), padahal teori sederhana menduga {c.b1.predictions.lag_wind_to_sst_days:0} hari. Jeda di Jawa lebih panjang daripada di NTT, kemungkinan karena [[termoklin]] masih ditekan [[gelombang Kelvin]]."},
    {k: "end", t: "Berakhir juga dari timur", s: "Air kembali hangat sekitar {doy:c.regions.NTT.end_doy} di NTT dan baru {doy:c.regions.Sumatra.end_doy} di Sumatra, mengikuti melemahnya angin tenggara."},
    {k: "iod", t: "Tahun IOD positif jauh lebih panjang", s: "Musim rata-rata {c.interannual.composite_iod.duration_mean_days.positif:0} hari pada tahun [[IOD]] positif, dan hanya {c.interannual.composite_iod.duration_mean_days.negatif:0} hari pada tahun IOD negatif (korelasi DMI dengan lama musim r = {c.interannual.r_dmi_duration:2}, {pv:c.interannual.p_dmi_duration}, 10 tahun)."}
  ],
  kkp: "<b>Saran untuk peta prakiraan daerah penangkapan:</b> pakai tanggal mulai dan akhir per wilayah, bukan satu tanggal untuk seluruh pantai selatan. Mulai April, pantau tiga hal: angin tenggara di wilayah sendiri, SST yang mulai turun, dan prakiraan IOD. Kalender di bawah bisa menghitung pergeseran musim dari nilai IOD.",
  kpi: [
    {v: "{c.onset.sst_spread_days:0} hari", l: "selisih awal musim antara ujung timur dan ujung barat"},
    {v: "{c.onset.sst_prop.speed_km_day:0} km/hari", l: "laju rambat awal upwelling, {c.onset.sst_prop.direction} (± {c.onset.sst_prop.speed_se_km_day:0} km/hari)"},
    {v: "{c.wind.lag_median_days:0} hari", l: "jeda dari awal musim angin (indeks upwelling kumulatif) ke awal pendinginan, median"},
    {v: "{c.kelvin_theory.c1_8S_ms:1} m/s", l: "kecepatan gelombang Kelvin baroklinik di 8° LS (≈ {c.kelvin_theory.c1_8S_km_day:0} km/hari)"}
  ],
  pred: {
    c1: "Model 2 lapis di prediksi awal hanya memakai satu loncatan densitas di 100 m. Profil N² GLORYS memperhitungkan seluruh stratifikasi sampai dasar (sekitar {c.kelvin_theory.c1_8S_min:1}–{c.kelvin_theory.c1_8S_max:1} m/s antar kotak), sehingga c₁ lebih besar.",
    R: "Mengikuti c₁ karena R = c₁/|f|.",
    ckelvin_obs: "Sinyal SLA memang merambat ke timur dari ekuator ke pantai Sumatra lalu ke NTT, tetapi lebih cepat dari c₁ mode-1. Korelasi tertunda juga menangkap bagian sinyal yang dipaksa angin di banyak tempat hampir bersamaan, sehingga laju ini kemungkinan batas atas.",
    tau: "Angin musim timur ERA5 sedikit lebih kencang dari asumsi U = 6,5 m/s (setara U ≈ {c.wind.U_equiv_peak_ms.10:1} m/s di Jawa Tengah).",
    M: "Mengikuti τ dan lintang tiap kotak.",
    speed: "Dengan ambang persentil ke-25 per kotak, laju data ({c.onset.sst_prop.speed_km_day:0} ± {c.onset.sst_prop.speed_se_km_day:0} km/hari) dekat dengan prediksi. Dengan ambang tetap lama, lajunya hanya {c.onset.sst_prop_old.speed_km_day:0} km/hari, jadi angka ini peka terhadap definisi awal musim.",
    dir: "Sesuai hipotesis 1: awal musim makin lambat ke arah barat. Ini sejalan dengan angin tenggara yang juga datang lebih dulu di timur ({c.wind.onset_prop.speed_km_day:0} km/hari ke barat).",
    end_dir: "Hipotesis 3 tidak didukung: akhir musim tidak serentak dan tidak bergerak ke timur seperti gelombang Kelvin, melainkan ikut bergeser ke barat. Akhir musim lebih mengikuti melemahnya angin daripada datangnya gelombang Kelvin.",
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
  predlead: "Sebelum mengolah data, kami menebak angka-angka ini dengan rumus sederhana. Prediksi awal ini dikunci 5 Desember 2026 di <code>data/derived/b1_predictions.json</code>. Di sini tebakan itu dibandingkan dengan hasil data dari <code>scripts/02_analisis.py</code>.",

  /* ---- lapisan pemahaman untuk pembaca mahasiswa oseanografi tingkat awal ---- */
  mech: [
    "Angin tenggara bertiup sejajar pantai ke arah barat. Anginnya datang lebih dulu di timur.",
    "Rotasi Bumi membelokkan aliran air permukaan ke kiri arah angin (belahan bumi selatan), sehingga air permukaan terdorong menjauhi pantai. Aliran ini disebut [[transpor Ekman]].",
    "Air dingin dan kaya nutrien dari bawah [[termoklin]] naik mengisi kekosongan di pita pantai selebar sekitar {c.kelvin_theory.R_8S_km:0} km ([[radius deformasi]]).",
    "Prosesnya butuh waktu: SST baru turun sekitar {c.wind.lag_median_days:0} hari setelah angin mulai dominan. [[Gelombang Kelvin]] dari Samudra Hindia bisa menekan termoklin dan menunda upwelling."
  ],
  guide: [
    ["peta", "Analisis spasial", "Lihat SST, klorofil, muka laut, dan angin bulan demi bulan."],
    ["deret", "Analisis temporal", "Ikuti kapan tiap kotak pantai mendingin, dan jejak gelombang Kelvin."],
    ["prediksi", "Uji prediksi awal", "Bandingkan prediksi awal dengan hasil data, dan kenapa meleset."],
    ["klaim", "Uji klaim keserentakan", "Putusan untuk klaim \u201cupwelling serentak begitu angin datang\u201d."],
    ["kalkulator", "Analisis sensitivitas parameter", "Ubah angin, lintang, atau termoklin dan lihat akibatnya."],
    ["skenario", "Skenario kesuburan", "Kapan perairan paling subur, berapa lama, dan pengaruh IOD."],
    ["metode", "Data dan metodologi", "Sumber data, langkah pengolahan, keterbatasan, dan kamus istilah."]
  ],
  gist: {
    peta: "Mulai pertengahan tahun, pita biru (air dingin) dan hijau (klorofil tinggi) muncul di sepanjang pantai selatan, lebih dulu di Nusa Tenggara. Pada saat yang sama panah angin mengarah ke barat, sejajar pantai.",
    deret: "Di diagram pertama, titik hitam (awal upwelling) membentuk garis miring: makin ke barat, makin lambat. Di diagram terakhir, pita miring menunjukkan gelombang Kelvin yang merambat ke timur sekitar {c.kelvin_obs.speed_km_day:0} km/hari.",
    klaim: "Klaim ini kami uji dengan tiga pertanyaan: apakah serentak, apakah langsung, dan apakah sama setiap tahun.",
    kalkulator: "Kalkulator ini memakai rumus sederhana yang sama dengan prediksi awal. Nilai awalnya diambil dari data lokasi kami. Geser satu masukan dan lihat ke mana keluarannya berubah."
  },
  howto: {
    hov: "<p>Sumbu datar adalah waktu dalam setahun, sumbu tegak adalah bujur (bawah = Sumatra, atas = NTT). Setiap baris adalah satu [[kotak pantai]].</p><p>Biru berarti lebih dingin dari rata-rata tahunan kotak itu. Kalau upwelling dimulai serentak, titik hitam akan berbaris tegak. Karena titiknya miring ke kanan bawah, awal musim makin lambat ke arah barat.</p>",
    series: "<p>Empat grafik ini berbagi sumbu waktu. Bagian yang diarsir adalah musim upwelling di kotak itu.</p><p>Saat upwelling: SST turun di bawah garis titik-titik (rata-rata), [[klorofil]] naik, [[SLA]] turun, dan lapisan campuran ([[MLD]]) menipis.</p>",
    kelvin: "<p>Sumbu tegak adalah jarak di sepanjang jalur dari ekuator Samudra Hindia ke pantai Sumatra lalu ke timur sepanjang Jawa. Pita merah = muka laut naik, biru = turun.</p><p>Pita yang miring ke kanan atas berarti sinyal bergerak menjauh dari ekuator menyusuri pantai: itulah [[gelombang Kelvin]]. Makin landai miringnya, makin lambat gelombangnya.</p>",
    claim: "<p>Kalau klaim benar, titik biru akan sejajar mendatar (tanggal sama di semua tempat) dan menempel pada segitiga (langsung setelah angin). Kenyataannya titik biru miring dan jauh di atas segitiga.</p>",
    pred: "<p>Lingkaran kosong adalah prediksi awal, titik penuh adalah hasil data. Makin jauh jaraknya, makin besar melesetnya. \u201cCocok\u201d berarti selisihnya paling besar 15%.</p>"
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
  /* ---- v2: teks untuk tab 2-8 ---- */
  tabs: {
    peta: {t: "Analisis spasial", g: "Mulai pertengahan tahun, pita air dingin dan klorofil tinggi muncul di sepanjang pantai selatan, lebih dulu di Nusa Tenggara. Pada saat yang sama panah angin mengarah ke barat, sejajar pantai."},
    deret: {t: "Analisis temporal", g: "Bagaimana air dingin bisa naik, dan kapan itu terjadi di tiap kotak pantai. Gulir pelan-pelan: gambar di samping berubah mengikuti tiap langkah proses, dari angin sampai gelombang Kelvin."},
    prediksi: {t: "Uji prediksi awal", g: ""},
    klaim: {t: "Uji klaim keserentakan", g: "Klaim ini kami uji dengan tiga pertanyaan: apakah serentak, apakah langsung, dan apakah sama setiap tahun."},
    kalkulator: {t: "Analisis sensitivitas parameter", g: "Geser masukan di kanan. Gambar penampang, panah, dan angka berubah mengikuti rumus sederhana yang sama dengan prediksi awal. Nilai awal diambil dari data lokasi kami."},
    skenario: {t: "Skenario kesuburan", g: "Kapan perairan pantai selatan paling subur, berapa lama, dan seberapa besar pengaruh IOD? Skenario tambahan ini memakai klorofil-a, bukan SST dan angin."},
    metode: {t: "Data dan metodologi", g: "Semua angka di dashboard dihitung oleh skrip Python di repositori dan dibaca dari file JSON. Klik tiap tahap untuk melihat isinya."}
  },
  story: [
    {t: "Angin tenggara mulai bertiup", s: "Mulai sekitar April, angin tenggara bertiup sejajar pantai ke arah barat. Angin ini datang lebih dulu di Nusa Tenggara."},
    {t: "Air permukaan terdorong ke laut lepas", s: "Rotasi Bumi membelokkan aliran air permukaan ke kiri arah angin, jadi air terdorong menjauhi pantai. Besarnya sekitar {c.compare.4.obs:1} m² per detik untuk tiap meter garis pantai ([[transpor Ekman]])."},
    {t: "Air dingin naik dari bawah", s: "Kekosongan di dekat pantai diisi air dingin dan kaya nutrien dari bawah [[termoklin]]. Pita yang terpengaruh lebarnya sekitar {c.kelvin_theory.R_8S_km:0} km ([[radius deformasi]])."},
    {t: "Gelombang Kelvin ikut campur", s: "[[Gelombang Kelvin]] dari Samudra Hindia merambat ke timur menyusuri pantai sekitar {c.kelvin_obs.speed_km_day:0} km/hari. Pada Mei–Juni ia menekan termoklin di Jawa Tengah dari {c.kelvin_theory.D20_region_m.Jawa Tengah.apr:0} m ke {c.kelvin_theory.D20_region_m.Jawa Tengah.jun:0} m, sehingga pendinginan tertunda."},
    {t: "Laut dingin dan subur", s: "Setelah termoklin terangkat, [[SST]] turun dan [[klorofil]] naik: mulai di NTT sekitar {doy:c.regions.NTT.onset_doy}, lalu merambat ke barat sampai Sumatra sekitar {doy:c.regions.Sumatra.onset_doy}."}
  ],
  layercards: [
    ["sst", "Suhu permukaan (SST)", "Cari pita biru di dekat pantai selatan pada Juni–Oktober. Itu air dingin hasil upwelling."],
    ["sst_anom", "Simpangan SST", "Biru berarti lebih dingin dari biasanya. Pilih satu tahun untuk melihat tahun IOD positif atau negatif."],
    ["chl", "Klorofil-a", "Hijau-kuning di pantai berarti lebih subur. Polanya mengikuti pita air dingin dengan sedikit terlambat."],
    ["sla", "Muka laut (SLA)", "Biru berarti muka laut turun, tanda termoklin terangkat. Lapisan ini meluas sampai ekuator untuk melihat jalur gelombang Kelvin."]
  ],
  h8: {
    q: "Dinas KP ingin tahu <b>kapan perairan pantai selatan paling subur</b>, berapa lama masa subur bertahan, dan seberapa besar beda tahun IOD positif dan negatif, untuk menjadwalkan penangkapan ikan pelagis kecil. Skenario ini memakai variabel berbeda dari kajian utama: [[klorofil]]-a dari satelit (GlobColour L4), bukan SST dan angin.",
    mech: "Air yang naik saat upwelling membawa nutrien. Begitu nutrien sampai di lapisan yang terkena cahaya, fitoplankton tumbuh berlipat dalam beberapa hari sampai dua minggu, dan klorofil-a naik. Saat angin melemah dan pasokan nutrien berhenti, kesuburan ikut turun.",
    finds: [
      {k: "peak", t: "Puncak subur dekat puncak dingin", s: "Klorofil mencapai puncak sekitar {h.obs.peak_lag:0} hari setelah SST terdingin (median 25 kotak). Di NTT puncaknya sekitar {doy:h.regions.NTT.peak}, di Jawa Timur–Bali {doy:h.regions.Jawa Timur-Bali.peak}."},
      {k: "mag", t: "Paling subur di Jawa Timur–Bali", s: "Di puncak musim, klorofil naik sekitar {h.obs.peak_ratio:1} kali dari median tahunannya. Puncak tertinggi di {h.peak_region}, sekitar {h.regions.Jawa Timur-Bali.peak_mg:2} mg/m³."},
      {k: "dur", t: "Masa subur hampir sepanjang musim dingin", s: "Musim subur mulai sekitar {h.obs.onset_lag:0} hari setelah air dingin datang (median 25 kotak), dan musim dingin SST rata-rata hanya {h.obs.season_short:0} hari lebih panjang daripada masa subur."},
      {k: "iod", t: "Tahun IOD positif jauh lebih subur", s: "Rata-rata klorofil Juni–Oktober pada tahun IOD positif {h.composite_iod.positif:1} kali rata-ratanya, pada tahun IOD negatif hanya {h.composite_iod.negatif:1} kali. Korelasi dengan DMI Sep–Nov r = {h.r_dmi_son:2}."}
    ],
    kkp: "<b>Untuk jadwal penangkapan pelagis kecil:</b> kesuburan mulai naik sekitar {h.obs.onset_lag:0} hari setelah air mulai dingin, dan memuncak hampir bersamaan dengan saat air paling dingin. Pada tahun yang diprakirakan IOD positif, siapkan musim yang lebih panjang dan lebih subur; pada tahun IOD negatif, klorofil musim timur rata-rata hanya {h.composite_iod.negatif:1} kali normal.",
    limits: "Klorofil L4 gap-free mengisi celah awan dengan interpolasi, jadi sebagian nilai bukan pengamatan langsung. Klorofil satelit hanya mewakili lapisan atas (beberapa meter sampai puluhan meter), dan puncak di bawah permukaan tidak terlihat."
  },
  pipeline: [
    ["Unduh", "Notebook <code>Download_Data_UAS_K10.ipynb</code> dan <code>Download_ERA5_*.ipynb</code> mengambil data CMEMS, ERA5, dan indeks iklim 2015–2024 ke <code>data/raw/</code> (beberapa GB, tidak masuk repositori)."],
    ["Angin harian", "<code>scripts/00_era5_harian.py</code> merata-ratakan angin ERA5 per jam menjadi harian."],
    ["Reduksi", "<code>scripts/01_reduksi_data.py</code> meringkas data mentah menjadi deret harian per kotak pantai dan peta bulanan 0,25° di <code>data/interim/</code>."],
    ["Analisis", "<code>scripts/02_analisis.py</code> dan <code>scripts/03_h8_klorofil.py</code> menghitung semua angka (awal musim, c₁, R, jeda, IOD, H8) dan menulis <code>data/derived/*.json</code>."],
    ["Dashboard", "Halaman ini hanya membaca file JSON tersebut. Prediksi awal kajian utama dan skenario kesuburan dikunci di <code>b1_predictions.json</code> dan <code>h8_predictions.json</code> sebelum data dianalisis."]
  ],
  h8old: `<p><b>Skenario tambahan dari dosen akan diumumkan pada H8.</b> Bagian ini akan diisi dengan pertanyaan skenario, jawaban dengan kerangka yang sama (data, hitungan, kesimpulan), dan grafik pendukung.</p>`,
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
    "Uji klaim: \u201cserentak\u201d dibantah bila awal musim antar kotak berselisih lebih dari 14 hari (skala waktu satu event upwelling, 2–4 minggu); \u201cbegitu angin datang\u201d dibantah bila jeda lebih dari 7 hari (sekitar 4 kali π/|f|, skala tanggapan lapisan campuran; Pollard dkk., 1973). Bukti antartahun dihitung bermakna bila korelasi DMI dengan lama musim p < 0,05.",
    "Skenario kesuburan (<code>scripts/03_h8_klorofil.py</code>): klorofil harian per kotak dalam log₁₀, klimatologi dihaluskan 7 hari. Masa subur = klorofil di atas 1,5 kali median tahunan kotak itu selama minimal {c.settings.minrun_days:0} hari (pendekatan ambang relatif terhadap median: Siegel dkk., 2002; Racault dkk., 2012). Ambang diuji pada 1,05 kali median (median + 5%, seperti Siegel dkk.), 2 kali median, dan 2 × RMS April–Juni (Horii dkk., 2023); puncak = hari klorofil tertinggi (dihaluskan 15 hari) antara 1 April dan 31 Desember; pengaruh IOD dari rata-rata geometrik klorofil Juni–Oktober tiap tahun."
  ],
  limits: [
    "Klimatologi hanya 10 tahun (2015–2024), bukan 30 tahun, sehingga rata-rata acuan ikut dipengaruhi tahun ekstrem.",
    "Klorofil L4 gap-free mengisi celah awan dengan interpolasi, sehingga sebagian nilai pada musim hujan bukan pengamatan langsung.",
    "Tegangan angin dihitung dari angin ERA5 0,25°. Angin dekat pantai (efek darat-laut, topografi) tidak terwakili penuh.",
    "c₁ dihitung dari profil rata-rata tahunan. Stratifikasi musiman mengubah c₁ beberapa persen.",
    "Ambang persentil ke-25 dihitung per kotak, sehingga tiap kotak menghabiskan porsi hari yang sama di bawah ambang. Lama musim antar kotak karena itu sebagian ikut ditentukan oleh definisinya; bandingkan dengan uji sensitivitas dan ambang tetap lama.",
    "Korelasi antartahun memakai 10 tahun dan komposit IOD hanya {c.claim.evidence.2.n_pos:0} lawan {c.claim.evidence.2.n_neg:0} tahun, jadi nilai p dan selisih komposit perlu dibaca hati-hati. Nilai p sinyal Kelvin sedikit optimistis karena jedanya dipilih dari korelasi maksimum.",
    "Dengan ambang 1,5 kali median, {h.n_empty:0} kotak (sekitar Bali–Lombok) tidak punya tanggal awal subur pada klimatologi, sehingga median wilayah di sana dihitung dari kotak lainnya.",
    "Pengukuran lapangan yang diperlukan: mooring suhu dan arus di beberapa titik pantai (misalnya Pacitan, Cilacap, dan Sumba) untuk memastikan tanggal awal musim dan jeda angin ke SST."
  ],
  revisi: {
    lead: "Definisi berikut direvisi pada Desember 2026, <b>setelah</b> prediksi awal (5 Desember 2026) dan prediksi skenario kesuburan dikunci, supaya setiap parameter analisis punya rujukan jurnal. Prediksi yang terkunci tidak diubah; yang berubah hanya cara data diolah. Nilai versi lama tetap disimpan di <code>calc.json</code> sebagai pembanding.",
    rows: [
      ["Ambang awal upwelling", "simpangan SST ≤ {c.settings.thr_C_old:1} °C, sama untuk semua kotak", "di bawah persentil ke-25 simpangan SST harian tiap kotak (median {c.settings.thr_C_median:2} °C)", "Herdiyeni dkk. (2026)"],
      ["Durasi minimal periode dingin", "{c.settings.minrun_days_old:0} hari", "{c.settings.minrun_days:0} hari", "Herdiyeni dkk. (2026)"],
      ["Awal musim angin", "tegangan angin ≥ 50% puncak musiman", "titik terendah indeks upwelling kumulatif", "Bograd dkk. (2009)"],
      ["Jeda angin ke SST (median)", "{c.wind.lag_median_days_old:0} hari", "{c.wind.lag_median_days:0} hari; dengan korelasi tertunda {c.wind.lag_xcorr_median_days:0} hari", "Bograd dkk. (2009); Chen dkk. (2015)"],
      ["Bukti IOD di uji klaim", "selisih lama musim IOD positif dan negatif > 10 hari", "korelasi DMI Sep–Nov dengan lama musim bermakna ({pv:c.interannual.p_dmi_duration}, 10 tahun)", "Thomson & Emery (2014)"],
      ["Ambang musim subur klorofil", "1,5 × median tahunan, tanpa rujukan", "tetap 1,5 × median tahunan, kini dengan dasar pendekatan ambang relatif terhadap median; ambang 2 × RMS April–Juni ikut diuji, tetapi {h.sensitivity.horii_2rms.n_empty:0} dari 25 kotak tidak punya tanggal awal subur", "Siegel dkk. (2002); Racault dkk. (2012); Horii dkk. (2023)"],
      ["Filter sinyal Kelvin", "anomali dikurangi rata-rata bergerak 121 hari, dihaluskan 5 hari", "band-pass 20–90 hari, Butterworth orde 4", "Iskandar dkk. (2005); Pujiana & McPhaden (2020)"],
      ["Syarat titik pada regresi Kelvin", "r > 0,3 ({c.kelvin_obs.n_old:0} titik)", "p < 0,05 dengan jumlah data efektif ({c.kelvin_obs.n_used:0} titik)", "Bretherton dkk. (1999)"],
      ["Statistik pelengkap", "tidak ada", "nilai p korelasi, galat baku laju rambat, validasi silang prakiraan kalender", "Thomson & Emery (2014); Michaelsen (1987)"]
    ],
    effect: [
      ["Selisih awal musim timur–barat", "{c.onset.sst_spread_days_old:0} hari", "{c.onset.sst_spread_days:0} hari"],
      ["Laju rambat awal musim", "{c.onset.sst_prop_old.speed_km_day:0} km/hari ({c.onset.sst_prop_old.direction})", "{c.onset.sst_prop.speed_km_day:0} ± {c.onset.sst_prop.speed_se_km_day:0} km/hari ({c.onset.sst_prop.direction})"],
      ["Awal musim NTT", "{doy:c.regions.NTT.onset_doy_old}", "{doy:c.regions.NTT.onset_doy}"],
      ["Awal musim Sumatra", "{doy:c.regions.Sumatra.onset_doy_old}", "{doy:c.regions.Sumatra.onset_doy}"],
      ["Laju rambat sinyal Kelvin", "{c.kelvin_obs.speed_km_day_old:0} km/hari", "{c.kelvin_obs.speed_km_day:0} ± {c.kelvin_obs.speed_se_km_day:0} km/hari"],
      ["Pasangan kotak-tahun tanpa tanggal awal (dari 250)", "{c.onset.n_box_years_without_onset_old:0}", "{c.onset.n_box_years_without_onset:0}"],
      ["Putusan klaim", "{c.claim.verdict_old}", "{c.claim.verdict}"]
    ],
    note: "Penyesuaian terhadap rujukan: Herdiyeni dkk. (2026) memakai satu ambang persentil ke-25 untuk seluruh perairan selatan Jawa dan jendela dua minggu untuk konfirmasi dengan klorofil. Di sini ambang dihitung per kotak supaya kotak dengan pendinginan musiman lemah (Sumatra) tetap punya ambang yang setara, dan dua minggu dipakai sebagai durasi minimal. Sebagai pembanding, persentil ke-25 semua kotak digabung = {c.settings.thr_C_pooled:2} °C. Batas 7 hari untuk tanggapan “langsung” kira-kira 4 kali π/|f| = 1,8 hari di 8° LS, skala waktu tanggapan lapisan campuran terhadap angin (Pollard dkk., 1973). Jendela korelasi tertunda diperlebar dari 0–20 hari (Chen dkk., 2015, untuk sinyal intramusiman) menjadi 0–90 hari karena yang diukur di sini siklus musiman. Untuk klorofil, ambang 2 × RMS April–Juni dari Horii dkk. (2023) dirancang untuk satu pita rata-rata di selatan Jawa (106–114° BT); bila diterapkan per kotak, rata-rata ambangnya di 106–114° BT menjadi {h.sensitivity.horii_2rms.thr_mg_java:2} mg/m³ dan kotak Bali sampai NTT tidak pernah melewatinya, karena April–Juni di sana sudah masuk musim subur. Ambang median + 5% (Siegel dkk., 2002) memberi awal subur median {doy:h.sensitivity.f105.onset_median}, sekitar {abs:h.sensitivity.f105.onset_lag_median:0} hari sebelum air mendingin, sedangkan ambang 2 kali median membuat {h.sensitivity.f200.n_empty:0} kotak tanpa tanggal. Faktor 1,5 dipilih di antara keduanya."
  },
  pustaka: [
    ["Bograd, S. J., Schroeder, I., Sarkar, N., Qiu, X., Sydeman, W. J., & Schwing, F. B. (2009). Phenology of coastal upwelling in the California Current. <i>Geophysical Research Letters</i>, 36, L01602.", "10.1029/2008GL035933"],
    ["Bretherton, C. S., Widmann, M., Dymnikov, V. P., Wallace, J. M., & Bladé, I. (1999). The effective number of spatial degrees of freedom of a time-varying field. <i>Journal of Climate</i>, 12, 1990–2009.", "10.1175/1520-0442(1999)012<1990:TENOSD>2.0.CO;2"],
    ["Chen, G., Han, W., Li, Y., Wang, D., & Shinoda, T. (2015). Intraseasonal variability of upwelling in the equatorial Eastern Indian Ocean. <i>Journal of Geophysical Research: Oceans</i>, 120, 7598–7615.", "10.1002/2015JC011223"],
    ["García-Reyes, M., & Largier, J. (2010). Observations of increased wind-driven coastal upwelling off central California. <i>Journal of Geophysical Research: Oceans</i>, 115, C04011.", "10.1029/2009JC005576"],
    ["Herdiyeni, Y., Jaya, I., Atmadipoera, A. S., Ahmad, H. F., & Lumban-Gaol, A. A. H. (2026). Time-sliding window and interquartile range (IQR)-based detection of coastal upwelling events in the Southern Java, Indonesia. <i>Frontiers in Marine Science</i>, 12, 1673313.", "10.3389/fmars.2025.1673313"],
    ["Horii, T., Ueki, I., Siswanto, E., & Iskandar, I. (2023). Long-term shift and recent early onset of chlorophyll-a bloom and coastal upwelling along the southern coast of Java. <i>Frontiers in Climate</i>, 5, 1050790.", "10.3389/fclim.2023.1050790"],
    ["Iskandar, I., Mardiansyah, W., Masumoto, Y., & Yamagata, T. (2005). Intraseasonal Kelvin waves along the southern coast of Sumatra and Java. <i>Journal of Geophysical Research: Oceans</i>, 110, C04013.", "10.1029/2004JC002508"],
    ["Michaelsen, J. (1987). Cross-validation in statistical climate forecast models. <i>Journal of Climate and Applied Meteorology</i>, 26, 1589–1600.", "10.1175/1520-0450(1987)026<1589:CVISCF>2.0.CO;2"],
    ["Pollard, R. T., Rhines, P. B., & Thompson, R. O. R. Y. (1973). The deepening of the wind-mixed layer. <i>Geophysical Fluid Dynamics</i>, 4, 381–404.", "10.1080/03091927208236105"],
    ["Pujiana, K., & McPhaden, M. J. (2020). Intraseasonal Kelvin waves in the equatorial Indian Ocean and their propagation into the Indonesian seas. <i>Journal of Geophysical Research: Oceans</i>, 125, e2019JC015839.", "10.1029/2019JC015839"],
    ["Racault, M.-F., Le Quéré, C., Buitenhuis, E., Sathyendranath, S., & Platt, T. (2012). Phytoplankton phenology in the global ocean. <i>Ecological Indicators</i>, 14, 152–163.", "10.1016/j.ecolind.2011.07.010"],
    ["Siegel, D. A., Doney, S. C., & Yoder, J. A. (2002). The North Atlantic spring phytoplankton bloom and Sverdrup\u2019s critical depth hypothesis. <i>Science</i>, 296, 730–733.", "10.1126/science.1069174"],
    ["Sprintall, J., Gordon, A. L., Murtugudde, R., & Susanto, R. D. (2000). A semiannual Indian Ocean forced Kelvin wave observed in the Indonesian seas in May 1997. <i>Journal of Geophysical Research: Oceans</i>, 105(C7), 17217–17230.", "10.1029/2000JC900065"],
    ["Thomson, R. E., & Emery, W. J. (2014). <i>Data Analysis Methods in Physical Oceanography</i> (ed. ke-3). Elsevier.", "10.1016/C2010-0-66362-0"]
  ],
  repo: "Kode dan data turunan ada di repositori GitHub kelompok. Jalankan <code>scripts/01_reduksi_data.py</code> (perlu data mentah) lalu <code>scripts/02_analisis.py</code> untuk membuat ulang semua file di <code>data/derived/</code>.",
  teamnote: "Semua anggota mengerjakan seluruh tahap bersama: unduh dan pengolahan data, analisis, dashboard, dan ringkasan teknis.",
  team: [["Andi Ramzi Ghaisan", "12923078", "img/tim/12923078.jpg"], ["Adrevi Chepa Muhammad", "12923085", "img/tim/12923085.jpg"], ["Al May Rafi Izdhihar", "12923089", "img/tim/12923089.jpg"], ["Andi Muyassar Alfarizi Hatta", "12923103", "img/tim/12923103.jpg"], ["Jabat Hardipa Berutu", "12923110", "img/tim/12923110.jpg"]]
};
