# Fase D · PhaseD4 siap ditinjau

[Komposisi terbaru](../phaseD4/index.tsx) · [360 px](../out/phaseD4/review/mobile.jpg) · [kontak master](../out/phaseD4/review/contacts.jpg). Hasil sebelumnya tetap tersimpan. Satu putaran koreksi setelah implementasi revisi ini.

## Observasi visual

- **Tarikan S6** · [Lama di kiri, baru di kanan pada 0,5×](../out/phaseD4/review/compare-drag.mp4), [kecepatan asli](../out/phaseD4/review/drag.mp4), [urutan master 3604–3728](../out/phaseD4/review/drag.jpg). Sebelumnya pegangan sudah ada sejak awal. Kini polisi mengejar, meraih kerah di lokal 37, menarik saat Rui masih bergerak, lalu menahan beratnya. Di lokal 56, badan Rui melengkung ke belakang, tangan terangkat dan lutut menekuk. Tubuh berbalik ke depan menjelang jatuh di 100. [Kepala sempat bertumpuk](../out/phaseD4/review/strain.png), lalu [jarak diperlebar dan sol diratakan](../out/phaseD4/review/recoil.png).
- **STOP S7** · [Masuk, ingatan dan intervensi](../out/phaseD4/review/intervention.mp4), [urutan](../out/phaseD4/review/intervention.jpg), [telapak](../out/phaseD4/review/signal.png). Seluruh tubuh menghadap arah langkah. Lengan kanan memakai rantai anatomis kanan setelah mirror dan digambar di depan jaket. Ibu jari di kanan telapak. [Balon ingatan](../out/phaseD4/review/memory.png) memakai [halaman pesantren](../phaseD4/assets/pesantren.png) buatan ImageGen bawaan dengan [prompt final](../phaseD4/assets/prompt.txt). Latar, Rui, teman, mask dan teks terpisah. Tanda pisah rusak pada render awal sudah dikoreksi.
- **Motor S1–3, S7–8** · [Berangkat](../out/phaseD4/review/bike.mp4), [mengerem](../out/phaseD4/review/halt.mp4), [setang](../out/phaseD4/review/intro.png), [ojol](../out/phaseD4/review/newtaxi.png). [Skuter](../phaseD4/scooter.tsx) mempertahankan sumbu roda dan jok, dengan bodi cyan, spakbor, garpu, lampu, spion dan dua cabang setang yang tersambung ke pusat genggaman. Kemiringan Dinda saat rem dikurangi untuk memberi ruang di depan wajah. Sumber R4 tidak berubah.

## Pengukuran

TypeScript dan [audit](../phaseD4/audit.cjs) lulus. [Metrik](../out/phaseD4/final-metrics.json) mencatat 160.752 pengukuran segmen termasuk pengulangan. Galat model kerah lokal 37–100, jok dan telapak S8 lokal 632–779 di bawah 0,001 px. [Tes gerak](../phaseD4/motion-test.cjs) memeriksa 1.320 titik genggaman pada 660 posisi waktu motor dengan galat 0 serta 359 sampel tumpuan per kaki polisi tanpa selip pada pasangan frame menapak. R1 negatif gagal sesuai harapan, R1.1 lulus 1.054 orientasi. SHA-256 483 berkas cocok dan PNG 3660 berulang identik. Pemeriksaan angka mengabaikan data biner PNG setelah teks NaN ikut terbaca di dalam base64.

[Log render](../out/phaseD4/time.txt) untuk tarikan 125 frame 4,09 detik, ingatan 159 frame 8,35 detik. Preview H.264 540×960 60 fps diberi audio baseline V1. Perbandingan diam tanpa audio 1080×960.

## Penilaian dan keterbatasan

