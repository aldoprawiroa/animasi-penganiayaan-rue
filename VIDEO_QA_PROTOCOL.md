# Video Self-Review, Self-Critique & Judgement
Wajib untuk perubahan visual atau audio bermakna. Tahap dokumen tidak memerlukan render atau skor.

## Siklus
1. IMPLEMENT — tetapkan rentang, cue, kondisi awal dan target menurut [aturan visual](VISUAL_QA_RULES.md).
2. RENDER — gunakan MP4 manual pengguna dahulu. Cocokkan nama, tanggal, revisi, stream dan ciri visual dengan kode. Tandai ketidakpastian versi. Bila perlu buat preview representatif H.264 540×960 60 fps dengan audio terkait. PNG detail 1080×1920. Full hanya V2.7.
3. INSPECT — periksa dengan ffprobe -v error -show_streams -show_format FILE untuk codec, resolusi, fps, durasi, jumlah frame dan stream audio. Bila nb_frames kosong gunakan -count_frames dan nb_read_frames. Catat offset klip.
4. JUDGE — isi matriks dan skor di bawah. Nyatakan apa yang mengganggu penonton, bukti dan penyebab teruji. Prioritaskan cacat berat.
5. FIX — koreksi terarah sesuai scope. Maksimal dua putaran visual setelah implementasi awal per milestone kecuali diminta pengguna. Lewati perbaikan bila sudah lolos.
6. RE-RENDER — hanya bagian berubah dan batas transisi. Pertahankan versi terbaik.
7. VERIFY — periksa ulang timestamp identik, frame tetangga, kasus regresi dan metadata keluaran. Tutup isu hanya dengan bukti.
8. UPDATE CHECKPOINT — tulis pelajaran reusable setiap bug terverifikasi di [aturan visual](VISUAL_QA_RULES.md), perbarui [status](V2_PROGRESS.md).
9. REPORT — pisahkan observasi visual langsung, pengukuran teknis, interpretasi artistik dan hal belum terverifikasi. Sebut rentang dan sampling. Jangan menyebut sampling sebagai review setiap frame.
10. STOP FOR USER REVIEW — laporkan sisa masalah dan opsi keputusan saat batas tercapai. Simpan hasil terbaik tanpa mengangkat skor. Pengguna memutuskan persetujuan artistik.

## Inspeksi bertingkat
Gunakan Video Understanding bila media dapat diakses. Mulai dengan contact sheet FFmpeg atau 8–12 sampel, lalu tinjau klip pada kecepatan normal, tanpa suara, dan dengan audio bila diterima. Untuk aksi cepat ekstrak setiap frame sekitar cue. Contoh untuk master S3, gunakan folder QA baru.

`ffmpeg -n -i FILE -vf "select=between(n\,2055\,2073)" -fps_mode passthrough -start_number 2055 DIR/%05d.png`

Verifikasi frame global = awal scene + lokal. Untuk klip tambahkan offset global ke indeks klip. Tanpa audio yang benar-benar diterima jangan mengaku mendengar. Gunakan FFmpeg ebur128=peak=true, astats dan spektrum sekitar cue untuk pengukuran, beri tanda belum diuji pada kualitas dengar.

|Bidang|Pertanyaan saat menilai|
|---|---|
|Visual|Apakah desain, siluet, ekspresi dan warna konsisten saat cahaya berubah? Periksa kedalaman set, framing, tipografi dan kontras layar kecil.|
|Gerak|Apakah antisipasi, percepatan, kontak, recoil dan recovery memindahkan berat dengan inersia dan gerak susulan? Cari selip, penetrasi, jitter, teleportasi dan freeze tak sengaja.|
|Sinematografi|Apakah variasi shot, fokus, transisi, pacing dan shake punya motivasi? Uji ruang dan arah layar sebelum/sesudah cut.|
|Cerita|Tanpa suara, cek alur, fakta, emosi, pembicara dan cukupnya waktu baca terhadap dialog asli.|
|Audio|Dengarkan kejelasan dan realisme SFX, keseimbangan BGM, noise, potongan mendadak dan mood. Ukur clipping dan true peak.|
|Sinkronisasi|Bandingkan mesin dengan laju, rem dengan deselerasi, transient dengan kontak, whoosh dengan transisi, BLEEP 1000 Hz dengan frame pertama [SENSOR] dan musik dengan perubahan emosi.|

## Laporan cacat
|Issue ID|Scene|Timestamp|Frame lokal/global|Severity|Observasi|Dampak|Penyebab atau hipotesis|Perbaikan|Status verifikasi dan bukti|
|---|---|---|---|---|---|---|---|---|---|
|—|—|—|—|—|—|—|—|—|—|

CRITICAL mencakup fakta salah, tokoh tertukar, gagal render, dialog hilang atau timeline rusak. MAJOR meliputi gerak tidak natural, clipping penting, kontak meleset, emosi salah atau audio meleset. MINOR untuk detail yang tidak mengganggu pemahaman. POLISH untuk opsi artistik.

## Scorecard
|Kategori|Bobot|Skor 1–10|Bukti atau alasan|
|---|---:|---|---|
|Character design|10%|—|—|
|Facial expression|8%|—|—|
|Motion fluidity|12%|—|—|
|Physical weight|10%|—|—|
|Environment quality|8%|—|—|
|Lighting|8%|—|—|
|Cinematography|10%|—|—|
|Storytelling|10%|—|—|
|Continuity|8%|—|—|
|Mobile readability|6%|—|—|
|Audio quality|5%|—|—|
|Audio-visual synchronization|5%|—|—|

Total 100%. N/A hanya untuk yang tidak relevan. Tandai aspek relevan tanpa bukti BELUM DIUJI, jangan beri skor. Nilai subjektif = Σ(skor × bobot) / Σ bobot yang dinilai. Laporkan cakupan dan tandai parsial bila ada celah. Jika penyebut nol jangan hitung.
Target ≥8,5/10, semua deliverable tersedia dan nol CRITICAL atau MAJOR diketahui dalam cakupan pemeriksaan. Skor tinggi tidak menghapus cacat.
