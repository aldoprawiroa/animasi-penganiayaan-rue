# Arah seni Rui
## Tetap
**Hybrid D · 70% Cinematic Stickman + 30% Stylized Human.** Pertahankan bentuk besar, anggota tubuh meruncing dan ruang antarbidang. Gunakan volume bahu, kelopak, rahang, ibu jari dan lipatan untuk mendukung emosi. Rasio ini pedoman artistik. Acuan yang disetujui ialah [trio R1.1](out/v2/characters-r1-1/acting.mp4). Uji pada 360×640 tanpa label atau simbol emosi.

[Kontrak](AGENTS.md) mengikat. Pertahankan kepala terang, kontur gelap, malam Gritty Comic Noir dan bentuk stick-figure. Palet dasar dari Stickman dan ComicUI.

|Peran|Warna|Pembeda siluet yang diusulkan|
|---|---|---|
|Rui|#369dff|Bahu ramping, siku dekat badan saat takut|
|Dinda|#ff9fbd|Hijab membingkai pipi dan jatuh di bahu|
|Abil|#c2eb59|Torso condong, pegangan setang jelas|
|Teman Rui|#ff9239|Garis rambut dan bahu berbeda dari Rui|
|Polisi Gemuk|#494351|Leher pendek, bahu lebar, tumpuan berat|
|Polisi preman|#374862|Bahu bersudut, langkah panjang|
|Polisi kenalan|#afbccc|Postur tegak, telapak STOP terbuka|
|Warga|#898f98|Variasi tinggi dan kemiringan kepala|
|Ojol|#14c779|Helm dan jaket terbaca dari samping|

Motor Rui/Abil #1d93af. Tinta UI #090e19, kertas #fff4df, aksen #ff4349. Jangan mengubah warna dasar untuk membedakan sudut.

## Usulan awal · karakter
- Gunakan diameter kepala sebagai satuan. Uji tinggi 4–5 kepala, lebar bahu 1,25 kepala dan 1,7 untuk heavy. Bedakan bahu, torso dan pelvis. Bentuk lengan dan betis meruncing, pisahkan ibu jari, ujung sepatu dan tumit.
- Heavy punya dada dan perut berisi dengan kontur terpisah, jaket preman berkerah, kantong, sabuk dan lipatan tekan. Bayangi alis, tahan tatapan dingin dan kunci properti ke telapak. Hindari torso oval tunggal.
- Uji tinta luar 9 px, sambungan 6 px, detail 3 px pada tinggi tokoh 480 px. Variasikan tebal mengikuti lengkung secara deterministik. Gunakan dua bidang cel shading dan rim selektif.
- Gambar ulang front, side, front/back three-quarter. Pendekkan segmen menuju kamera, tukar urutan lengan dekat/jauh dan buat bahu depan khusus over-the-shoulder. Rotasi rig samping saja merusak kedalaman.
- Arahkan pupil ke lawan sebelum kepala berputar. Panik memakai kelopak terangkat dan keringat, takut menarik dagu, sedih mengangkat alis dalam, menangis menyipit dengan air mata, memohon membuka telapak, mengancam merendahkan alis. Buka rahang saat berteriak. Uji perubahan mikro sebelum reaksi besar.

## Usulan awal · ruang dan shot
|Scene|Set dan staging|Uji keterbacaan|
|---|---|---|
|0|C, extreme close-up miring lalu pull-back|Ancaman terbaca sebelum rewind|
|1|A, wide gerbang komplek dengan lampu hangat dan tiang depan|Pengenalan mendahului penyergapan|
|2|B, jalan bertitik hilang, low tracking dan whip-pan mengikuti motor|Empat motor tetap terlacak setelah cut|
|3|C, gang sempit berujung dinding, bahu heavy gelap membingkai close-up Rui|Mata dan tangan bebas dari foreground|
|4|C, panel medium dan punch-in saat kontak|Panel tidak memotong lintasan|
|5|C, sudut rendah dan insert HP|Sensor stabil saat zoom|
|6|C, buka wide untuk warga|Kedalaman massa tidak menutup aksi|
|7|C, simulasi rack focus dari ingatan ke tangan|STOP jelas tanpa suara|
|8|D, tracking melambat ke rumah tujuan, jendela redup|Jalur ojol terpisah dari Dinda|

Pisahkan objek dekat, aksi, fasad dan langit. Gerakkan lapisan dekat paling cepat. Gunakan cahaya bulan dingin sebagai rim, lampu jalan hangat sebagai key dan sorot motor yang menyapu tanah. Tempatkan bayangan kontak di telapak dan ban, bayangan jatuh menjauhi sumber, pantulan terbatas di genangan. Tambahkan haze jauh, vignette ringan, grain kertas dan halftone selektif di bayangan. Hindari tekstur pada teks dan mata.

## Hipotesis yang diuji lewat preview
- Pada 60 fps coba antisipasi 6–12 frame, akselerasi melengkung 3–6, kontak 1–2, recoil 5–10, recovery 8–18. Tunda rambut dan hijab 2–4. Sesuaikan dalam cue tetap. Pindahkan berat sebelum melangkah, kunci kaki tumpu dengan IK bila perlu dan redam ayunan susulan.
- Jaga arah layar. Motivasikan cut lewat tatapan atau perpindahan, batasi shake ke reaksi. Pisahkan UI dari kamera dan proyeksikan anchor pembicara setelah transform.
- Pertahankan Barlow Condensed 900. Coba dialog 54–64 px dan label ≥42 px. Pecah baris sebelum memampatkan huruf. Uji satu kali baca pada 360×640 tanpa jeda.

## Penerimaan
Lulus bila peran dan tindakan jelas dalam siluet, emosi terbaca tanpa teks, lampu tidak menghapus identitas, arah dan kontak kontinu, teks utuh di safe zone dan dialog terbaca sebelum cut. Bandingkan [benchmark](references/visual-benchmark.md) serta [aturan regresi](VISUAL_QA_RULES.md).
