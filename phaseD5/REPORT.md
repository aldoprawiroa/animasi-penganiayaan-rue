# PhaseD5 | Fase D, revisi terarah
READY_FOR_REVIEW. Keputusan pengguna masih tertunda. Frame global mulai dari nol, 60 fps. Interval inklusif. [Checkpoint](../HANDOFF.md) dan [ledger](../V2_PROGRESS.md).

## Hasil inspeksi visual
|Review|Status|Sebelum dan sesudah pada frame master yang sama|Temuan pada sampel akhir|
|---|---|---|---|
|IR-D01 MAJOR|CLOSED|[2820 / 47,00 s](../out/phaseD5/IR-D01.jpg) · [grip PNG](../out/phaseD5/2820.png)|Kepalan kosong diganti Hand R1.1 kanan, punggung tangan ke kamera, properti di antara telapak dan jari. Ada ruang antara laras dan tangan Abil.|
|IR-D02 MAJOR|CLOSED|[2350 / 39,17 s dan 3969 / 66,15 s](../out/phaseD5/IR-D02.jpg) · [normal](../out/phaseD5/r3000.png) · [ancaman](../out/phaseD5/z3462.png)|Balon terang berekor, tepi merah untuk bentakan, titik untuk pikiran. Bar situasi tetap gelap. Ekor Dinda dipendekkan secara horizontal agar lepas dari dahi.|
|IR-D03 MODERATE|CLOSED|[4264 / 71,07 s dan 4419 / 73,65 s](../out/phaseD5/IR-D03.jpg) · [ingatan](../out/phaseD5/r4264.png) · [STOP](../out/phaseD5/4419.png)|Fasad SVG hangat menggantikan detail daun dan genting. Peci melengkung. Batas jangkauan kaki mengendalikan tinggi pinggul, lengan kanan kembali di belakang dada. Langkah tetap menekuk, lutut lebih lurus saat menahan STOP.|
|IR-D04 MINOR|CLOSED|[300 / 5,00 s dan 4680 / 78,00 s](../out/phaseD5/IR-D04.jpg) · [S1](../out/phaseD5/r300.png) · [S8](../out/phaseD5/z4680.png)|Trio awal mulut tertutup tanpa air mata, mata lebih waspada setelah freeze. Tetes mengikuti kepala Abil sepanjang perjalanan pulang. Jalur dan kontak kendaraan diwarisi.|

S1 memotong ke polisi di 490, sehingga reaksi trio sesudah pemicu tidak terlihat di shot itu. [Label, pergantian panel dan bentakan](../out/phaseD5/checks0.jpg) · [insert, posisi diam dan ending](../out/phaseD5/checks1.jpg) · [uji 360×640](../out/phaseD5/mobile.jpg). S7 menahan tangan sampai 4531 lalu cut, tanpa menambah gerak menurunkan tangan. Koreksi lokal meliputi posisi peci, encoding tanda pisah, jarak ke wajah saat zoom dan jalur titik pikiran melewati sisi motor pengawal.

## Cue layar
|Scene / lokal|Isi|Pembicara, jenis dan proyeksi|
|---|---|---|
|4 / 0–221|Rui tidak bersalah!!|Dinda, normal, kiri panel atas (offset 150 + 47, skala 0,73)|
|4 / 222–368, 369–509|Sudahi pemukulannya! / DIAM!! #!@%!|Teman Rui kiri lalu polisi kanan, normal lalu bentakan, kamera tetap|
|5 / 0–138|Telfon papa Bil, telfon cepat!!|Rui di tengah kelompok kiri, darurat|
|5 / 162–310|Coba aja telfon kalau berani!|Polisi Gemuk kiri mengikuti langkah, ancaman|
|5 / 311–446|Tidak bawa HP / HP?|Abil kanan, normal. HP? reaksi terpisah di kiri|
|5 / 447–596|SEBELUMNYA / Disembunyikan agar tidak diambil polisi|Insert konteks layar penuh|
|5 / 597–830, 831–973|Coba telfon bapak kau biar kutangkap sekalian! Mana bapak kau?! / Bapak kau [SENSOR]!!|Polisi Gemuk kiri, ancaman lalu sensor, zoom 1–1,25|
|6 / 277–363, 364–534|Banyak warga menonton / FITNAH POLISI Ini orang [SENSOR] anak kecil!!|Konteks lalu polisi kanan, wide dan glitch|
|7 / 21–69, 70–228, 229–392|(!) / Teman keponakan — dulu di Pondok Pesantren / CUKUP! Bawa aja ke kantor, jangan dipukuli lagi!|Reaksi, ingatan lalu intervensi Polisi Kenalan di kanan mengikuti langkah|
|8 / 0–177|Takut kakak diapa-apakan lagi...|Pikiran Abil, pengemudi depan, tracking|
|8 / 178–368, 253–368, 369–481|Abil diam-diam turunkan Dinda agar segera lapor ke rumah & menyusul / Dinda / Tidak bawa uang|Konteks, label dan konteks saat berhenti|

## Cuplikan dan pengukuran
H.264 540×960 60 fps + AAC dari potongan master V1. Waktu render video lokal tanpa bundling dan mux.

