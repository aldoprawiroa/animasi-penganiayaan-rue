# Penganiayaan Rui | sesi aktif
Ikuti [aturan permanen dan HANDOFF SEKARANG](AGENTS.md) serta [ledger](V2_PROGRESS.md). Rekomendasi di sini tidak memberi izin produksi.

- **Last Agent**: OpenAI Codex
- **Last Session Role**: PRODUCTION
- **Active Milestone**: PhaseD5 (revisi Fase D, V2.5A/B/C)
- **Active Entry**: [phaseD5/index.tsx](phaseD5/index.tsx)
- **Active Composition ID**: `PhaseD5`
- **Gate Status**: `READY_FOR_REVIEW`
- **Suggested Next Role**: REVIEWER
- **Production Authorization**: PENDING_USER_APPROVAL
- **Authorized Scope**: None
- **Next Recommended Action**: Independent review PhaseD5
- **Pending User Decision**: Approval Fase D

PhaseD4 pernah READY_FOR_REVIEW, lalu [REVISION REQUIRED](phaseD4/INDEPENDENT_REVIEW.md) dan PAUSED. Pengguna mengizinkan satu putaran PhaseD5 saja. V2.4 APPROVED tanpa R5. V2.6, V2.7 dan V3 terkunci.

## Wiring
[Router](phaseD5/timeline.ts) mengikuti [timeline](src/config/timeline.ts). [Wajah](phaseD5/Faces.tsx) untuk S1/S8, [dialog](phaseD5/Bubble.tsx) untuk S4-S8. [Regresi](phaseD5/regression.cjs) dipanggil oleh v2:check.

| Scene | Frame Global (Durasi) | File Source Aktif | Modul / Aset Terkait |
|---|---|---|---|
| **S0** Hook | `0–179` (180) | [phaseC2/story.tsx](phaseC2/story.tsx) (`Hook`) | [phaseC2/actor.tsx](phaseC2/actor.tsx), [phaseB/set.tsx](phaseB/set.tsx) |
| **S1** Masuk Gang | `180–719` (540) | [phaseD5/A/scenes.tsx](phaseD5/A/scenes.tsx) (`Entry`) | [phaseD4/scooter.tsx](phaseD4/scooter.tsx), [phaseB/set.tsx](phaseB/set.tsx) |
| **S2** Kejar-kejaran | `720–1379` (660) | [phaseD4/scooter.tsx](phaseD4/scooter.tsx) (`Chase`) | [phaseC2/story.tsx](phaseC2/story.tsx), [phaseB/vehicle.ts](phaseB/vehicle.ts) |
| **S3** Todongan & Impact | `1380–2119` (740) | [phaseD4/scooter.tsx](phaseD4/scooter.tsx) (`Threat`) | [phaseC2/story.tsx](phaseC2/story.tsx), [phaseC2/actor.tsx](phaseC2/actor.tsx) |
| **S4** Split Panel | `2120–2629` (510) | [phaseD5/A/scenes.tsx](phaseD5/A/scenes.tsx) (`Panels`) | [phaseC2/actor.tsx](phaseC2/actor.tsx), [phaseB/light.tsx](phaseB/light.tsx) |
| **S5** Ancaman & HP | `2630–3603` (974) | [phaseD5/B/scenes.tsx](phaseD5/B/scenes.tsx) (`Phone`) | `censor5` lokal `831` (global `3461`, bleep `3462`) |
| **S6** Tarikan & Warga | `3604–4138` (535) | [phaseD5/B/scenes.tsx](phaseD5/B/scenes.tsx) (`Crowd`) | [phaseD4/B/motion.ts](phaseD4/B/motion.ts), [phaseD3/B/Neighbours.tsx](phaseD3/B/Neighbours.tsx), `censor6` lokal `364` (global `3968`, bleep `3969`) |
| **S7** Ingatan & STOP | `4139–4603` (465) | [phaseD5/C/scenes.tsx](phaseD5/C/scenes.tsx) (`Stop`) | Memory SVG internal |
| **S8** Pulang & Ojol | `4604–5383` (780) | [phaseD5/C/scenes.tsx](phaseD5/C/scenes.tsx) (`Ending`) | [phaseD4/scooter.tsx](phaseD4/scooter.tsx), [phaseB/set.tsx](phaseB/set.tsx) |

- **Rig Dasar Terkunci**: [src/v2/r2/Player.tsx](src/v2/r2/Player.tsx) → [src/v2/r11/Rig.tsx](src/v2/r11/Rig.tsx) → [src/v2/r1/Study.tsx](src/v2/r1/Study.tsx) & [src/v2/r1/Portrait.tsx](src/v2/r1/Portrait.tsx).
- **Arsip (Jangan Diedit untuk Revisi Baru)**: `src/` (V1), `src/v2/`, `phaseB/`, `phaseC/`, `phaseC2/`, `phaseD/`, `phaseD3/`, `phaseD4/`. Setiap tahap/revisi visual baru wajib memakai folder tulis terpisah (mis. `phaseD5/` atau `phaseE/`).

## 3. Frozen Baseline & Safe Commands
- **483-File SHA-256 Lock**: Daftar lengkap di [phaseB/baseline.csv](phaseB/baseline.csv) mengunci `src/**`, `public/audio/*.wav`, `build/**`, `scripts/**`, `out/Rui.mp4`, `out/penganiayaan-rui-final.mp4`, `out/qa/**`, dan `out/v2/characters*/**`.
- **DILARANG MENJALANKAN** `npm run build`, `npm run audio`, `npm run qa`, `npm run render`, atau `npm run render:final` (semua skrip lama ini menimpa berkas V1 dan merusak 483 hash!).
- **Perintah Aman V2 Aktif**:
  - Verifikasi Handoff + 483 Hash + Tautan: `npm run handoff:verify`
  - Cek Penuh V2 (TypeScript + Audit SVG/IK/Sensor/Grip + Regresi R1.1): `npm run v2:check`
  - Buka Remotion Studio V2 (`PhaseD5`): `npm run v2:studio`
  - Render Still / Preview Terarah `PhaseD5`: `node phaseD5/render.cjs <nama>,<startFrame>[,<endFrame>]` (menulis ke `out/phaseD5/`, menolak menimpa file yang sudah ada)
  - Render Master Paralel Cloud (V2.7): GitHub Actions manual `workflow_dispatch` di [.github/workflows/render-v2.yml](.github/workflows/render-v2.yml)

## Posisi dan risiko
- IR-D01 sampai IR-D04 CLOSED pada sampel [laporan PhaseD5](phaseD5/REPORT.md). QA lokal lulus, 193.008 segmen, 1.320 titik setang, 148 frame kontak S8. Gunakan hanya bukti tertaut dalam laporan. STOP FOR USER REVIEW. Tidak ada izin PhaseD6 atau Fase E.
- Pembanding [PhaseD4](phaseD4/index.tsx) tetap tersedia. Verifikasi lokal penuh 483 hash, CI mengecualikan build dan out. Cloud belum dijalankan.
  - *Catatan Resmi V2.4 R4 untuk V2.7*: (1) Oklusi grip penjaga kiri saat recoil frame `2066–2068` & `2100–2105`, (2) Variasi ekspresi Rui saat menerima benturan S3, (3) Intensitas kejar-kejaran S2 pasca-audio V2.6.
  - *Minor S6 (`IR-D05`)*: Oklusi kecil antarkaki saat Rui jatuh (diterima, jangan bongkar koreografi tarikan `PhaseD4`).

