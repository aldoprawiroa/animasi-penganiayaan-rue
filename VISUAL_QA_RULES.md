# Pemeriksaan visual wajib

V2.3 · Cek titik paling luar jari sepanjang putaran STOP saat zoom. Uji jarak kedua kepala saat bahu terkunci dan saat recoil. Pada profil bercermin, tentukan ulang identitas rantai dekat lalu teruskan reflected ke Hand. Bandingkan kedua sisi di gambar dan markup. Kontak pergelangan yang tepat belum menjamin ruang wajah.

Fase B · Sambungkan modul jalan layang pada y yang sama saat tracking lateral. Tetapkan stroke bayangan kontak secara eksplisit agar garis tebal kendaraan tidak diwarisi.

Sebelum membuat atau mengubah scene, baca aturan ini dan tentukan frame awal, puncak gerak, serta akhir setiap aksi. Sesudahnya, render PNG dan periksa adegan kembali terhadap kelima aturan. Catat setiap cacat yang diperbaiki, lalu render ulang frame terkait (maksimal dua putaran perbaikan).

1. Hindari gambar diam lebih dari dua detik. Gerakkan kamera, marka, suspensi atau elemen komik secara bertahap.
2. Ujung panah harus menyentuh kepala atau tubuh yang dimaksud. Pisahkan ikon reaksi dari ekor balon.
3. Ikat waktu balon pada pembicara. Ikuti geraknya atau hilangkan balon saat ia pergi.
4. Periksa wajah, roda dan ujung gerak kamera. Hindari teks bertumpuk. Pada 1080 × 1920, seluruh teks harus berada di antara y=150 dan y=1640.
5. Beri bobot pada rem, benturan dan pukulan lewat perubahan postur, hentakan kamera atau kilatan dua frame.

## Pelajaran dari Tahap 1

- Hitung batas roda setelah rotasi dan zoom. Saat mengerem, putar motor di sekitar kontak ban depan dan redam getaran setelah berhenti.
- Saat label diam di layar, hitung posisi tubuh setelah transformasi kamera. Periksa juga frame ketika motor mulai pergi.
- Pertahankan gerak jalan selama membaca formasi. Tampilkan label bertahap dan tandai penumpang tengah dengan lingkaran berdenyut.
- Bentangkan vignette sampai melewati sudut gambar dan ukur label panjang terhadap lebar kotaknya.

## Tahap 2 — putaran pertama

- Scene 3 dan 5. Saat Rui meronta, hitung posisi tangan pencengkeram dari pergeseran dan sudut tubuh Rui. Uji saat simpangan paling jauh, termasuk tarikan rambut di Scene 6.
- Scene 4. Sisakan ruang di bawah garis panel miring untuk rambut dan tangan yang terangkat. Periksa ujung lintasan Abil saat terpental.
- Scene 5. Sambungkan tangan yang memegang HP ke bahu di setiap tahap gerak. Dekatkan tanda seru ke blok sensor.
- Scene 6. Pisahkan tag tuduhan dari ujung gerigi. Setelah injakan, geser pelaku agar gerak maju warga terbaca.
- Scene 7. Pisahkan siluet kaki polisi dari wajah Rui. Beri jarak antara ikon dan rambut serta antara balon ingatan dan kepala.
- Scene 8. Cocokkan alis dan mulut dengan air mata pengemudi agar ekspresi tidak tampak datar.

## Tahap 2 — putaran kedua

- Scene 4. Gunakan dasar hitam di balik panel terpisah agar celah tidak memperlihatkan potongan gambar lain.
- Scene 6. Hitung titik jambakan dari sudut lari ditambah sudut jatuh dan ayunan vertikal kepala. Interpolasi lurus membuat jari terlepas dari rambut.
- Scene 8. Tempatkan Dinda di lapisan depan saat ojol melintas dan pertahankan posisi motor saat penumpang naik agar tidak tampak meloncat.

