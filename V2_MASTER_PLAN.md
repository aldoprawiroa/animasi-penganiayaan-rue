# Rui · rencana produksi
Tujuan V2 ialah membuat emosi, ruang dan bobot aksi terbaca di ponsel bahkan saat suara dimatikan. [Kontrak tetap](AGENTS.md) berlaku di semua tahap. [Arah seni](V2_ART_DIRECTION.md) menetapkan uji visual. V2.0 hanya analisis dan dokumentasi.

## Audit V1
[Peta komponen](V2_RESUME_CONTEXT.md) mencakup sembilan scene. FFprobe pada 17 Desember 2026 (tanggal berkas) menunjukkan kedua MP4 H.264 1080×1920, 60 fps, 5384 frame, 89,733 s. Rui.mp4 pukul 19.54 tanpa audio mendahului revisi Scene8 dan skrip audio pukul 20.08. penganiayaan-rui-final.mp4 pukul 20.31 memuat AAC 89,749 s setelah WAV pukul 20.19. Pakai yang kedua untuk pembanding, kode untuk implementasi. Kecocokan seluruh revisi belum terbukti.

Inspeksi final via FFmpeg berupa 13 sampel interval 7 s mulai sekitar 3,5 s dan enam frame sekitar 34,32–34,40 s. Kilatan dua frame masih memperlihatkan siluet. Pengukuran ebur128 seluruh AAC memberi −21,8 LUFS terintegrasi, LRA 11,5 LU, true peak −5,8 dBTP. Tidak ada penilaian dengar. Baris risiko di bawah adalah potensi regresi.

|Prioritas dan tahap|Bukti dan penyebab|Dampak → tindakan|
|---|---|---|
|P0 V2.3|Drama.Held dan pose pukul memakai koordinat tubuh dan waktu lokal. Risiko saat panjang lengan berubah|Genggaman bisa lepas → satukan anchor sasaran dan uji ekstrem IK|
|P0 V2.4|Label formasi kecil pada sampel sekitar 17,5 s. ComicUI.Type mengizinkan textLength dengan spacingAndGlyphs|Nama sulit dibaca saat diperkecil → ukur lebar, pecah baris dan uji waktu baca|
|P0 V2.7|visual-qa.cjs menghasilkan still terpilih|Jitter antarpose bisa lolos → tinjau rentang kontinu dan batas Sequence|
|P1 V2.1|Torso heavy tampak bundar saat mengejar dan membentak. Stickman memakai ellipse 87×90 dan stroke anggota tubuh tetap|Postur kurang tegas → pisahkan bahu, dada, perut, tangan dan jaket|
|P1 V2.1|Mata berupa ellipse dengan tinggi menurut scared, alis ditentukan kondisi pose|Arah tatap kurang spesifik → pisahkan pupil, kelopak, alis dan mulut|
|P1 V2.2|Atap, pagar dan bulan berulang dari jalan ke ancaman. Alley memakai Street dengan wall|Gang kurang terbedakan → titik hilang dan batas cahaya khas per set|
|P1 V2.3|Profil roda pada x ±245, rem S2 memutar grup sampai 11°. CameraRig mentransformasi satu grup|Perubahan sudut dan beban terbatas → varian perspektif, kompresi fork dan kamera per lapisan|
|P1 V2.4|Garis radial Burst melintas di badan saat pukulan S3 sekitar 34,35 s|Kontak bersaing dengan efek → kurangi garis di sekitar wajah dan tangan|
|P2 V2.6|Panggilan motor di audio.mjs memakai parameter dasar dan kenaikan per segmen|Risiko suara kurang mengikuti perubahan kecepatan → uji lapisan mesin dengan kurva gerak dan dengarkan hasil|

P0 melindungi cerita dan ketepatan teknis, P1 bentuk dan gerak, P2 detail. P3 untuk eksperimen opsional setelah syarat wajib terpenuhi.

## Urutan dan gerbang
Setiap baris bergantung pada hasil sebelumnya serta izin pengguna. Perubahan urutan perlu alasan teknis dan persetujuan. Lingkup berhenti pada keluaran baris aktif.

