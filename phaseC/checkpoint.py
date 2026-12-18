from pathlib import Path
import re
p=Path('V2_PROGRESS.md')
s=p.read_text(encoding='utf8').replace('Status: IN_PROGRESS','Status: PAUSED · dua koreksi, MAJOR tersisa').replace('Fase B selesai diuji.', '[V2.4 dan bukti](phaseC/REPORT.md) · 12 pasangan, hero, 4 preview dan QA tersedia. Tumpuan petugas, oklusi, tracking dan mirror belum tuntas. Fase B selesai diuji.').replace('Review V2.4 setelah QA.', 'Review pengguna atas V2.4 dan keputusan izin koreksi lanjutan.').replace('Kalibrasi motor, acting dan cahaya dalam scene.', 'STOP FOR USER REVIEW. Jangan mulai V2.5.')
p.write_text(s,encoding='utf8')
p=Path('V2_RESUME_CONTEXT.md')
p.write_text(p.read_text(encoding='utf8').replace('Hanya V2.4 IN_PROGRESS.', 'V2.4 PAUSED setelah dua koreksi. [Laporan](phaseC/REPORT.md) · phaseC/index.tsx dan out/C. Tunggu review. Jika diizinkan, prioritaskan plant S3 f77–103 dan 627–669 serta perspektif S2. Gunakan folder baru.'),encoding='utf8')
with open('VISUAL_QA_RULES.md','a',encoding='utf8') as file:file.write('\n## V2.4\nGrip R1.1 memuat properti. Cek penumpang tanpa properti dan dua handle terpisah. Saat uji mirror, samakan panjang proyeksi kaki. Ukur tapak dalam koordinat dunia selama plant, termasuk turun dari kendaraan. Periksa jumlah kepala dan lengan setelah komposit OTS.\n')
p=Path('phaseC/REPORT.md')
print('broken', [l for l in re.findall(r'\]\((.*?)\)',p.read_text(encoding='utf8')) if not (p.parent/l).exists()])
