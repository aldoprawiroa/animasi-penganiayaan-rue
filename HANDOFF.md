# Penganiayaan Rui | sesi aktif
Ikuti [aturan permanen dan HANDOFF SEKARANG](AGENTS.md) serta [ledger](V2_PROGRESS.md). Rekomendasi di sini tidak memberi izin produksi.

- **Last Agent**: Antigravity (Gemini)
- **Last Session Role**: PRODUCTION
- **Active Milestone**: V2.6 Audio Overhaul (`PhaseE`)
- **Active Entry**: [phaseE/index.tsx](phaseE/index.tsx)
- **Active Composition ID**: `PhaseE-Audio`
- **Gate Status**: `READY_FOR_REVIEW`
- **Suggested Next Role**: REVIEWER
- **Production Authorization**: PENDING_USER_APPROVAL
- **Authorized Scope**: None
- **Next Recommended Action**: Independent review V2.6 Audio Overhaul (5 preview AV & metrik audio)
- **Pending User Decision**: Approval V2.6 Audio Overhaul

Fase D (9 scene visual komposisi `PhaseD5`, tanpa `PhaseD6`) resmi **APPROVED** dan dikunci sebagai acuan visual untuk V2.6. V2.4 APPROVED tanpa R5. V2.7 dan V3 terkunci.
Catatan teknis: Composition ID memakai `PhaseE-Audio` (tanda hubung `-`, bukan `_`) karena `validateCompositionId` Remotion 4.0.550 melarang garis bawah.

## Wiring
[Entry V2.6](phaseE/index.tsx) mengimpor visual terkunci [PhaseD5](phaseD5/timeline.ts) (*read-only*) via [phaseE/timeline.ts](phaseE/timeline.ts) dan menghubungkan audio V2 (`public/audio-v2/sfx.wav` + prioritas `public/audio/bgm.mp3` / fallback `public/audio-v2/bgm.wav`, volume `0.16`). [Generator audio](phaseE/audio.mjs) & [DSP](phaseE/audio/dsp.mjs); [verifikasi](phaseE/verify-audio.mjs); [regresi](phaseE/regression.cjs) dipanggil oleh `v2:check`.

| Scene | Frame Global (Durasi) | File Source Visual (Terkunci PhaseD5) | Modul / Cue Audio V2.6 Terkait |
|---|---|---|---|
| **S0** Hook | `0–179` (180) | [phaseC2/story.tsx](phaseC2/story.tsx) (`Hook`) | Drone, detak jantung, klik pistol, rewind `135` |
| **S1** Masuk Gang | `180–719` (540) | [phaseD5/A/scenes.tsx](phaseD5/A/scenes.tsx) (`Entry`) | Motor santai (`0–310`), ambush idle, geber `372`, launch `510` |
| **S2** Kejar-kejaran | `720–1379` (660) | [phaseD4/scooter.tsx](phaseD4/scooter.tsx) (`Chase`) | 4 motor berlapis, peta `180/390`, rem & skid `556–605` + thud |
| **S3** Todongan & Impact | `1380–2119` (740) | [phaseD4/scooter.tsx](phaseD4/scooter.tsx) (`Threat`) | Motor berat, pistol `86`, detak jantung, pukulan `681` & tendangan `721` |
| **S4** Split Panel | `2120–2629` (510) | [phaseD5/A/scenes.tsx](phaseD5/A/scenes.tsx) (`Panels`) | Panel `44/116`, Abil terpental `161` + jatuh `193`, bentakan `369` |
| **S5** Ancaman & HP | `2630–3603` (974) | [phaseD5/B/scenes.tsx](phaseD5/B/scenes.tsx) (`Phone`) | Insert HP `447`, zoom `597–831`, **BLEEP 1** `3462` (`57,700 s`) |
| **S6** Tarikan & Warga | `3604–4138` (535) | [phaseD5/B/scenes.tsx](phaseD5/B/scenes.tsx) (`Crowd`) | Tarikan, jatuh `100`, 4 injakan `138/181/224/262`, **BLEEP 2** `3969` (`66,150 s`) |
| **S7** Ingatan & STOP | `4139–4603` (465) | [phaseD5/C/scenes.tsx](phaseD5/C/scenes.tsx) (`Stop`) | Flashback pesantren `70–228`, STOP `229`, motor pengawal `393` |
| **S8** Pulang & Ojol | `4604–5383` (780) | [phaseD5/C/scenes.tsx](phaseD5/C/scenes.tsx) (`Ending`) | BGM melankolis felt-piano/pad, Abil turun/susul, ojol `441–779` |

