# Multi-Agent Handoff — Penganiayaan Rui

> **Pintu Masuk Sesi Baru (Antigravity & Codex):** Baca [AGENTS.md](AGENTS.md) lalu file ini saja. Jangan membaca laporan historis atau [V2_RESUME_CONTEXT.md](V2_RESUME_CONTEXT.md) kecuali dibutuhkan oleh tugas aktif.

## 1. Session Baton (Status Detik Ini)
- **Last Updated**: 2026-12-18 · Handoff dari Codex (`PhaseD4`) ke Antigravity
- **Active Milestone**: Fase D (`V2.5A + V2.5B + V2.5C` · revisi `PhaseD4`)
- **Gate Status**: `READY_FOR_REVIEW` (**Belum** `APPROVED` oleh pengguna)
- **Next Milestone (Locked)**: `V2.6 Audio Overhaul` ([docs/milestones/V2.6_AUDIO.md](docs/milestones/V2.6_AUDIO.md)) — dilarang mulai sebelum Fase D `APPROVED`
- **Immediate Next Action**: Cross-Agent Independent Review menyeluruh atas seluruh hasil Fase D (Scene 1, 4, 5, 6, 7, 8), lalu tunggu keputusan pengguna (`APPROVED` vs revisi `PhaseD5`).

## 2. Active Composition & Live Scene Wiring
- **Active Entry**: [phaseD4/index.tsx](phaseD4/index.tsx) (Composition ID: `PhaseD4`, `1080×1920`, `60 fps`, `5.384 frame`)
- **Timeline Router**: [phaseD4/timeline.ts](phaseD4/timeline.ts) + [src/config/timeline.ts](src/config/timeline.ts)

| Scene | Frame Global (Durasi) | File Source Aktif | Modul / Aset Terkait |
|---|---|---|---|
| **S0** Hook | `0–179` (180) | [phaseC2/story.tsx](phaseC2/story.tsx) (`Hook`) | [phaseC2/actor.tsx](phaseC2/actor.tsx), [phaseB/set.tsx](phaseB/set.tsx) |
| **S1** Masuk Gang | `180–719` (540) | [phaseD4/A/scenes.tsx](phaseD4/A/scenes.tsx) (`Entry`) | [phaseD4/scooter.tsx](phaseD4/scooter.tsx), [phaseB/set.tsx](phaseB/set.tsx) |
| **S2** Kejar-kejaran | `720–1379` (660) | [phaseD4/scooter.tsx](phaseD4/scooter.tsx) (`Chase`) | [phaseC2/story.tsx](phaseC2/story.tsx), [phaseB/vehicle.ts](phaseB/vehicle.ts) |
| **S3** Todongan & Impact | `1380–2119` (740) | [phaseD4/scooter.tsx](phaseD4/scooter.tsx) (`Threat`) | [phaseC2/story.tsx](phaseC2/story.tsx), [phaseC2/actor.tsx](phaseC2/actor.tsx) |
| **S4** Split Panel | `2120–2629` (510) | [phaseD4/A/scenes.tsx](phaseD4/A/scenes.tsx) (`Panels`) | [phaseC2/actor.tsx](phaseC2/actor.tsx), [phaseB/light.tsx](phaseB/light.tsx) |
| **S5** Ancaman & HP | `2630–3603` (974) | [phaseD4/B/scenes.tsx](phaseD4/B/scenes.tsx) (`Phone`) | `censor5` lokal `831` (global `3461`, bleep `3462`) |
| **S6** Tarikan & Warga | `3604–4138` (535) | [phaseD4/B/scenes.tsx](phaseD4/B/scenes.tsx) (`Crowd`) | [phaseD4/B/motion.ts](phaseD4/B/motion.ts), [phaseD3/B/Neighbours.tsx](phaseD3/B/Neighbours.tsx), `censor6` lokal `364` (global `3968`, bleep `3969`) |
| **S7** Ingatan & STOP | `4139–4603` (465) | [phaseD4/C/scenes.tsx](phaseD4/C/scenes.tsx) (`Stop`) | [phaseD4/assets/pesantren.png](phaseD4/assets/pesantren.png) |
| **S8** Pulang & Ojol | `4604–5383` (780) | [phaseD4/C/scenes.tsx](phaseD4/C/scenes.tsx) (`Ending`) | [phaseD4/scooter.tsx](phaseD4/scooter.tsx), [phaseB/set.tsx](phaseB/set.tsx) |

- **Rig Dasar Terkunci**: [src/v2/r2/Player.tsx](src/v2/r2/Player.tsx) → [src/v2/r11/Rig.tsx](src/v2/r11/Rig.tsx) → [src/v2/r1/Study.tsx](src/v2/r1/Study.tsx) & [src/v2/r1/Portrait.tsx](src/v2/r1/Portrait.tsx).
- **Arsip (Jangan Diedit untuk Revisi Baru)**: `src/` (V1), `src/v2/`, `phaseB/`, `phaseC/`, `phaseC2/`, `phaseD/`, `phaseD3/`. Setiap tahap/revisi visual baru wajib memakai folder tulis terpisah (mis. `phaseD5/` atau `phaseE/`).