|Tahap dan panduan|Keluaran|Syarat lolos|
|---|---|---|
|[V2.0 Reference Analysis & Master Plan](V2.0_REFERENCE_ANALYSIS_MASTER_PROMPT.md)|Audit, indeks, pedoman, checkpoint|Dokumen dan tautan valid, V1 utuh|
|[V2.1 Character Design & Facial Rig](docs/milestones/V2.1_CHARACTER.md) · awal → R1 → [R1.1](V2.1_R1.1_REVIEW.md)|Lembar dan klip awal, lalu koreksi anatomi trio|Trio Hybrid D disetujui sebagai acuan R1.1|
|[V2.1 R2](V2_RESUME_CONTEXT.md) · penyelarasan karakter|Enam peran lain dan uji ulang sembilan peran|Siluet dan emosi terbaca lintas sudut, regresi anatomi termasuk STOP lulus, review pengguna sebelum V2.2|
|[V2.2 Environment Art & Lighting](docs/milestones/V2.2_ENVIRONMENT.md)|Empat set dan klip|Kaki tertambat dan wajah terbaca|
|[V2.3 Motion Engine, Physics & Camera](docs/milestones/V2.3_MOTION.md)|Lima uji gerak|Kontak, rem dan kamera stabil|
|[V2.4 Cinematic Proof Scene 0, 2, dan 3](docs/milestones/V2.4_CINEMATIC.md)|Bukti S0/2/3|Hero shot, empat motor dan hook terbaca|
|[V2.5A Scene 1 dan Scene 4](docs/milestones/V2.5A_SCENES.md)|S1/4|Identitas dan transisi panel jelas|
|[V2.5B Scene 5 dan Scene 6](docs/milestones/V2.5B_SCENES.md)|S5/6|Sensor tepat dan kontak kontinu|
|[V2.5C Scene 7 dan Scene 8](docs/milestones/V2.5C_SCENES.md)|S7/8|Gestur STOP dan jalur ojol jelas|
|[V2.6 Audio Overhaul](docs/milestones/V2.6_AUDIO.md)|Mix dan sampel AV|BLEEP sinkron, peak < −1 dBTP|
|[V2.7 Full Video Review & Final QA](docs/milestones/V2.7_FINAL_QA.md)|MP4 V2 dan laporan|Spesifikasi ekspor benar, tanpa CRITICAL/MAJOR diketahui|
|V3.0 Reusable Skill Extraction|Ekstraksi setelah V2 disetujui|Engine berjalan tanpa data Rui tertanam|
|V3.1 New Story Validation|Pilot cerita berbeda|Cukup ganti data cerita dan preset|
|V3.2 Regression Testing & Stabilization|Suite regresi dan versi stabil|Kedua cerita lulus timeline, kontak dan QA media|

## Arsitektur usulan
Isolasi implementasi baru di src/v2 dengan composition tersendiri, aset V2 terpisah dan out/v2 per tahap. Pakai V1 sebagai pembanding baca-saja. Gunakan ulang hasil QA yang cocok, ambil hanya frame berbeda dan preview pendek menurut [protokol](VIDEO_QA_PROTOCOL.md). Render penuh hanya V2.7.

- ENGINE mengambil frame lokal, rig generik dan anchor dari Stickman, pustaka pose dan motion, kendaraan dari Motorcycle, template set dari Street, kamera dari CameraRig, UI komik dan sistem dialog dari ComicUI/Say, sintesis audio serta utilitas render.
- STORY memasok fakta, nama, urutan kejadian, dialog, durasi dan cue melalui data shot. Hindari nama Rui dalam logika engine.
- STYLE memetakan palet, proporsi, preset pakaian, ekspresi, pencahayaan, kamera dan bahasa garis ke parameter engine.
- QUALITY menyimpan validator timeline, kriteria penerimaan, golden references yang disetujui, tes regresi visual dan protokol review video.

V3.0 kelak mengekstrak $cinematic-stickman dengan alur fakta → character bible → storyboard → shot list → timeline → rig, set dan lighting → animasi, dialog dan audio → QA otomatis → review dan revisi → MP4. Uji pertukaran STORY di V3.1 dan kunci kasus regresi V3.2. Belum membuat atau memasang skill.