Tarikan lebih jelas dari perbedaan waktu respons badan dan kaki. Profil motor lebih mudah dikenali. Penilaian visual internal parsial S6 dan S7 masing-masing 8,67/10 berdasarkan urutan protokol 9, 8, 8, 8, 9, 9, 9, 9, 9, 9. Tidak terlihat CRITICAL atau MAJOR dalam sampel. MINOR kaki sesekali saling menutupi saat jatuh. Sampling Video Understanding, PNG dan lembar berurutan bukan pemutaran penuh atau pengujian mix audio. Belum ada persetujuan pengguna untuk revisi ini.

---

# Riwayat PhaseD3

**D-C01 tertutup pada pengujian internal.** Satu putaran tambahan S8 sesuai izin pengguna. Semua sembilan scene tersedia di [PhaseD3](../phaseD3/index.tsx). [Pasangan frame identik](../out/phaseD3/review/pairs.jpg) · [360 × 640](../out/phaseD3/review/mobile.jpg) · [sambungan versi awal](../out/phaseD/joins.jpg). Bagian historis di bawah mencatat hasil sebelum permintaan revisi.

## Observasi revisi

|Scene|Perubahan dan pengamatan|Bukti|
|---|---|---|
|1|Nama dan hubungan saja, tanpa deskripsi fisik. Garis tetap mengarah ke tokoh.|[PNG](../out/phaseD3/review/intro.png)|
|5|Siku kiri polisi gemuk ditekuk. Kepalan kini dekat dagu, tidak menggantung di bawah pinggang.|[MP4](../out/phaseD3/review/s5.mp4) · [PNG](../out/phaseD3/review/officer.png)|
|6|Rui tertahan di kerah, kepala dan dada tertarik ke belakang sebelum jatuh. Sebelas warga di dua baris memiliki variasi siluet, wajah, baju, arah tatap dan reaksi tangan. Bayangan kontak berada di bawah sepatu.|[Tarikan](../out/phaseD3/review/grab.mp4) · [Warga](../out/phaseD3/review/s6.mp4) · [PNG](../out/phaseD3/review/group.png)|
|7|Polisi masuk dari kanan. Warga tetap di belakang. Kepala menghadap aksi tanpa membalik badan. Tangan kanan terangkat di luar siluet torso, ibu jari di kanan telapak. Tangan bebas terlihat di samping.|[Masuk hingga STOP](../out/phaseD3/review/s7.mp4) · [detail tangan](../out/phaseD3/review/hand.jpg) · [urutan](../out/phaseD3/review/s7.jpg)|
|8|Jok mengikuti skala motor. Dua pergelangan bergerak mengikuti rotasi jaket melalui IK. Dinda menunduk mendekati rumah, cahaya pintu jatuh ke jalan sebelum fade hitam.|[MP4 lengkap lokal 600–779](../out/phaseD3/review/end.mp4) · [master lama dan baru](../out/phaseD3/review/jacket.jpg) · [148 crop berurutan](../out/phaseD3/review/continuous.jpg) · [725](../out/phaseD3/review/door.png)|

## Pengukuran

- [Audit final](../phaseD3/audit.cjs) lulus. [Metrik](../out/phaseD3/final-metrics.json) dari 148/148 frame S8 lokal 632–779, master 5236–5383. Deviasi maksimum jok turun dari 61,88 ke kurang dari 0,001 px. Galat model kedua telapak terhadap jaket juga di bawah 0,001 px. PNG master 5329 berulang identik. Sensor visual sesuai timeline. Bip terdengar pada dua cuplikan baru. [Batas S5](../out/phaseD3/review/s5.jpg) dan [S6](../out/phaseD3/review/s6.jpg).
- TypeScript, pemetaan 5.384 frame, SVG semua frame lima scene berubah, 140.424 pengukuran panjang segmen termasuk pengulangan, regresi R1.1 dan 483 hash baseline lulus. Kasus negatif kanan Rui f100 gagal sesuai harapan. Preview H.264 540×960 60 fps dengan audio dari V1 final. [Durasi render](../out/phaseD3/time.txt) untuk 180 frame penutup 5,62 detik dan 302 frame STOP 12,51 detik.
- S8 menggunakan satu koreksi tambahan. Untuk masukan terpisah, S1 dan tarikan satu implementasi. S5, warga dan STOP mendapat penyesuaian setelah inspeksi awal pada pose kepalan, warna lengan, jarak dan lintasan telapak. Tidak ada perubahan V2.4 atau mix.

