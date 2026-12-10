/* v2. Teks naratif dashboard. Angka TIDAK diketik di sini: setiap {c.x.y:d} diisi dari data/derived/calc.json.
   {doy:c.x} = tanggal dari hari ke-x dalam setahun; {abs:c.x:d} = nilai mutlak; d = jumlah desimal. */
window.NARR = {
  summary: `
<p><b>Musim [[upwelling]] tidak dimulai serentak.</b> Air dingin muncul paling awal di Nusa Tenggara Timur, sekitar {doy:c.regions.NTT.onset_doy}, lalu bergeser ke barat: Jawa Tengah sekitar {doy:c.regions.Jawa Tengah.onset_doy}, Jawa Barat sekitar {doy:c.regions.Jawa Barat.onset_doy}, dan pantai Sumatra baru sekitar {doy:c.regions.Sumatra.onset_doy}. Ujung timur dan ujung barat berselisih sekitar {c.onset.sst_spread_days:0} hari.</p>
<p><b>Angin tenggara pemicunya, tetapi laut tidak langsung dingin.</b> Suhu permukaan laut ([[SST]]) biasanya baru turun sekitar {c.wind.lag_median_days:0} hari setelah angin di pantai yang sama bertiup kencang. Di Jawa jedanya paling panjang, kemungkinan karena [[termoklin]] sedang ditekan [[gelombang Kelvin]] dari Samudra Hindia.</p>
<p><b>Musim juga berakhir dari timur ke barat.</b> Air kembali hangat sekitar {doy:c.regions.NTT.end_doy} di NTT dan sekitar {doy:c.regions.Sumatra.end_doy} di Sumatra.</p>
<p><b>Tiap tahun bisa berbeda jauh.</b> Pada tahun [[IOD]] positif musimnya rata-rata {c.interannual.composite_iod.duration_mean_days.positif:0} hari, pada tahun IOD negatif hanya {c.interannual.composite_iod.duration_mean_days.negatif:0} hari.</p>
<p><b>Saran untuk peta prakiraan KKP:</b> pakai tanggal mulai dan akhir per wilayah seperti kalender di bawah, bukan satu tanggal untuk seluruh pantai selatan. Mulai April, pantau angin tenggara di wilayah sendiri, SST yang mulai turun, dan prakiraan IOD; kalender bisa menghitung pergeseran musim dari nilai IOD.</p>`,
  lead: "Musim [[upwelling]] tidak dimulai serentak, sehingga satu tanggal untuk seluruh pantai selatan tidak tepat. Empat temuan utama dari data 2015–2024:",
  finds: [
    {k: "spread", t: "Mulai dari timur, merambat ke barat", s: "Air dingin muncul paling awal di NTT ({doy:c.regions.NTT.onset_doy}) dan baru sampai di Sumatra {doy:c.regions.Sumatra.onset_doy}. Selisihnya {c.onset.sst_spread_days:0} hari, atau bergeser sekitar {c.onset.sst_prop.speed_km_day:0} km per hari."},
    {k: "lag", t: "Laut butuh waktu untuk dingin", s: "[[SST]] baru turun sekitar {c.wind.lag_median_days:0} hari setelah angin tenggara bertiup kencang, padahal teori sederhana menduga {c.b1.predictions.lag_wind_to_sst_days:0} hari. Di Jawa jedanya paling panjang, kemungkinan karena [[termoklin]] masih ditekan [[gelombang Kelvin]]."},
    {k: "end", t: "Berakhir juga dari timur", s: "Air kembali hangat sekitar {doy:c.regions.NTT.end_doy} di NTT dan baru {doy:c.regions.Sumatra.end_doy} di Sumatra, mengikuti melemahnya angin tenggara."},
    {k: "iod", t: "Tahun IOD positif jauh lebih panjang", s: "Musim rata-rata {c.interannual.composite_iod.duration_mean_days.positif:0} hari pada tahun [[IOD]] positif, dan hanya {c.interannual.composite_iod.duration_mean_days.negatif:0} hari pada tahun IOD negatif (korelasi DMI dengan lama musim r = {c.interannual.r_dmi_duration:2})."}
  ],
  kkp: "<b>Saran untuk peta prakiraan daerah penangkapan:</b> pakai tanggal mulai dan akhir per wilayah, bukan satu tanggal untuk seluruh pantai selatan. Mulai April, pantau tiga hal: angin tenggara di wilayah sendiri, SST yang mulai turun, dan prakiraan IOD. Kalender di bawah bisa menghitung pergeseran musim dari nilai IOD.",
  kpi: [
    {v: "{c.onset.sst_spread_days:0} hari", l: "selisih awal musim antara ujung timur dan ujung barat"},
    {v: "{c.onset.sst_prop.speed_km_day:0} km/hari", l: "laju rambat awal upwelling, {c.onset.sst_prop.direction}"},
    {v: "{c.wind.lag_median_days:0} hari", l: "jeda dari awal angin tenggara ke awal pendinginan (median)"},
    {v: "{c.kelvin_theory.c1_8S_ms:1} m/s", l: "kecepatan gelombang Kelvin baroklinik di 8° LS (≈ {c.kelvin_theory.c1_8S_km_day:0} km/hari)"}
  ],
  pred: {
    c1: "Model 2 lapis di prediksi awal hanya memakai satu loncatan densitas di 100 m. Profil N² GLORYS memperhitungkan seluruh stratifikasi sampai dasar (sekitar {c.kelvin_theory.c1_8S_min:1}–{c.kelvin_theory.c1_8S_max:1} m/s antar kotak), sehingga c₁ lebih besar.",
    R: "Mengikuti c₁ karena R = c₁/|f|.",
    ckelvin_obs: "Sinyal SLA memang merambat ke timur dari ekuator ke pantai Sumatra lalu ke NTT, tetapi lebih cepat dari c₁ mode-1. Korelasi tertunda juga menangkap bagian sinyal yang dipaksa angin di banyak tempat hampir bersamaan, sehingga laju ini kemungkinan batas atas.",
    tau: "Angin musim timur ERA5 sedikit lebih kencang dari asumsi U = 6,5 m/s (setara U ≈ {c.wind.U_equiv_peak_ms.10:1} m/s di Jawa Tengah).",
    M: "Mengikuti τ dan lintang tiap kotak.",
    speed: "Arah sesuai H1 tetapi lajunya lebih lambat dari dugaan, karena awal musim di Sumatra jauh lebih lambat dari yang dihipotesiskan (14 Juli).",
    dir: "Sesuai hipotesis H1: awal musim makin lambat ke arah barat. Ini sejalan dengan angin tenggara yang juga datang lebih dulu di timur ({c.wind.onset_prop.speed_km_day:0} km/hari ke barat).",
    end_dir: "Hipotesis 3 tidak didukung: akhir musim tidak serentak dan tidak bergerak ke timur seperti gelombang Kelvin, melainkan ikut bergeser ke barat. Akhir musim lebih mengikuti melemahnya angin daripada datangnya gelombang Kelvin.",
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
    lag: {t: "Tidak langsung", s: "[[SST]] baru turun sekitar {c.wind.lag_median_days:0} hari setelah angin tenggara di kotak yang sama mencapai separuh puncaknya. Sumber angin: {c.wind.source}."},
    iod: {t: "Berubah antartahun", s: "Tahun [[IOD]] positif ({c.interannual.years_iod_pos}) rata-rata {c.interannual.composite_iod.duration_mean_days.positif:0} hari, tahun IOD negatif ({c.interannual.years_iod_neg}) {c.interannual.composite_iod.duration_mean_days.negatif:0} hari. ", s2: "Korelasi DMI (Sep–Nov) dengan lama musim r = {c.interannual.r_dmi_duration:2}; dengan anomali SST Jun–Okt r = {c.interannual.r_dmi_sstanom:2}."}
  },
  claimnote: "Titik biru: tanggal awal pendinginan per kotak, beserta garis regresinya. Segitiga abu-abu: tanggal awal angin tenggara. Garis putus-putus merah: kalau awal musim dibawa gelombang Kelvin yang masuk dari barat (Sumatra) dengan c₁ = {c.kelvin_theory.c1_8S_ms:1} m/s, titik-titik akan mengikuti garis itu.",
  hovnote: "Warna menunjukkan simpangan dari rata-rata tahunan kotak tersebut. Titik hitam: awal pendinginan (ambang {c.settings.thr_C:1} °C, minimal {c.settings.minrun_days:0} hari berturut-turut). Lingkaran: akhir musim. Segitiga: awal angin tenggara.",
  knote: "SLA dikurangi klimatologi harian dan rata-rata bergerak 121 hari, lalu dihaluskan 5 hari. Sumbu tegak adalah jarak di sepanjang jalur dari 80° BT di ekuator ke pantai Sumatra lalu ke timur. Gelombang Kelvin tampak sebagai pita miring. Laju teramati: {c.kelvin_obs.speed_km_day:0} km/hari.",
  predlead: "Sebelum mengolah data, kami menebak angka-angka ini dengan rumus sederhana. Prediksi awal ini dikunci 5 Desember 2026 di <code>data/derived/b1_predictions.json</code>. Di sini tebakan itu dibandingkan dengan hasil data dari <code>scripts/02_analisis.py</code>.",

  /* ---- lapisan pemahaman untuk pembaca mahasiswa oseanografi tingkat awal ---- */
  mech: [
    "Angin tenggara bertiup sejajar pantai ke arah barat. Anginnya datang lebih dulu di timur.",
    "Rotasi Bumi membelokkan aliran air permukaan ke kiri arah angin (belahan bumi selatan), sehingga air permukaan terdorong menjauhi pantai. Aliran ini disebut [[transpor Ekman]].",
    "Air dingin dan kaya nutrien dari bawah [[termoklin]] naik mengisi kekosongan di pita pantai selebar sekitar {c.kelvin_theory.R_8S_km:0} km ([[radius deformasi]]).",
    "Prosesnya butuh waktu: SST baru turun sekitar {c.wind.lag_median_days:0} hari setelah angin bertiup. [[Gelombang Kelvin]] dari Samudra Hindia bisa menekan termoklin dan menunda upwelling."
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
    speed: "Arahnya benar, tetapi Sumatra mulai jauh lebih lambat dari dugaan.",
    dir: "Sesuai: awal musim makin lambat ke arah barat.",
    end_dir: "Akhir musim ikut bergeser ke barat, bukan ke timur seperti dugaan.",
    spread: "Selisih timur\u2013barat lebih dari dua kali dugaan.",
    lag: "Laut butuh waktu lebih lama, terutama di Jawa; NTT dekat teori.",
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
    ["awal upwelling", "Awal upwelling", "Hari pertama sejak 1 April ketika SST kotak itu {abs:c.settings.thr_C:1} \u00b0C atau lebih di bawah rata-rata tahunannya selama minimal {c.settings.minrun_days:0} hari berturut-turut."],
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
    mech: "Air yang naik saat upwelling membawa nutrien. Begitu nutrien sampai di lapisan yang terkena cahaya, fitoplankton tumbuh berlipat dalam beberapa hari sampai dua minggu, dan klorofil-a naik. Saat angin melemah dan nutrien habis, kesuburan turun lebih dulu daripada suhu.",
    finds: [
      {k: "peak", t: "Puncak subur dekat puncak dingin", s: "Klorofil mencapai puncak sekitar {h.obs.peak_lag:0} hari setelah SST terdingin (median 25 kotak). Di NTT puncaknya sekitar {doy:h.regions.NTT.peak}, di Jawa Timur–Bali {doy:h.regions.Jawa Timur-Bali.peak}."},
      {k: "mag", t: "Paling subur di Jawa Timur–Bali", s: "Di puncak musim, klorofil naik sekitar {h.obs.peak_ratio:1} kali dari median tahunannya. Puncak tertinggi di {h.peak_region}, sekitar {h.regions.Jawa Timur-Bali.peak_mg:2} mg/m³."},
      {k: "dur", t: "Masa subur lebih pendek", s: "Musim subur mulai sekitar {h.obs.onset_lag:0} hari setelah air dingin datang, dan secara keseluruhan sekitar {h.obs.season_short:0} hari lebih pendek dari musim dingin SST."},
      {k: "iod", t: "Tahun IOD positif jauh lebih subur", s: "Rata-rata klorofil Juni–Oktober pada tahun IOD positif {h.composite_iod.positif:1} kali rata-ratanya, pada tahun IOD negatif hanya {h.composite_iod.negatif:1} kali. Korelasi dengan DMI Sep–Nov r = {h.r_dmi_son:2}."}
    ],
    kkp: "<b>Untuk jadwal penangkapan pelagis kecil:</b> kesuburan mulai naik sekitar {h.obs.onset_lag:0} hari setelah air mulai dingin, dan memuncak hampir bersamaan dengan saat air paling dingin. Masa subur berakhir lebih awal daripada suhu. Pada tahun yang diprakirakan IOD positif, siapkan musim yang lebih panjang dan lebih subur; pada tahun IOD negatif, klorofil musim timur rata-rata hanya {h.composite_iod.negatif:1} kali normal.",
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
  team: [["Andi Ramzi Ghaisan", "12923078"], ["Adrevi Chepa Muhammad", "12923085", "img/tim/12923085.jpg"], ["Al May Rafi Izdhihar", "12923089"], ["Andi Muyassar Alfarizi Hatta", "12923103"], ["Jabat Hardipa Berutu", "12923110"]]
};
