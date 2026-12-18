# V2.4 · koreksi tambahan R3 dan R4

**PAUSED · STOP FOR USER REVIEW**. Standard Mode. Dua putaran tambahan selesai. Satu MAJOR belum tertutup sepenuhnya. [Laporan sebelumnya](../phaseC/REPORT.md) tetap berlaku untuk Hook, hero dan bagian tanpa perubahan.

## Review
[18 pasangan sebelum dan sesudah](../out/C2/compare.jpg) · [Lembar akhir](../out/C2/final.jpg) · [R3](../out/C2/r3-.jpg). Nomor frame master. Kiri old dari MP4 PAUSED, kanan PNG revisi pada frame sama. R3 dipertahankan di frame yang tidak berubah dalam R4.

|Preview H.264 540×960 60 fps + AAC|Frame master|Durasi|Render gambar bergerak|
|---|---|---:|---:|
|[Chase](../out/C2/Chase.mp4)|1110–1379|4,50 s|9,95 s|
|[Threat](../out/C2/Threat.mp4)|1440–1679|4,00 s|1,54 s untuk 1456–1484|
|[Impact](../out/C2/Impact.mp4)|2007–2119|1,88 s|7,52 s|

Threat memakai ulang bagian lama di luar titik turun. Chase dan Impact memakai audio master V1 pada offset baru. Waktu [render](../out/C2/time.txt) di luar mux dan bundling.

## Observasi visual
- **S2**. [Jalan sebelum dan sesudah](../out/C2/road.jpg) memperlihatkan tracking dekat dengan perspektif latar lebih rendah, lalu [cut lebar](../out/C2/cut.jpg) lokal 492 untuk memperlihatkan ruang pengereman. R4 mengurangi crop penumpang dan menurunkan batas foreground. Arah tetap ke kanan. [Berhenti](../out/C2/stop.jpg) dengan celah ke dinding. Profil kendaraan tetap samping, variasi berasal dari tinggi kamera latar, skala dan peta atas.
- **S3**. [Tumpuan](../out/C2/feet.jpg) berubah dari badan dan kaki bergeser bersama menjadi [turun dari jok](../out/C2/plant.jpg), menapak dan [langkah bergantian](../out/C2/approach.jpg). R4 menyamakan awal langkah dengan kaki dekat mendarat. Tumpuan jauh masih rapat dengan roda depan.
- **S3 kontak**. [Lama, R3, R4](../out/C2/grip.jpg) menunjukkan grip penjaga kanan lebih jelas. R3 memajukan lapisan lengan. R4 mengubah posisi tangan bebas penyerang dan pergelangan Rui. [Pukulan](../out/C2/recoil.jpg) memperlihatkan grip kiri saat kontak 2061 tetapi siku menutupnya sekitar 2066–2068. Saat [tendangan](../out/C2/kick.jpg) kaki melintas di depannya sekitar 2100–2105. Terlihat kembali 2107. Kontak wajah dan torso tetap terbaca.

## Pengukuran
[Hasil](../out/C2/metrics.txt) · [metadata dan integritas](../out/C2/verify.txt) · [SSR](../out/C2/ssr.txt). TypeScript lulus, 1.580 frame SVG tanpa kegagalan jangkauan atau angka invalid. 529 perbandingan posisi engkel dunia selama tumpuan terpilih menghasilkan deviasi 0. Model setang dan grip penjaga menunjukkan galat anchor 0. Jarak minimum ban depan ke dinding 35,37 px master, selisih proyeksi roda dan jalan serta dinding dan jalan di bawah 1e−7 px dalam shot. Transformasi berhenti tetap f605–659. Hash 483 baseline cocok. Master 2068 dirender ulang identik.

## Penilaian dan batas
Tidak ada CRITICAL teramati. MAJOR tumpuan dan kontinuitas rem tertutup dalam pengujian ini. MAJOR oklusi kiri masih terbuka karena melintasi puncak recoil. MINOR kontur kaki dekat roda, rim seragam dan ekspresi terbatas. Penilaian internal untuk area revisi saja, kontinuitas rem 8,7/10, variasi kamera 8/10, tumpuan 8,4/10 dan keterbacaan grip 7/10. Tidak ada penilaian ulang penuh milestone.

Video Understanding dengan audio pada Chase 2,60–3,90 s, Threat 0,22–0,78 s, Impact 0,80–1,82 s. Terdengar rem dan dua hentakan pada sampel. Belum ada pemutaran visual kontinu 1× atau pelacakan optik semua jari. Anchor tidak membuktikan visibilitas. Jika pengguna mengizinkan, pisahkan lintasan siku dan kaki penyerang dari grip kiri lewat blocking kedalaman. Jangan mulai V2.5.

[Entry C24Revision](index.tsx) · [adegan](story.tsx) · [tes](measure.cjs). Sumber aktif langsung di phaseC2. build.py dan refine.py adalah riwayat pembuatan, jangan jalankan kembali di folder ini.