## Penilaian dan batas

Tidak ada CRITICAL atau MAJOR tersisa yang terlihat pada cakupan ini. MINOR berupa beberapa siluet warga yang berdekatan dan oklusi kaki ketika jatuh. S8 kini 8,67/10 parsial internal dengan nilai 9, 8, 8, 8, 9, 9, 9, 9, 9, 9 menurut urutan protokol. Kontak stabil memperkuat akhir yang tenang. Skor scene lain mengikuti penilaian awal. Inspeksi memakai PNG, crop tiap frame S8, sampel Video Understanding dan lembar urutan. Saat gelap penuh, kontak hanya dapat diuji melalui koordinat. Belum ada pemutaran penuh 1× atau review keseluruhan audio. Menunggu keputusan pengguna. V2.6 belum dimulai.

---

# Riwayat Fase D sebelum revisi tambahan

**S8 masih memiliki satu MAJOR.** Saat ojol menjauh, Dinda bergeser ke belakang relatif terhadap pengemudi. [Potongan master](../out/phaseD/C/grip.jpg) menunjukkan kontak pada lokal 632, celah mulai tampak sekitar 700 dan kedua tangan terlepas jelas pada 715–740. Lihat [keberangkatan](../out/phaseD/C/ride.mp4) dan [lanjutan fade](../out/phaseD/C/tail.mp4). Dua koreksi C telah dipakai. Gerbang C belum lulus.

[Komposisi PhaseD](index.tsx) · [timeline](timeline.ts) · [detail tangan](../out/phaseD/details.jpg) · [tujuh sambungan](../out/phaseD/joins.jpg)

|Tahap|Status internal|Scene dan frame master inklusif|Bukti|
|---|---|---|---|
|V2.4 R4|APPROVED pengguna|S0 0–179, S2 720–1379, S3 1380–2119|[Sumber terkunci](../phaseC2/story.tsx)|
|[V2.5A](A/scenes.tsx)|Lulus, 1 koreksi|S1 180–719, S4 2120–2629|[Lembar A](../out/phaseD/A/overview.jpg) · [V1/V2 dan koreksi](../out/phaseD/A/compare.jpg)|
|[V2.5B](B/scenes.tsx)|Lulus, 2 koreksi|S5 2630–3603, S6 3604–4138|[Lembar B](../out/phaseD/B/overview.jpg) · [V1/V2 dan koreksi](../out/phaseD/B/compare.jpg)|
|[V2.5C](C/scenes.tsx)|PAUSED, 2 koreksi|S7 4139–4603, S8 4604–5383|[Lembar C](../out/phaseD/C/overview.jpg) · [V1/V2 dan koreksi](../out/phaseD/C/compare.jpg)|

## 1 · Observasi visual

