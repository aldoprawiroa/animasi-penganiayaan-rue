@C:\Users\ZYREX_PC\.codex\RTK.md
<!-- Baris @...RTK.md di atas khusus Codex CLI; abaikan bila berjalan di Antigravity -->

# Penganiayaan Rui · panduan sesi lintas-agent
Animasi stick-figure Gritty Comic Noir tanpa narator. Gunakan Standard Mode dan satu milestone per permintaan. Mendukung perpindahan sesi antara **Antigravity** dan **OpenAI Codex**.

## Urutan kerja
1. Baca [tongkat estafet sesi aktif](HANDOFF.md) dan [ledger milestone](V2_PROGRESS.md). Jangan baca laporan lama atau [arsip konteks V1/R1.1](V2_RESUME_CONTEXT.md) kecuali dibutuhkan tugas aktif.
2. Pastikan mode peran sesi: `REVIEWER` (Creative Director / Independent Reviewer: *read-only*, dilarang mengubah berkas, render, atau Git) atau `PRODUCTION` (eksekusi terisolasi sesuai izin).
3. Cocokkan permintaan dengan [roadmap](V2_MASTER_PLAN.md) dan panduan tahap di `docs/milestones/`. Kolom berikutnya bukan izin mulai.
4. Ambil hanya bagian terkait dari [arah seni](V2_ART_DIRECTION.md), [benchmark](references/visual-benchmark.md) atau [bukti referensi](references/reference-analysis.md).
5. Periksa kode aktif sesuai peta wiring di [HANDOFF.md](HANDOFF.md). Gunakan pencarian terarah, jangan ulangi audit yang masih berlaku.
6. Sebelum mengubah scene baca [aturan visual](VISUAL_QA_RULES.md). Untuk media ikuti [protokol video](VIDEO_QA_PROTOCOL.md).
7. Saat pengguna mengirim **"HANDOFF SEKARANG"**, hentikan kerja dan render baru. PRODUCTION mencatat posisi persis, perubahan, tes/render tertunda, masalah dan tindakan berikutnya, menjalankan `npm run handoff:verify`, memperbarui HANDOFF.md dan hanya jika status berubah V2_PROGRESS.md, lalu berhenti. REVIEWER tetap read-only, rangkum bukti, penilaian dan hal yang belum diuji di chat saja, lalu berhenti.
8. Setelah PRODUCTION perbarui HANDOFF.md dan hanya bila status berubah V2_PROGRESS.md, jalankan `npm run handoff:verify` atas dokumen akhir, laporkan dan berhenti untuk review pengguna.

## Otorisasi sesi
Suggested Next Role dan Next Recommended Action hanya rekomendasi. HANDOFF.md tidak memberi izin produksi baru. Ikuti peran dan lingkup eksplisit pengguna sesi aktif. Izin pekerjaan yang sama tetap berlaku saat dilanjutkan sesuai arahan pengguna, jangan minta ulang. Pengecekan, analisis, konsultasi dan review saja berarti REVIEWER secara default, tanpa perubahan file, render atau Git. PRODUCTION terbatas pada lingkup yang diotorisasi.

## Kontrak
- Remotion, React, TypeScript, SVG deterministik per frame. Pertahankan ASPECT_MODE, master portrait 1080×1920, 60 fps, 5.384 frame, teks y=150–1640.
- Kunci fakta, dialog, urutan, cue, identitas warna dan motor cyan #1d93af. Tanpa voice-over.
- Jaga 483 berkas baseline ([phaseB/baseline.csv](phaseB/baseline.csv)): source, audio, build, skrip dan render V1 serta varian V2.1. Pisahkan folder tulis tiap tahap/revisi visual; jangan jalankan skrip tulis V1 (`npm run build/audio/qa/render/render:final`).
- Ikuti [Hybrid D](V2_ART_DIRECTION.md) dan gerbang anatomi berpasangan di [aturan visual](VISUAL_QA_RULES.md) saat mengubah rig, sudut, mirror, gestur atau properti.
- **Hybrid Terkendali**: Rig karakter & titik kontak wajib SVG deterministik. Aset gambar AI (ImageGen) hanya diizinkan untuk latar/insert kompleks bila palet, kontras dan gayanya diselaraskan ke *Gritty Comic Noir* (tidak boleh belang gaya dengan karakter SVG). Jangan masukkan aset benchmark eksternal.
- **Aturan Git**: Dilarang menjalankan `git commit` atau `git push` otomatis tanpa instruksi eksplisit pengguna.

## Gerbang selesai
- Dokumen saja cukup diperiksa isi, berkas, tautan, konsistensi dan integritas 483 hash (`npm run handoff:verify`). Tanpa render.
- Perubahan visual/audio bermakna wajib IMPLEMENT → RENDER → INSPECT → JUDGE → FIX → RE-RENDER → VERIFY → UPDATE HANDOFF → REPORT → STOP FOR USER REVIEW.
- Dahulukan MP4 manual yang cocok. Gunakan contact sheet FFmpeg/JPG, cuplikan pendek 540×960 60 fps, PNG detail 1080×1920, serta pembacaan multimodal sesuai kemampuan aktual agent. Render ulang hanya bagian berubah, maksimal dua putaran visual kecuali diminta pengguna.
- Pisahkan yang dilihat, diukur, ditafsirkan dan belum diuji. Jangan klaim mendengar tanpa menerima stream audio. Verifikasi kembali cacat dan catat pelajaran baru di [aturan visual](VISUAL_QA_RULES.md).
- Periksa semua keluaran dan syarat tahap. Laporkan kekurangan secara terbuka. Hanya pengguna dapat memberi APPROVED.
