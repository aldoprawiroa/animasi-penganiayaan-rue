# Penganiayaan Rui | sesi aktif
Ikuti [aturan permanen dan HANDOFF SEKARANG](AGENTS.md) serta [ledger](V2_PROGRESS.md). Rekomendasi di sini tidak memberi izin produksi.

- **Last Agent**: Antigravity (Gemini)
- **Last Session Role**: PRODUCTION
- **Active Milestone**: V2.7 Full Video Review & Final QA (`PhaseE2`)
- **Active Entry**: [phaseE2/index.tsx](phaseE2/index.tsx)
- **Active Composition ID**: `PhaseE2-Final`
- **Gate Status**: `PAUSED`
- **Suggested Next Role**: REVIEWER
- **Production Authorization**: PENDING_USER_APPROVAL
- **Authorized Scope**: None
- **Next Recommended Action**: Ekspor master `out/v2/rui-v2-final.mp4` via pilihan pengguna — (A) GitHub Actions 9-scene paralel setelah `git commit/push`, atau (B) render lokal chunked — lalu lanjutkan Final QA atas master MP4
- **Pending User Decision**: Pilihan metode ekspor master `out/v2/rui-v2-final.mp4` (Cloud GitHub Actions vs Lokal Chunked)

V2.6 Audio Overhaul (`PhaseE-Audio`) resmi **APPROVED** oleh pengguna. Seluruh polesan pra-master terisolasi di `phaseE2/` (`PhaseE2-Final`) dan audit dengar segmen S0–S7 telah selesai & lulus otomatis (`v2:check` + `handoff:verify`). V3 terkunci.
Catatan teknis: Composition ID memakai `PhaseE2-Final` (tanda hubung `-`, bukan `_`) karena `validateCompositionId` Remotion 4.0.550 melarang garis bawah.

## Wiring
[Entry V2.7](phaseE2/index.tsx) mengimpor ulang modul visual terkunci [PhaseD5](phaseD5/timeline.ts) (*read-only*) dengan lapisan polesan terisolasi di [phaseE2/bike.tsx](phaseE2/bike.tsx) & [phaseE2/scenes.tsx](phaseE2/scenes.tsx) via [phaseE2/timeline.ts](phaseE2/timeline.ts), serta menghubungkan audio V2 (`public/audio-v2/sfx.wav` + prioritas `public/audio/bgm.mp3` / fallback `public/audio-v2/bgm.wav`, volume `0.16`). [Regresi V2.7](phaseE2/regression.cjs) dipanggil oleh `v2:check`.

| Scene | Frame Global (Durasi) | File Source Visual Aktif (`PhaseE2-Final`) | Modul / Cue Audio V2.6 & Polesan V2.7 |
|---|---|---|---|
| **S0** Hook | `0–179` (180) | [phaseC2/story.tsx](phaseC2/story.tsx) (`Hook`) | Drone, detak jantung, klik pistol, rewind `135` (audit dengar lulus) |
| **S1** Masuk Gang | `180–719` (540) | [phaseE2/scenes.tsx](phaseE2/scenes.tsx) (`Entry`) | Oklusi far-leg motor & `Departure`, balon bentakan merah `(!) HEI! KEJAR!` |
| **S2** Kejar-kejaran | `720–1379` (660) | [phaseE2/bike.tsx](phaseE2/bike.tsx) (`Chase`) | Oklusi far-leg 4 motor, peta `180/390`, rem & skid `556–605` (audit dengar lulus) |
| **S3** Todongan & Impact | `1380–2119` (740) | [phaseE2/bike.tsx](phaseE2/bike.tsx) (`Threat`) | Oklusi far-leg motor polisi, pistol `86`, pukulan `681` & tendangan `721` |
| **S4** Split Panel | `2120–2629` (510) | [phaseD5/A/scenes.tsx](phaseD5/A/scenes.tsx) (`Panels`) | Panel `44/116`, Abil terpental `161` + jatuh `193`, bentakan `369` |
| **S5** Ancaman & HP | `2630–3603` (974) | [phaseD5/B/scenes.tsx](phaseD5/B/scenes.tsx) (`Phone`) | Insert HP `447` (audit dengar lulus), zoom `597–831`, **BLEEP 1** `3462` |
| **S6** Tarikan & Warga | `3604–4138` (535) | [phaseD5/B/scenes.tsx](phaseD5/B/scenes.tsx) (`Crowd`) | Tarikan, jatuh `100`, 4 injakan `138/181/224/262`, **BLEEP 2** `3969` |
| **S7** Ingatan & STOP | `4139–4603` (465) | [phaseE2/scenes.tsx](phaseE2/scenes.tsx) (`Stop`) | Flashback pesantren `70–228`, jarak tangan STOP `f4386` diperbaiki, oklusi far-leg escort |
| **S8** Pulang & Ojol | `4604–5383` (780) | [phaseE2/scenes.tsx](phaseE2/scenes.tsx) (`Ending`) | Motor pengawal merah turun ke `y=1178`, oklusi far-leg `TripBike` & `passenger(f)` |