- **S1** — [Identitas](../out/phaseD/A/intro.png) selama 120 frame. Garis mengikuti kepala selama kamera mendekat. Abil di belakang, Rui di tengah, Dinda di setang. [Keluar gang 388–489](../out/phaseD/A/ride.mp4) lalu [pengejar 665–719](../out/phaseD/A/launch.mp4) melaju ke kanan.
- **S4** — [Panel 2257–2367](../out/phaseD/A/panels.mp4) menahan Dinda di atas dan aksi di bawah. Dua viewport SVG terpisah dengan garis miring. R1 menjauhkan pemukul dan memendekkan lintasan agar [kontak 2281](../out/phaseD/A/hit.png), [reaksi](../out/phaseD/A/fall.png) dan [akhir jatuh](../out/phaseD/A/end.png) tetap terbaca. [Urutan](../out/phaseD/A/panels.jpg) memperlihatkan kepalan mencapai pipi sedikit sebelum kilat 161. Tidak terlihat celah atau kebocoran.
- **S5** — [HP](../out/phaseD/B/memory.png) mengikuti pergelangan dan [hilang di balik penutup](../out/phaseD/B/pocket.png). Bingkai putus-putus dan SEBELUMNYA memisahkan ingatan. R1 memindah HP? dari wajah dan memperdalam gerakan menyimpan. [Sensor 3431–3502](../out/phaseD/B/s5.mp4) · [batas 3459–3465](../out/phaseD/B/s5.jpg).
- **S6** — [Tarikan 3604–3730](../out/phaseD/B/interaction.mp4) · [ekstrem](../out/phaseD/B/extreme.png) · [jatuh](../out/phaseD/B/falling.png). R1 mengganti loncatan posisi polisi pada 100 dengan pemulihan bertahap. R2 menyesuaikan langkah dan menggeser sepatu ke punggung saat Dinda melindungi Rui. [Pelukan dan kerumunan 3780–3919](../out/phaseD/B/group.mp4) · [reveal](../out/phaseD/B/wide.png) · [sensor 3938–4015](../out/phaseD/B/glitch.mp4) · [batas 3966–3972](../out/phaseD/B/glitch.jpg). Warga muncul bergiliran di belakang.
- **S7** — [Pengenalan ke STOP 4155–4440](../out/phaseD/C/stop.mp4) · [pikiran](../out/phaseD/C/recall.png) · [STOP](../out/phaseD/C/palm.png). R1 membuka busur siku ke samping wajah. R2 memisahkan kaki dari kepala Rui. [Urutan](../out/phaseD/C/stop.jpg) dan [360 px](../out/phaseD/C/finalQA.jpg) menunjukkan tangan kiri setelah mirror, melalui sisi ke telapak, ibu jari di kiri dan sela jari terlihat.
- **S8** — [Turun 4778–4864](../out/phaseD/C/dismount.mp4). R1 mengikat Dinda ke deselerasi motor cyan dan menjaga fasad Set D di layar. R2 menjauhkan lambaian dari wajah. [Sampel berurutan](../out/phaseD/C/ride.jpg) mencakup 451, 476, 500, 610, 631 dan tetangga. Ojol berhenti sebelum Dinda mendekat. [Keberangkatan](../out/phaseD/C/depart.png) · [rumah sebelum fade](../out/phaseD/C/door.png) · [akhir hitam sesuai V1](../out/phaseD/C/black.png). Grip gagal pada bagian akhir.

S0→1 kembali ke dua menit sebelumnya. S1→2 meneruskan arah kejar. S3→4 mempertahankan Rui di antara penjaga. S4→5 berpindah dari teman ke Rui dan Abil. S5→6 kembali ke Rui berlari. S6→7 mempersempit sudut ke saksi yang mengenali Rui. S7→8 memperlebar jalan dan memperlihatkan motor Abil di depan kamera. Perubahan skala dan posisi antarpotongan mengikuti pergantian shot.

## 2 · Hasil pengukuran