## 3. Frozen Baseline & Safe Commands
- **483-File SHA-256 Lock**: Daftar lengkap di [phaseB/baseline.csv](phaseB/baseline.csv) mengunci `src/**`, `public/audio/*.wav`, `build/**`, `scripts/**`, `out/Rui.mp4`, `out/penganiayaan-rui-final.mp4`, `out/qa/**`, dan `out/v2/characters*/**`.
- **DILARANG MENJALANKAN** `npm run build`, `npm run audio`, `npm run qa`, `npm run render`, atau `npm run render:final` (semua skrip lama ini menimpa berkas V1 dan merusak 483 hash!).
- **Perintah Aman V2 Aktif**:
  - Verifikasi Handoff + 483 Hash + Tautan (2 detik): `npm run handoff:verify`
  - Cek Penuh V2 (TypeScript + Audit SVG/IK/Sensor/Grip + Regresi R1.1): `npm run v2:check`
  - Buka Remotion Studio V2 (`PhaseD4`): `npm run v2:studio`
  - Render Still / Preview Terarah `PhaseD4`: `node phaseD4/render.cjs <nama>,<startFrame>[,<endFrame>]` (menulis ke `out/phaseD4/`, menolak menimpa file yang sudah ada)
  - Render Master Paralel Cloud (V2.7): GitHub Actions manual `workflow_dispatch` di [.github/workflows/render-v2.yml](.github/workflows/render-v2.yml)

## 4. Aturan Pindah AI Agent (Antigravity ↔ Codex)
- **Dua Mode Peran**:
  - `REVIEWER` (Creative Director / Independent Reviewer): **Read-only** — periksa bukti visual/video/kode, beri putusan `APPROVE` / `CONDITIONAL APPROVE` / `REVISION REQUIRED`, jangan ubah file atau render.
  - `PRODUCTION` (Implementer): Kerjakan hanya scope yang diizinkan di folder terisolasi, jalankan `npm run v2:check` & `npm run handoff:verify`, perbarui `HANDOFF.md` (+ [V2_PROGRESS.md](V2_PROGRESS.md) bila status milestone berubah), lalu `STOP FOR USER REVIEW`.
- **Kata Kunci Darurat `"HANDOFF SEKARANG"`**: Saat pengguna mengetik `"HANDOFF SEKARANG"` (kuota/context menipis), hentikan kerja/render baru seketika, jalankan `npm run handoff:verify`, tulis posisi terakhir & langkah lanjutan tepat di Bagian 1 & 5 file ini, lalu **STOP**.
- **Aturan Git**: Dilarang menjalankan `git commit` atau `git push` otomatis tanpa perintah eksplisit pengguna.
- **Aturan Aset Hybrid**: Rig karakter & titik kontak wajib SVG deterministik. Aset gambar AI (ImageGen) hanya boleh untuk latar/insert kompleks bila palet & kontrasnya diselaraskan ke *Gritty Comic Noir* (tidak boleh belang gaya dengan SVG).
- **Protokol Media Universal**: Gunakan FFmpeg contact sheet/frame + `ffprobe` + `ebur128` + pembacaan multimodal gambar/video/audio sesuai kemampuan aktual agent. Jangan klaim mendengar audio bila tidak menerima stream audio.

## 5. Last Session Delta & Open Watchlist
- **Delta Terakhir (`PhaseD4` — [phaseD/REPORT.md](phaseD/REPORT.md))**:
  - Koreografi tarikan kerah S6 bertahap ([out/phaseD4/review/compare-drag.mp4](out/phaseD4/review/compare-drag.mp4), [drag.jpg](out/phaseD4/review/drag.jpg)).
  - Perbaikan mirror langkah maju & tangan kanan STOP S7 + latar `pesantren.png` ([out/phaseD4/review/intervention.mp4](out/phaseD4/review/intervention.mp4), [intervention.jpg](out/phaseD4/review/intervention.jpg)).
  - Desain ulang skuter matic cyan & koneksi dua cabang setang ([out/phaseD4/review/contacts.jpg](out/phaseD4/review/contacts.jpg), [mobile.jpg](out/phaseD4/review/mobile.jpg)).
  - QA lulus: TypeScript, 160.752 pengukuran segmen, 1.320 titik setang galat 0, regresi jok S8 < 0,001 px, R1.1 negatif/positif, 483 hash cocok.
- **Watchlist Menuju Review Fase D & Final QA V2.7**:
  - *Review Fase D*: Cek ekspresi awal S1 sebelum penyergapan, keselarasan gaya `pesantren.png` vs stickman S7, postur berdiri/bahu STOP S7, serta seluruh klip S1/S4/S5/S6/S7/S8.
  - *Catatan Resmi V2.4 R4 untuk V2.7*: (1) Oklusi grip penjaga kiri saat recoil frame `2066–2068` & `2100–2105`, (2) Variasi ekspresi Rui saat menerima benturan S3, (3) Intensitas kejar-kejaran S2 pasca-audio V2.6.
  - *Minor S6*: Oklusi kecil antarkaki saat Rui jatuh.

## 6. Bootstrap Prompts (Copy-Paste Saat Pindah Agent)
- **Mode A — Independent Reviewer / Creative Director**:
  > Baca `AGENTS.md` dan `HANDOFF.md`. Masuk ke mode `REVIEWER` (read-only, dilarang ubah file/render/git). Lakukan independent review berbasis bukti visual & pengukuran atas tahap aktif, pisahkan observasi vs pengukuran vs interpretasi, dan berikan keputusan APPROVE / CONDITIONAL APPROVE / REVISION REQUIRED.
- **Mode B — Production Engineer**:
  > Baca `AGENTS.md`, `HANDOFF.md`, dan panduan milestone aktif. Masuk ke mode `PRODUCTION` (Standard Mode, jalur tulis terisolasi, jaga 483 hash baseline, tanpa git commit/push otomatis). Kerjakan scope berikut: [ISI TUGAS]. Jalankan `npm run v2:check` & `npm run handoff:verify`, perbarui `HANDOFF.md`, lalu STOP FOR USER REVIEW.