|Video|Frame / detik master|Sheet|Waktu|
|---|---|---|---|
|[s1](../out/phaseD5/rs1.mp4)|386–504 / 6.433–8.400|[JPG](../out/phaseD5/rs1.jpg)|4886 ms|
|[aim](../out/phaseD5/raim.mp4)|2768–2837 / 46.133–47.283|[JPG](../out/phaseD5/raim.jpg)|3184 ms|
|[s5](../out/phaseD5/zs5.mp4)|3418–3490 / 56.967–58.167|[JPG](../out/phaseD5/zs5.jpg)|48645 ms|
|[s6](../out/phaseD5/rs6.mp4)|3945–3998 / 65.750–66.633|[JPG](../out/phaseD5/rs6.jpg)|4341 ms|
|[s7](../out/phaseD5/rs7.mp4)|4340–4469 / 72.333–74.483|[JPG](../out/phaseD5/rs7.jpg)|9940 ms|
|[s8](../out/phaseD5/zs8.mp4)|4700–4793 / 78.333–79.883|[JPG](../out/phaseD5/zs8.jpg)|59814 ms|

[Log](../out/phaseD5/time.txt). S5 local 138/139, 175/176, 310/311, 446/447, 596/597, 830/831/832 dan 973. Aim 176–310 dan 597–973. S6 lokal 364/365. S7 sampel 4173, 4209, 4264, 4362, 4386, 4390, 4395, 4414, 4419, 4469, 4531.

**Terukur.** `npm run v2:check` dengan NODE_ENV=production lulus. TypeScript, 5.384 posisi timeline, determinisme SVG setiap 60 frame lokal yang diperiksa, 193.008 segmen IK (+32.256 dari 160.752 karena S4 dan S5 kini diperiksa penuh, S0 tetap ujung saja), grip kerah S6 1,15e-13 px, 1.320 titik setang galat nol, 148 frame S8 jok 1,27e-13 px dan jaket <1e-6. Plant, mirror, telapak STOP, batas balon setelah transform panel, sisi ekor, keberadaan HP, grip/pistol dan sensor lulus. Tes memakai markup SVG dan pose. Jarak visual dan oklusi dinilai dari gambar. Hanya metadata data-* nonvisual untuk tes ekor ditambahkan sesudah render. Integritas lokal 483/483 SHA-256. Node memperingatkan DEP0190 pada pemanggilan tsc lewat shell Windows. Waktu klip termasuk persaingan sumber daya dengan QA, terutama dua klip terakhir.

**Audio.** Pada PCM mono 48 kHz, RMS frame 3461→3462 berubah dari −25,80 ke −20,95 dBFS dan 3968→3969 dari −26,06 ke −21,06. Zero crossings per 800 sampel naik 4→29 dan 9→30. Kedua bleep terdengar melalui Video Understanding pada rs5 dan rs6. Visual S5 kemudian dikoreksi dan audio zs5 diukur ulang dari sumber sama. Tidak mendengarkan seluruh film. Inspeksi gerak memakai sampling dan sheet, tanpa pemutaran kontinu keenam klip.

## Penilaian artistik parsial
|Kategori|Bobot protokol|Skor /10|Dasar|
|---|---|---|---|
|Ekspresi|8|8|Kontras awal dan pulang jelas pada detail, tetes kecil di ponsel|
|Bobot fisik|10|8,5|Tumpuan STOP jelas, fleksi saat maju|
|Lingkungan|8|8,5|Siluet kubah dan lengkung menyatu dengan karakter, lokasi spesifik dibantu teks|
|Storytelling|10|9|Pistol, peralihan penutur dan sensor terbaca|
|Kontinuitas|8|8,5|Properti sesuai pose, cut insert dan air mata konsisten|
|Mobile|6|8,5|Dialog terbaca, kepadatan warga masih tinggi|

426/50 = 8,52 pada kategori di atas. Cakupan 50% bobot pada sampel. Desain karakter, fluiditas penuh, lighting, sinematografi, kualitas audio dan sinkronisasi sepanjang film tidak dinilai. Tidak ada CRITICAL atau MAJOR terbuka pada sampel. MINOR berupa oklusi kaki S6 IR-D05 yang sudah diterima, serta kedekatan tangan STOP dengan kerudung saat ayunan 4386. Periksa kembali saat V2.7 bersama grip 2066–2068 dan 2100–2105, ekspresi benturan dan intensitas kejar. Belum diuji pemutaran penuh, perangkat fisik, CI atau cloud.

## Reproduksi
Dari root, gunakan nama baru jika bukti sudah ada. Contoh satu klip dan satu still.

```powershell
$env:NODE_ENV="production"
npm run v2:check
npm run handoff:verify
node phaseD5/render.cjs ulang-v,3418,3490 detailulang,3462
python phaseD5/inspect.py . ulang,clip,3418,3490,3459,3460,3461,3462
node phaseD5/render.cjs before lama,2820
```

[Generator sheet](proof.py) memakai nama bukti sesi ini termasuk intro dan signal D4 yang sudah tersedia. Pembanding lain berasal dari still terarah D4. Hanya keluaran dengan tautan laporan ini yang dipilih untuk review. HANDOFF menentukan direktori tes. Verifier mencocokkan ID, entry, Studio, default workflow dan status ledger. AGENTS membatasi otorisasi dan memisahkan HANDOFF SEKARANG menurut peran. CI mengecualikan build dan out dari daftar hash. Tidak ada perubahan arsip atau persetujuan baru.