- TypeScript lulus. [Audit](audit.cjs) memeriksa indeks seluruh 5.384 frame, SVG 3.804 frame baru dan kedua ujung tiap scene lama. Pengulangan SVG setiap 60 frame lokal konsisten. PNG 300 dan 4419 identik pada pengulangan masing-masing. [Verifikasi](verify.py) mencocokkan 483 SHA-256 baseline. Tidak ada full render.
- [Metrik kedua sisi](../out/phaseD/metrics.json) memuat 92.704 pengukuran segmen termasuk sampel ulang. Toleransi 0,001 unit rig, min/maks per proyeksi. Kontak model kerah hingga S6 lokal 100 memiliki galat maksimum 1,18 × 10⁻¹³ px. Uji negatif R1 menangkap kanan Rui 100 terbalik. R1.1 lulus 1.054 kasus, 86 tampak tepi dikecualikan. Margin konservatif tangan STOP saat ditahan sekitar 293 px master.
- **Audit akhir keluar 1** pada uji posisi jok. Ojol tetap pada 758,1315 dan skala 1 sepanjang 500–632. Perpindahan maksimum pusat Dinda 13,86 px/frame. Selisih horizontal terhadap acuan mulai lokal 633 atau master 5237, maksimum 61,88 px. Dalam fungsi journey, jarak 182 tetap sementara skala turun ke 0,66. Jika pengguna mengizinkan koreksi, skalakan offset jok dan periksa kontak kedua tangan terhadap jaket sepanjang 632–779, khususnya 680–740. Simpan hasil baru terpisah.
- Teks sensor diuji setiap frame S5 dan S6. Muncul 831–973 dan 364–534, tanpa kata asli. Bip terdengar pada kedua sampel Video Understanding. Amplitudo proyeksi 1 kHz pada cue dan satu frame sesudahnya masing-masing 0,00094 → 0,09737 dan 0,00216 → 0,09508. Tidak menggeser audio. Cuplikan memakai audio V1 final sesuai offset, dikodekan ulang AAC. Komposisi mengikuti SFX dan BGM V1.
- [Waktu render](../out/phaseD/time.txt) dengan tiga pekerja, tanpa bundling dan mux audio. Panel 111 frame 3,51 dtk, tarikan 127 frame 3,88 dtk, STOP 286 frame 7,61 dtk, ojol 291 frame 7,86 dtk. FFprobe memeriksa H.264 540×960 60 fps, jumlah frame dan AAC. Metadata JSON berdampingan dengan MP4. PNG 1080×1920. Kesalahan jangkauan saat pengembangan Dinda dan HP sudah tertutup oleh render ulang.
- Reuse At, SetArt, Figure, advance, rider, Bike, signal dan rig Player. C menambah TripBike dan adaptor Driver untuk kostum ojol. B memisahkan Memory, Censor, drag, Down dan Stomp. Timeline menurunkan offset dari frames. Tidak mengubah modul lama.

## 3 · Interpretasi artistik

Skor parsial visual 90% menurut urutan kategori protokol dari desain sampai keterbacaan. Audio dan sinkronisasi tidak diberi nilai. S0/2/3 mengikuti persetujuan R4 tanpa penilaian ulang.

|Scene|Sepuluh nilai visual|Tertimbang|Alasan|
|---|---|---|---|
|1|9 8 8 8 9 9 9 9 9 9|8,67|Label dan hierarki jelas, profil Dinda tegang sejak awal|
|4|9 9 8 8 9 9 9 9 8 9|8,67|Tangisan dan recoil terbaca, kontak mendahului kilat sedikit|
|5|9 8 8 8 9 9 9 9 9 9|8,67|Ingatan berbeda jelas, variasi respons Abil terbatas|
|6|9 8 8 8 9 9 9 9 8 9|8,58|Tarikan terbaca, ada selip dan kemiripan warga|
|7|9 8 8 8 9 9 9 9 9 9|8,67|Gestur dan ingatan jelas, reaksi pendukung sederhana|
|8|9 8 7 6 9 9 8 8 5 9|7,73|Keheningan dan cahaya rumah mendukung penutup, tangan kehilangan kontak|

**CRITICAL** tidak ditemukan pada versi terakhir. **MAJOR** D-C01 grip S8 masih terbuka. **MINOR** ketegangan profil awal, kontak sedikit dini S4, variasi wajah warga dan selip lokal ketika jatuh. Untuk V2.7 pertahankan catatan R4 pengguna tentang oklusi recoil yang diterima, variasi ekspresi dan intensitas pengejaran setelah audio.

## 4 · Batas pemeriksaan

Inspeksi menggunakan lembar, sampel Video Understanding, frame berurutan terpilih dan crop master. Belum menonton seluruh film kontinu 1×, mendengar seluruh mix, mengukur semua tapak di ruang dunia atau memeriksa setiap jari pada setiap frame. Skor bukan persetujuan pengguna. Fase E dan V3 belum dimulai.
