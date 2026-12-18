# V2.4 · Cinematic Proof
**PAUSED · STOP FOR USER REVIEW**. Dua putaran koreksi terpakai. Fase B APPROVED oleh pengguna. V2.5 terkunci.

[Hero OTS 1080×1920](../out/C/C-1570.png) · [12 pasangan](../out/C/pairs.jpg) · [Koreksi](../out/C/changes.jpg) · [Bukti](../out/C/)

## Yang terlihat
- **S0**. Mata dan mulut Rui memenuhi bingkai. Kamera miring mundur sampai terlihat laras dan telapak. [Rewind 131–139](../out/C/seq135.jpg) mengganti judul tepat f135. Pada versi awal sisi wajah dekat tepi kiri. Setelah koreksi kedua mata berada di dalam bingkai.
- **S2**. [Kalibrasi awal](../out/C/cal.png) menunjukkan kesalahan properti grip. [Hasil](../out/C/calibrated.png) memakai embrace untuk penumpang. Tinggi Rui berdiri sekitar 430 unit, diameter roda 152, poros berjarak 455, jok memanjang untuk tiga panggul berjarak 135. Dinda memegang setang, Rui di tengah, Abil di belakang. [Peta 360 px](../out/C/mobile.jpg) menunjukkan keluarga lalu empat pengejar sesuai V1, polisi gemuk sendiri, dua pasang polisi dan teman Rui diapit polisi. Label terakhir dipisah dari motor. [Awal rem](../out/C/seq1276.jpg) dan [berhenti](../out/C/seq1325.jpg) menunjukkan beban ke depan dan garpu turun.
- **S3**. [Masuk OTS](../out/C/seq1484.jpg) dari gang buntu. Wajah petugas tambahan pada [uji awal](../out/C/a1570.png) hilang. Bahu gelap, mata terbuka dan dua telapak mengarahkan perhatian ke Rui. [Pukulan](../out/C/seq2061.jpg) mengenai pipi, [tendangan](../out/C/seq2101.jpg) menyentuh torso. Tanpa Burst dan shake. [Detail tahan, kontak, recoil](../out/C/hands.jpg) menunjukkan perubahan siku dan kepala. Kedua aksi mengikuti Held V1.
- **Cahaya**. Set B dan C memakai pool lampu, bayangan kontak, tepi hangat, reduksi terang petugas dan perubahan terang motor keluarga terhadap jarak. Kontur rambut terpisah, namun intensitas garis tepi masih seragam.

## Preview dan pengukuran
|Klip · master inklusif|Durasi|Render video lokal|True peak dBTP|
|---|---:|---:|---:|
|[Hook](../out/C/Hook.mp4) 0–179|3 s|18,90 s|−9,5|
|[Chase](../out/C/Chase.mp4) 1090–1329|4 s|7,91 s|−6,5|
|[Threat](../out/C/Threat.mp4) 1440–1679|4 s|20,04 s|−11,4|
|[Impact](../out/C/Impact.mp4) 2000–2119|2 s|8,37 s|−6,0|

[Log](../out/C/time.txt) tidak termasuk bundle dan mux. [FFprobe, ebur128, astats, hash](../out/C/qa.txt) mengonfirmasi H.264 540×960 60 fps dan AAC dari penganiayaan-rui-final.mp4 sesuai offset. SHA-256 483 berkas cocok. Hero render ulang identik. [Entry](index.tsx) C24 memakai timeline master, kosong di luar tiga scene. Calibration terpisah. Audio ditambahkan oleh [finish.py](finish.py).

TypeScript lulus. [SSR 1.580 frame](../out/C/allframes.txt) tanpa exception, NaN, Infinity atau textLength. [IK](../out/C/measure.txt) 51.136 panjang ruas pengendara dan interaksi lokal, toleransi 1e-7, galat maksimum 5,69e−14. Deviasi dua anchor setang 0, perubahan jarak setelah 605 nol. Roda memakai jarak / radius. [R1 negatif](../out/C/negative.txt) gagal sesuai harapan, [R1.1](../out/C/positive.txt) lulus 1.054 kasus, 86 sisi dikecualikan. [R2](../out/C/regression.txt) lulus. Tes R1.1 lama menulis ulang anatomy.json pada jalur lama. Gunakan salinan skrip berjalur terisolasi ke depan.