Ulangi pemeriksaan dengan `npm run build` lalu `node visual-qa.cjs`. Untuk frame tertentu gunakan misalnya `node visual-qa.cjs 4-181 6-97`. Angka kedua adalah frame lokal scene. PNG disimpan di `out/qa`.

## Tahap 3 — kontinuitas, gerak dan suara

1. Scene 8. Mengubah urutan lapisan saja masih membuat ojol melintas di tubuh Dinda. Dekati dari sisi kanan dengan perlambatan, sisakan sekitar 60 px antara kontur tubuh dan belakang motor. Periksa frame lokal 451, 476, 500, 610 dan 631. Dinda baru mendekat setelah motor berhenti.
2. Scene 3 dan 8. Tentukan cat kendaraan dari identitas motor. Motor Rui tetap cyan #1d93af saat kosong, berboncengan maupun dikendarai Abil sendiri.
3. Scene 8. Pertahankan alis cemas dan air mata Dinda selama meminta bantuan sampai duduk di motor. Periksa perpindahan pose dan arah ekor balon.
4. Scene 5. Naikkan zoom dan getaran secara bertahap sepanjang bentakan sampai sensor. Jaga balon tetap stabil dan cek jarak kepala dari ekornya pada akhir zoom.
5. Scene 4. Selama dua frame benturan Abil, pertahankan siluet dan garis ledakan di panel bawah. Lebihkan bidang putih melewati batas panel agar getaran tidak membuka celah tepi.
6. Pada MP4 awal, kilatan putih dan hitam juga menghapus aksi Scene 3 dan 6. Pertahankan gambar kontras tinggi, arahkan ledakan ke titik kontak, lalu periksa frame sebelum dan sesudah benturan.
7. Pakai cue lokal dari timeline.ts. Pada animasi spring, frame awal berskala nol. Bleep dimulai satu frame kemudian saat blok pertama terlihat. Periksa puncak campuran sesudah mengganti musik.

Jalankan `npm run audio` dengan Node 24 untuk membuat ulang WAV. `npm run qa` melakukan build dan render PNG. File opsional `public/audio/bgm.mp3` menggantikan musik bawaan saat Studio dibuka ulang atau saat render. Pindahkan file tersebut keluar dari folder audio untuk kembali ke WAV. `npm run render:final` membuat ulang audio prosedural dan menulis MP4 terpisah tanpa menimpa Rui.mp4.

## V2 — tambahan lintas sudut

- Saat beralih side ke three-quarter, bandingkan frame terakhir dan pertama. Periksa tangan dekat/jauh, pemilik properti, arah pupil dan kaki tumpu dalam koordinat dunia. Jangan biarkan anggota tubuh menembus objek.
- Uji perubahan lampu pada wajah dan baju dalam warna serta grayscale. Bayangan harus tetap menyentuh ban dan sepatu saat kamera bergerak. Hindari clipping visual maupun audio.
- Untuk setiap bug baru yang diperbaiki, catat kondisi pemicu, frame uji dan aturan pencegahan setelah verifikasi. Ikuti [review audiovisual](VIDEO_QA_PROTOCOL.md) dengan maksimal dua putaran revisi visual per milestone kecuali pengguna meminta tambahan.

## V2.1 — regresi rig

- Acting f320. Saat dua tangan bertemu, jaga siku di sisi luar dan periksa kedua lengan di depan torso tanpa menutupi wajah.
- Acting f120 dan profil heavy. Ikat sabuk ke lebar panggul, geser hanya gesper bersama garis tengah jaket.
- Lembar f0. Uji jarak rambut tertinggi dari judul dengan Teman Rui dan jarak mulut terbuka dari dagu dengan profil polisi kenalan.
- Acting f402–417. Periksa jarak siku dan pergelangan di tengah busur STOP. Pose awal dan akhir yang benar belum menjamin panjang lengan terbaca saat bergerak.

## V2.1 R1 — kontrol ekspresi