- **Rig Dasar Terkunci**: [src/v2/r2/Player.tsx](src/v2/r2/Player.tsx) → [src/v2/r11/Rig.tsx](src/v2/r11/Rig.tsx) → [src/v2/r1/Study.tsx](src/v2/r1/Study.tsx) & [src/v2/r1/Portrait.tsx](src/v2/r1/Portrait.tsx).
- **Arsip (Jangan Diedit)**: `src/` (V1), `src/v2/`, `public/audio/*.wav`, `phaseB/`, `phaseC/`, `phaseC2/`, `phaseD/`, `phaseD3/`, `phaseD4/`, `phaseD5/`, `phaseE/`.

## Frozen Baseline & Safe Commands
- **483-File SHA-256 Lock**: [phaseB/baseline.csv](phaseB/baseline.csv) mengunci `src/**`, `public/audio/*.wav`, `build/**`, `scripts/**`, `out/Rui.mp4`, `out/penganiayaan-rui-final.mp4`, `out/qa/**`, dan `out/v2/characters*/**`.
- **DILARANG MENJALANKAN**: `npm run build`, `npm run audio`, `npm run qa`, `npm run render`, `npm run render:final`.
- **Perintah Aman V2 Aktif**:
  - Verifikasi Handoff + 483 Hash + Tautan: `npm run handoff:verify`
  - Cek Penuh V2 (TS + 5384f SVG/IK/Sensor/Grip + Regresi + 483 Hash): `npm run v2:check`
  - Render Still QA `1080×1920`: `node phaseE2/render-stills.cjs phaseE2/index.tsx PhaseE2-Final out/phaseE2/after <frames>`
  - Render Preview AV V2.7 (`out/phaseE2/preview/`): `node phaseE2/render-previews.cjs [nama-klip...]`
  - Buka Remotion Studio V2 (`PhaseE2-Final`): `npm run v2:studio`
  - Cloud Master Render (siap dijalankan pengguna): [.github/workflows/render-v2.yml](.github/workflows/render-v2.yml)

## Posisi V2.7 (Pra-Master Selesai, Menunggu Ekspor Master)
- **Bukti Polesan Visual (`out/phaseE2/`)**: 12 PNG *Before* (`out/phaseE2/before/`) vs 16 PNG *After* (`out/phaseE2/after/`), memverifikasi oklusi kaki kiri seluruh motor & `passenger(f)` S8, motor pengawal merah S8 di `y=1178`, jarak tangan STOP S7 `f4386`, dan balon bentakan merah S1 `f568`.
- **Bukti Audit Dengar Segmen Belum Didengar (`out/phaseE2/preview/`)**: 5 klip AV `540×960` 60fps AAC 256k ([s0-s1-entry.mp4](out/phaseE2/preview/s0-s1-entry.mp4), [s2-map-chase.mp4](out/phaseE2/preview/s2-map-chase.mp4), [s3-start.mp4](out/phaseE2/preview/s3-start.mp4), [s5-insert.mp4](out/phaseE2/preview/s5-insert.mp4), [s7-flashback-stop.mp4](out/phaseE2/preview/s7-flashback-stop.mp4)) telah didengar & ditonton langsung tanpa cacat audio/timing. Mix V2.6 dipertahankan utuh (`-19,3 LUFS`, `-2,0 dBTP`, `0 clip`, BLEEP 1000 Hz `3462` & `3969`).
- **Langkah Berikutnya**: Menunggu pilihan pengguna untuk ekspor `out/v2/rui-v2-final.mp4` (`1080×1920`, 60 fps, 5.384 frame, H.264 CRF 16, AAC 256 kbps) via (A) GitHub Actions 9-scene paralel setelah user `git commit/push`, atau (B) render lokal chunked per-scene S0–S8; setelah file tersedia, jalankan Final QA penuh (`ffprobe`, `ebur128`, `astats`, 9 scene & 8 cut, dialog V1 vs V2, Scorecard 100%) dan tulis `phaseE2/V2.7_FINAL_REPORT.md`.
