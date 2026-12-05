# Proposal H3 Kelompok 10: Kapan upwelling dimulai di selatan Sumatra, Jawa, dan Nusa Tenggara?

UAS Oseanografi Pantai (OSPAN), FITB ITB · Kelompok 10 · 5 Desember 2026

**Pertanyaan KKP:** kapan musim upwelling dimulai dan berakhir di tiap wilayah pantai selatan (100–125° BT; 6–12° LS)? **Klaim yang diuji:** "Upwelling terjadi serentak di sepanjang pantai selatan begitu angin tenggara datang."

## 1. Mekanisme
Angin tenggara musim timur yang bertiup sejajar pantai mendorong transpor Ekman ke arah laut lepas. Air permukaan yang pergi diganti air dingin dari bawah termoklin di pita selebar radius deformasi R. Air dingin baru tampak di permukaan setelah termoklin terangkat cukup jauh, sehingga ada jeda T₀ antara datangnya angin dan turunnya SST. Selain angin lokal, jet ekuator Samudra Hindia yang muncul dua kali setahun (Wyrtki, 1973) membangkitkan gelombang Kelvin yang merambat ke timur sepanjang pantai Sumatra dan Jawa (Sprintall dkk., 2000). Gelombang Kelvin *downwelling* menekan termoklin, sehingga dapat menunda atau mengakhiri upwelling. Kekuatan upwelling juga bervariasi antartahun mengikuti ENSO (Susanto dkk., 2001) dan IOD. Angin juga memperdalam lapisan campuran, yang ikut menentukan seberapa cepat air dingin mencapai permukaan.

## 2. Hipotesis
- **H1.** Awal upwelling **tidak serentak**: dimulai di Nusa Tenggara dan bergeser **ke barat** hingga Sumatra dengan laju sekitar 49 km/hari. Laju ini jauh lebih lambat daripada gelombang Kelvin (sekitar 166 km/hari, ke timur), sehingga awal musim dikendalikan angin lokal, bukan Kelvin.
- **H2.** Penurunan SST muncul sekitar **18 hari** setelah angin tenggara sejajar pantai mulai bertiup (T₀).
- **H3.** Akhir musim hampir serentak dan bergeser **ke timur**, dipicu gelombang Kelvin *downwelling* sekitar November. Pada tahun IOD positif musim berakhir sekitar 30 hari lebih lambat dan pendinginan bertambah sekitar 1 °C.
- **Putusan klaim yang diprediksi: salah sebagian.** Angin tenggara memang pemicunya, tetapi upwelling tidak serentak dan tidak langsung.

## 3. Prediksi kuantitatif (dikunci)
| Besaran | Rumus | Prediksi |
|---|---|---|
| Parameter Coriolis di 8° LS | f = 2Ω sin φ | −2,03 × 10⁻⁵ s⁻¹ |
| Tegangan angin sejajar pantai | τ = ρₐ C_D U² | 0,062 N m⁻² |
| Transpor Ekman per meter pantai | M = τ / (ρ₀ \|f\|) | 2,97 m² s⁻¹ |
| Kecepatan Kelvin baroklinik (2 lapis) | c₁ = √(g′ H₁H₂ / (H₁ + H₂)) | 1,92 m s⁻¹ (166 km/hari) |
| Radius deformasi | R = c₁ / \|f\| | 95 km |
| Kecepatan upwelling pantai | w_E = M / R | 2,7 m/hari |
| Jeda angin ke SST | T₀ = Δh / w_E | 18 hari |
| Kedalaman lapisan campuran oleh angin | h = 1,7 u* / √(N\|f\|) (Pollard dkk., 1973) | 21 m dalam sekitar 1,8 hari |
| Waktu tempuh Kelvin 100–125° BT | L / c₁ (L ≈ 2.756 km) | 16,6 hari |
| Sebaran awal upwelling timur ke barat | hipotesis H1 | 45 hari, sekitar 49 km/hari ke barat |
| Anomali SST puncak musim | hipotesis orde besaran | sekitar −1,5 °C |

**Asumsi masukan:** φ = 8° LS; U = 6,5 m s⁻¹; ρₐ = 1,22 kg m⁻³; C_D = 1,2 × 10⁻³ (Large dan Pond, 1981); ρ₀ = 1025 kg m⁻³; H₁ = 100 m; H₂ = 3000 m; Δρ = 4 kg m⁻³ (g′ = 0,038 m s⁻²; N = √(g′/H₁) = 0,020 s⁻¹); Δh = 50 m; awal upwelling hipotesis 30 Mei di 122° BT dan 14 Juli di 102° BT. Semua angka dihitung oleh `scripts/b1_predictions.py` dan disimpan di `data/derived/b1_predictions.json` pada commit pertama repositori, sebelum data dianalisis.

## 4. Cara menguji
Data 2015–2024: SLA (D3), SST (D4), klorofil-a (D5), GLORYS12 (D6), angin dan fluks ERA5 (D7), DMI dan ONI (D10). Tanggal mulai dan akhir upwelling ditentukan per 1° bujur dari ambang anomali SST dan klorofil di pita pantai. Arah dan laju rambat dibaca dari diagram Hovmöller bujur–waktu, lalu dibandingkan dengan tanggal mulai angin sejajar pantai dan dengan rambatan sinyal Kelvin pada SLA. Tahun IOD dan ENSO dibandingkan dengan klimatologi.

## Daftar pustaka
- Large, W. G. dan Pond, S. (1981): Open ocean momentum flux measurements in moderate to strong winds, *Journal of Physical Oceanography*, **11**, 324–336. https://doi.org/10.1175/1520-0485(1981)011<0324:OOMFMI>2.0.CO;2
- Pollard, R. T., Rhines, P. B., dan Thompson, R. O. R. Y. (1973): The deepening of the wind-mixed layer, *Geophysical Fluid Dynamics*, **4**, 381–404. https://doi.org/10.1080/03091927208236105
- Sprintall, J., Gordon, A. L., Murtugudde, R., dan Susanto, R. D. (2000): A semiannual Indian Ocean forced Kelvin wave observed in the Indonesian seas in May 1997, *Journal of Geophysical Research: Oceans*, **105**, 17217–17230. https://doi.org/10.1029/2000JC900065
- Susanto, R. D., Gordon, A. L., dan Zheng, Q. (2001): Upwelling along the coasts of Java and Sumatra and its relation to ENSO, *Geophysical Research Letters*, **28**, 1599–1602. https://doi.org/10.1029/2000GL011844
- Wyrtki, K. (1973): An equatorial jet in the Indian Ocean, *Science*, **181**, 262–264. https://doi.org/10.1126/science.181.4096.262