- Pada lembar empat sudut f0, pilih preset netral secara eksplisit. Intensitas nol saja masih bisa mewarisi arah pupil atau ukuran iris preset aktif. Bandingkan kedua mata terhadap sumbu dada sebelum menilai rotasi.
- Saat menguji permohonan tanpa simbol, periksa hubungan sudut bibir dengan bukaan rahang. Lengkungan ke atas pada mulut terbuka sempit terbaca sebagai senyum pada pilot. Bandingkan dengan takut dan cemas pada 360 px.

## R1.1 — gerbang anatomi berpasangan

Setiap perubahan rig, sudut, mirror induk, gestur atau properti wajib menguji kedua sisi. Gunakan [tes lokal](scripts/r11/test.cjs) dan [contoh laporan](V2.1_R1.1_REVIEW.md). Perluas kasus saat peran atau proyeksi baru ditambahkan.

1. **A · Identitas dan permukaan.** Tetapkan kiri/kanan tokoh sejak bahu sampai pergelangan. Pertahankan saat bersilang atau membelakangi kamera. Pisahkan gestur dari telapak, sisi dan punggung. Cerminkan seluruh anatomi sekitar pergelangan tepat sekali setelah menghitung mirror induk. Verifikasi ibu jari terhadap sumbu pangkal jari tengah dengan hasil transformasi aktual. Uji urutan jari, lipatan, buku jari dan bayang. Jangan menukar permukaan hanya karena rotasi di layar. Lewati tampak samping saat benar-benar berbalik dan jangan gunakan skala nol.
2. **B · Sambungan.** Ukur kedua segmen setiap frame dalam koordinat karakter. Catat acuan, proyeksi yang disengaja, toleransi, min–maks dan deviasi terburuk berikut frame. Uji arah siku, sambungan, loncatan, putaran pergelangan dan kontur setelah komposit pada 360 px.
3. **C · Tumpuan.** Untuk empat sudut, cocokkan panggul, lutut, pergelangan, tumit, ujung sepatu dan bidang lantai masing-masing. Bandingkan koordinat sepanjang hold serta kontur sepatu rapat. Jangan paksa kaki jauh ke garis kaki dekat.
4. **D · Interaksi.** Uji lengan silang, oklusi, tangan bebas dan genggaman sebelum, tengah dan sesudah gerak aktual. Gagang di antara telapak dan jari, ibu jari berlawanan. Pisahkan cermin tangan dari properti. Ukur titik kontak dan arah benda. Wajib tambah STOP pada R2 dan kedua pegangan setang saat integrasi motor.
5. **E · Bukti.** Jalankan `node scripts/r11/test.cjs --negative` (harus keluar 1, kanan Rui R1 f100 expected +1 actual −1, kiri lulus), lalu `node scripts/r11/test.cjs` (harus keluar 0). Periksa proyeksi samping secara visual karena tanda orientasinya ambigu. Render via `node scripts/r11/render.cjs`, susun bukti dengan `python scripts/r11/evidence.py`. Bandingkan f99–101 dan transisi dengan crop identik. Hanya saat telapak menghadap penonton dan jari ke atas, ibu jari kanan tokoh harus di kanan telapaknya dan kiri di kiri. Orientasi terbalik yang terkonfirmasi menghalangi kelulusan walau skor total tinggi.

## V2.1 R2 · lembar dan STOP
Periksa batas tiap sel f0 setelah skala tokoh dan penyelarasan sol. Rambut Teman Rui sempat menimpa nama pada baris sebelumnya. Bandingkan siluet dan warna Abil f75 karena kepalan dekat bisa menyatu dengan siku jauh. Untuk STOP sertakan putaran f392–399 sebelum busur f402–417 dan tahan f440.

## V2.4
Grip R1.1 memuat properti. Cek penumpang tanpa properti dan dua handle terpisah. Saat uji mirror, samakan panjang proyeksi kaki. Ukur tapak dalam koordinat dunia selama plant, termasuk turun dari kendaraan. Periksa jumlah kepala dan lengan setelah komposit OTS.

