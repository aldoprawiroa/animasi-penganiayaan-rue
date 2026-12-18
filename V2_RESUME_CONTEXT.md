# Arsip Referensi Statis V1 & Rig R1.1 (FROZEN)

> **[DOKUMEN DIBEKUKAN]** Jangan memperbarui status sesi aktif di file ini agar tidak terjadi duplikasi.
> - Untuk **status sesi terkini, peta file aktif, perintah CLI, dan handoff antar AI agent**, baca **[HANDOFF.md](HANDOFF.md)**.
> - Untuk **status roadmap dan persetujuan milestone**, baca **[V2_PROGRESS.md](V2_PROGRESS.md)**.
> - File ini dipertahankan khusus sebagai referensi arsitektur awal V1 dan catatan rig dasar `V2.1 R1.1` / `Fase B`.

Entry historis Fase B: `phaseB/B1.tsx` dan `phaseB/B2.tsx`. Pertahankan `out/phaseB/B1b` dan `B2c` serta iterasi sebelumnya. Abil/Rui pada tes kontak Fase B bukan casting cerita. Jangan jalankan skrip lama yang menulis bukti terdahulu.

## Acuan R1.1
- [Entry](src/v2/r11/index.tsx) dan [Rig](src/v2/r11/Rig.tsx) khusus trio. Rig memakai ulang lapisan SVG [Study](src/v2/r1/Study.tsx), [Portrait](src/v2/r1/Portrait.tsx), skala [Character](src/v2/Character.tsx) dan tipe [Face](src/v2/Face.tsx). Urutan lapisan Study adalah dependensi. Pertahankan versi lama, pisahkan entry, skrip dan output revisi baru.
- layers mengambil tubuh, kepala dan anggota gerak. chain mengatur bahu → siku → pergelangan dengan panjang tetap dan proyeksi terencana. Hand memisahkan sisi anatomis, permukaan dan gestur. Cermin lokal memperhitungkan induk, properti di luar cermin. Anxiety hanya memodifikasi wajah cemas pada lembar uji.
- [Bukti R1.1](out/v2/characters-r1-1/) mencakup [f100](out/v2/characters-r1-1/rui-f100-before-after.png), [hasil anatomi](out/v2/characters-r1-1/anatomy.json) dan [klip](out/v2/characters-r1-1/acting.mp4). Klip 60 fps memakai offset Rui 0, polisi 150 dan Dinda 300. Gunakan [versi awal](V2.1_REVIEW.md) untuk enam tokoh dan [R1](V2.1_R1_REVIEW.md) sebagai pembanding historis.
- Perintah lengkap di [laporan R1.1, bagian Reproduksi](V2.1_R1.1_REVIEW.md). Dari root dengan Node 24, gunakan `node_modules/.bin/tsc.cmd --noEmit`. Kontrol `node scripts/r11/test.cjs --negative` harus keluar 1 untuk kanan Rui R1 f100 saja. `node scripts/r11/test.cjs` harus keluar 0. Tes positif, render `node scripts/r11/render.cjs` dan bukti `python scripts/r11/evidence.py` menulis ke folder R1.1. Untuk R2 gunakan varian terisolasi dan perluas tes ke sembilan peran.
- Ikuti [gerbang anatomi A–E](VISUAL_QA_RULES.md) dan [protokol video](VIDEO_QA_PROTOCOL.md). Pertahankan f99–101, grip f176/210–215/266, siku Dinda f357–412, sol f440 dan jeda tangan 17/20 frame. Sisi ambigu perlu inspeksi visual. Skor trio hanya berlaku untuk trio.

## Pekerjaan tertunda
|Tahap|Lingkup dan risiko|
|---|---|
|V2.1 R2|Review 8,54/10. Jaga STOP f392–440, Teman f150–174, kepalan Abil f75 dan regresi trio. Cemas dapat terbaca ragu. Kontak setang di luar studi.|
|V2.2|Bedakan empat set, uji warna dan wajah di bawah lampu, bayangan kontak dan kedalaman.|
|V2.3|Transfer berat, IK, kontak antartokoh, langkah dan selip, transisi sudut dan permukaan tangan, variasi kedip, air mata bergerak, inersia rambut dan hijab. Uji kedua pegangan setang, suspensi dan rem saat integrasi motor.|
|V2.4 dan V2.5A–C|Validasi dalam scene termasuk setang dan formasi motor, label, grip, keterbacaan impact dan kontinuitas. Ikuti kasus regresi per scene. Referensi eksternal A/C/D belum diperiksa langsung, gunakan lampiran berizin bila tersedia.|
|V2.6 dan V2.7|Dengarkan dan ukur mix, cocokkan mesin, benturan dan sensor, lalu periksa dialog, kontinuitas dan ekspor penuh. Dua cuplikan bip diterima dan diukur. Tidak ada riwayat Git lokal untuk mencocokkan render lama dengan build.|

## Peta kode V1
- src/index.tsx mendaftarkan Rui, Sequence per scene di src/scenes/, dua Audio dan pilihan ASPECT_MODE. src/config/timeline.ts mengatur portrait dan 60 fps. Frame global nol-awal = awal scene + frame lokal. Detik = global / 60.
- Durasi S0–8 berturut-turut 180, 540, 660, 740, 510, 974, 535, 465, 780. Awal global 0, 180, 720, 1380, 2120, 2630, 3604, 4139, 4604. Akhir inklusif 5383.
- Di src/components/, Stickman.tsx memetakan Role dan Pose, Motorcycle.tsx menyusun pengendara, Drama.tsx menangani Say, Alley dan Held. CameraRig.tsx menyediakan ramp/pop dan transform, VFX.tsx menyediakan Street dan Burst, ComicUI.tsx menangani teks dan balon.
- Pertahankan hasil Tahap 3 seperti identitas motor, jalur ojol, siluet impact dan offset sensor. Gunakan [kasus regresi](VISUAL_QA_RULES.md) saat rig berubah.
- scripts/audio.mjs menyintesis public/audio/sfx.wav dan bgm.wav. bgm.mp3 opsional diprioritaskan. BLEEP 1000 Hz mulai pada cues.censor5/6 + 1 lokal, global 3462 dan 3969 (57,700 dan 66,150 detik).

## Perintah lama dan risiko
npm run studio untuk preview. npm run build menjalankan tsc dan bundle. npm run qa menambah node visual-qa.cjs yang menulis out/qa. Contoh seleksi lokal node visual-qa.cjs 4-181 6-97.
npm run audio (Node 24 menurut catatan proyek) menulis ulang WAV. npm run render menargetkan out/Rui.mp4. npm run render:final membuat ulang WAV dan menulis out/penganiayaan-rui-final.mp4.
Semua perintah tulis ini khusus V1. Untuk V2 isolasi entry, bundle, audio dan direktori QA terlebih dahulu. Hindari menimpa baseline. MP4 terbaru teridentifikasi lewat tanggal dan stream, tanpa bukti hash build. Ikuti [protokol](VIDEO_QA_PROTOCOL.md).