[Pasangan](../out/C/paired.png) memperlihatkan Dinda, Rui, pemukul dan penendang. Kolom kanan cermin diagnostik. Proyeksi kaki penyerang dikunci 87 unit di kedua kolom karena default mirror 79 gagal menjangkau tumpuan pada f681. Mirror penyerang tidak dipakai dalam scene. Gambar menunjukkan jari terbuka, grip terlipat dan arah siku. Tangan jauh dan ibu jari yang tertutup belum bisa dipastikan.

## Penilaian artistik dan batas
Video Understanding dengan audio pada Hook 1,8–2,8 s, Chase 2,9–4 s, Threat 0–4 s dan Impact 0–2 s. Terdengar sapuan rewind, suara rem bernada tinggi, dengung rendah dan dua hentakan. Sampling 1,5–5 fps dilengkapi frame berurutan ±4. Belum diuji playback visual kontinu 1×, semua sampel audio, pelacakan optik setiap jari dan roda, serta sambungan ke scene lain. Nilai subjektif untuk sampel saja, 100% kategori terwakili.

|Kategori|Bobot|S0|S2|S3|
|---|---:|---:|---:|---:|
|Desain|10%|9|9|8|
|Ekspresi|8%|9|7|8|
|Kelancaran|12%|8|7|6|
|Bobot|10%|8|8|6|
|Lingkungan|8%|8|8|8|
|Cahaya|8%|8|7|7|
|Kamera|10%|9|7|8|
|Cerita|10%|9|8|8|
|Kontinuitas|8%|8|7|6|
|Mobile|6%|9|9|8|
|Audio|5%|8|8|8|
|Sinkronisasi|5%|9|9|9|
|Tertimbang|100%|8.49|7.75|7.37|

**CRITICAL** tidak ditemukan pada sampel final. **MAJOR** S3 f77–103 dan 627–669, petugas berpindah dengan tapak tetap relatif ke badan. Perlu fase turun, langkah dan plant. Tangan penjaga tertutup saat recoil. S2 tracking samping dan peta atas belum memberi variasi perspektif yang cukup, transisi jarak motor ke dinding perlu penyelarasan dengan laju jalan. **MINOR** tepi cahaya, kepala penumpang berdekatan saat rem, perubahan ekspresi dialog terbatas. Risiko sebelum V2.5 meliputi tumpuan, mirror, oklusi, gerak bibir dan kontinuitas kendaraan. Tunggu keputusan pengguna sebelum revisi.

## PNG pada frame master yang sama
|Scene|Master|Awal|Revisi|
|---|---:|---|---|
|0|4|[V1](../out/C/V1-4.png)|[V2.4](../out/C/C-4.png)|
|0|111|[V1](../out/C/V1-111.png)|[V2.4](../out/C/C-111.png)|
|2|850|[V1](../out/C/V1-850.png)|[V2.4](../out/C/C-850.png)|
|2|1050|[V1](../out/C/V1-1050.png)|[V2.4](../out/C/C-1050.png)|
|2|1276|[V1](../out/C/V1-1276.png)|[V2.4](../out/C/C-1276.png)|
|2|1325|[V1](../out/C/V1-1325.png)|[V2.4](../out/C/C-1325.png)|
|3|1440|[V1](../out/C/V1-1440.png)|[V2.4](../out/C/C-1440.png)|
|3|1570|[V1](../out/C/V1-1570.png)|[V2.4](../out/C/C-1570.png)|
|3|1930|[V1](../out/C/V1-1930.png)|[V2.4](../out/C/C-1930.png)|
|3|2061|[V1](../out/C/V1-2061.png)|[V2.4](../out/C/C-2061.png)|
|3|2068|[V1](../out/C/V1-2068.png)|[V2.4](../out/C/C-2068.png)|
|3|2101|[V1](../out/C/V1-2101.png)|[V2.4](../out/C/C-2101.png)|