- **Rig Dasar Terkunci**: [src/v2/r2/Player.tsx](src/v2/r2/Player.tsx) → [src/v2/r11/Rig.tsx](src/v2/r11/Rig.tsx) → [src/v2/r1/Study.tsx](src/v2/r1/Study.tsx) & [src/v2/r1/Portrait.tsx](src/v2/r1/Portrait.tsx).
- **Arsip (Jangan Diedit)**: `src/` (V1), `src/v2/`, `public/audio/*.wav`, `phaseB/`, `phaseC/`, `phaseC2/`, `phaseD/`, `phaseD3/`, `phaseD4/`, `phaseD5/`.

## Frozen Baseline & Safe Commands
- **483-File SHA-256 Lock**: [phaseB/baseline.csv](phaseB/baseline.csv) mengunci `src/**`, `public/audio/*.wav`, `build/**`, `scripts/**`, `out/Rui.mp4`, `out/penganiayaan-rui-final.mp4`, `out/qa/**`, dan `out/v2/characters*/**`.
- **DILARANG MENJALANKAN**: `npm run build`, `npm run audio`, `npm run qa`, `npm run render`, `npm run render:final`.
- **Perintah Aman V2 Aktif**:
  - Verifikasi Handoff + 483 Hash + Tautan: `npm run handoff:verify`
  - Cek Penuh V2 (TS + 5384f SVG/IK/Sensor/Grip + Regresi + 483 Hash): `npm run v2:check`
  - Sintesis & Verifikasi Audio V2.6: `node phaseE/audio.mjs` lalu `node phaseE/verify-audio.mjs`
  - Render Preview AV V2.6 (`out/phaseE/audio/`): `node phaseE/render-previews.cjs [nama-klip...]`
  - Buka Remotion Studio V2 (`PhaseE-Audio`): `npm run v2:studio`
  - Cloud Master Render (V2.7, belum dijalankan): [.github/workflows/render-v2.yml](.github/workflows/render-v2.yml)

## Posisi V2.6 & Watchlist V2.7
- **Deliverable V2.6**: [laporan V2.6](phaseE/V2.6_REPORT.md), [metrik QA](out/phaseE/audio/qa-metrics.json), serta 5 cuplikan AV (`540×960` 60fps AAC 256k): [chase-brake.mp4](out/phaseE/audio/chase-brake.mp4), [impacts.mp4](out/phaseE/audio/impacts.mp4), [sensor5.mp4](out/phaseE/audio/sensor5.mp4), [sensor6.mp4](out/phaseE/audio/sensor6.mp4), [ending.mp4](out/phaseE/audio/ending.mp4).
- **Metrik Mix Penuh V2.6**: `-19,3 LUFS`, `LRA 10,2 LU`, `True Peak -2,0 dBTP` (`< -1,0 dBTP`), `Flat factor 0`, `4.307.200` sampel (`89,733 s`); BLEEP 1000 Hz presisi di global `3462` & `3969` (nol bocor). STOP FOR USER REVIEW.
- **6 Watchlist Visual Fase D (dipertahankan untuk V2.7 Final QA, JANGAN ubah di V2.6)**:
  1. Perspektif motor pengawal merah S8 (`phaseD5/C/scenes.tsx` ~baris 433: `y=1034` terlalu tinggi ~130 px di atas batas jalan `y≈1165`).
  2. Oklusi genggaman penjaga kiri S3 (master `2066–2068` & `2100–2105`, diterima MINOR).
  3. Variasi ekspresi Rui saat menerima benturan S3.
  4. Intensitas kejar-kejaran S2 setelah audio V2.6 (uji final pada full playback V2.7).
  5. Kontinuitas & keterbacaan balon dialog pada playback 1x (opsional samakan gaya `HEI! KEJAR!` S1).
  6. Jarak tangan STOP S7 dekat kerudung Dinda `f4386`.
