from pathlib import Path
import re
p=Path('V2_PROGRESS.md')
s=p.read_text(encoding='utf8').replace('dua koreksi, MAJOR tersisa','empat koreksi termasuk dua tambahan berizin, MAJOR oklusi tersisa')
s=s.replace('Tumpuan petugas, oklusi, tracking dan mirror belum tuntas.', '[Koreksi R3–R4](phaseC2/REPORT.md) · tumpuan dan rem terverifikasi, grip kiri masih tertutup sesaat.').replace('Review pengguna atas V2.4 dan keputusan izin koreksi lanjutan.', 'Dua koreksi tambahan berizin selesai. Tunggu review pengguna atas R4.')
p.write_text(s,encoding='utf8')
p=Path('V2_RESUME_CONTEXT.md')
s=p.read_text(encoding='utf8')
s=s[:s.index('V2.4 PAUSED')]+'V2.4 PAUSED setelah empat koreksi termasuk dua tambahan. [R3–R4](phaseC2/REPORT.md) · phaseC2/index.tsx, out/C2. Tumpuan dan rem terverifikasi. Tunggu review pengguna. Jika diizinkan prioritaskan grip kiri master 2066–2068 dan 2100–2105. Pisahkan jalur baru. '+s[s.index('V2.5 terkunci.'):]
p.write_text(s,encoding='utf8')
with open('VISUAL_QA_RULES.md','a',encoding='utf8') as f:f.write('\nV2.4 R4 · Cocokkan perpindahan dinding dan marka dengan rotasi roda per shot. Cek tumpuan dalam koordinat dunia dan visibilitas grip pada setiap frame recoil. Siku atau kaki di depan dapat menutup genggaman meski galat anchor nol.\n')
p=Path('phaseC2/REPORT.md')
print('broken', [l for l in re.findall(r'\]\((.*?)\)',p.read_text(encoding='utf8')) if not (p.parent/l).exists()])