V2.4 R4 · Cocokkan perpindahan dinding dan marka dengan rotasi roda per shot. Cek tumpuan dalam koordinat dunia dan visibilitas grip pada setiap frame recoil. Siku atau kaki di depan dapat menutup genggaman meski galat anchor nol.

## Fase D
Uji akhir gerak menjauh sampai fade. Proyeksikan jarak jok dengan skala motor dan ukur kedua tangan pada jaket pengemudi. Jarak tetap di layar dapat memutus grip walaupun pose naik lulus. Periksa pula selisih posisi antarframe saat berganti dari tarikan ke jatuh dan telapak STOP terhadap wajah setelah mirror.

PhaseD3 · Saat tokoh menoleh, periksa apakah membalik kepala saja menjaga sisi anatomis gestur. Periksa lengan bebas di samping badan dan telapak aktif di depan latar ramai. Tempatkan sol warga relatif terhadap garis tanah tiap baris dan cocokkan bayangan kontak.

PhaseD4 · Pada langkah menyamping, cocokkan arah ujung sepatu dan tekukan lutut dengan perpindahan tubuh. Periksa rantai tangan kanan setelah mirror penuh. Pada tarikan, uji jarak kedua kepala saat dada berbalik serta orientasi sol terpisah dari torso. Pada motor, periksa sambungan visual dari garpu ke tiap genggaman saat suspensi turun.

PhaseD5 - Periksa properti di SVG hasil komposit untuk setiap frame pose, termasuk batas masuk dan keluar insert. Bandingkan ruang negatif dengan wajah serta tangan lawan saat zoom maksimum. Pada panel dan dua motor yang bertumpuk, ikuti ujung ekor atau titik pikiran sampai pembicara pada 360x640.

## V2.6 — Audio Overhaul
- Remotion melarang garis bawah (`_`) pada `Composition id`; gunakan huruf/angka/tanda hubung (mis. `PhaseE-Audio`).
- Bangun stem BLEEP 1000 Hz secara terpisah dan jumlahkan sesudah reverb serta kompresi bus SFX (dengan ducking halus pada stem lain), lalu verifikasi per-frame 800 sampel via Hann-windowed Goertzel agar nol kebocoran sebelum/sesudah cue.
- Hindari filter resonansi Q tinggi (>5) atau injeksi sinus murni dominan pada decit rem motor agar tidak terdengar seperti pekikan vokal atau siulan; utamakan filtered noise karet-aspal.

## V2.7 — Polesan Pra-Master (PhaseE2)
- Oklusi kaki jauh motor (`f0280`, `f0568`, `f0800`, `f1280`, `f1440`, `f1940`, `f4560`, `f4604`, `f5250`): pisahkan `parts[1]` (far leg) dari hasil tunggal `Figure({ a })` untuk dirender di belakang `<Bike>`, dan render sisa tubuh (`parts[0], parts[2..5]`) di depan `<Bike>` — berlaku untuk `Moto`, `Departure`, `TripBike`, dan penumpang terpisah (`passenger(f)` saat `seat > 0`) tanpa memanggil `Figure()` dua kali atau mengubah geometri `solve()`.
- Perspektif kendaraan latar (`S8 f4604–4740`): tempatkan koordinat `y` ban motor latar di lajur jalan bawah ambang bangunan (`y=1178`, di bawah ambang pintu Set D `y≈1165`), jaga pemisahan kedalaman terhadap kendaraan depan (`y=1341`) dan jalur titik balon pikiran.
- Lintasan tengah ayunan STOP (`S7 f4386`): pose awal dan hold akhir yang aman belum menjamin tengah busur bebas tabrakan; tambahkan tekukan siku sementara (`sin(π·t)` nol di ujung) agar tangan melewati kerudung Dinda dengan jarak bersih tanpa mengubah pose hold (`f≥275`) maupun non-slip kaki.
