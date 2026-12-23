# MEOWHOOD
## Product Requirements Document (PRD) — v1.0

**Tagline:** Small paws, big world.  
**Status:** Draft baseline pengembangan  
**Tanggal:** 23 Desember 2026  
**Platform:** Web browser (desktop-first, mobile bertahap)  
**Genre:** 3D open-world cat survival, life simulation, sandbox RPG  
**Model permainan:** Single-player, offline-first, tanpa backend wajib  
**Target rilis awal:** MVP dengan satu kawasan permukiman  
**Bahasa awal:** Indonesia; arsitektur siap lokalisasi Inggris  
**Nama proyek:** Meowhood (nama kerja, belum final)

---

## 1. Ringkasan produk

Meowhood adalah game simulasi 3D berbasis web yang memungkinkan pemain menjalani kehidupan sebagai kucing jalanan di sebuah permukiman fiktif yang terinspirasi dari kawasan urban Asia Tenggara. Permainan dimulai ketika seekor anak kucing terbangun sendirian di sebuah gang. Pemain harus menemukan makanan, air, tempat berlindung, dan cara beradaptasi dengan lingkungan yang tidak selalu ramah.

Pemain tumbuh melalui pengalaman, bukan hanya dengan menyelesaikan misi. Mereka dapat belajar berburu, menjelajah atap rumah, berteman dengan manusia dan hewan, menghadapi kucing rival, membangun wilayah, mencari pasangan, merawat anak, atau akhirnya diadopsi oleh manusia. Pilihan tersebut menghasilkan kisah hidup yang berbeda dalam setiap permainan.

Dunia disajikan dengan visual stylized low-poly, suasana tropis, detail lingkungan sehari-hari, serta simulasi waktu, cuaca, rutinitas NPC, dan kebutuhan hidup yang saling berhubungan. Game berjalan di browser dengan penyimpanan progres lokal. Supabase hanya menjadi opsi pengembangan lanjutan untuk akun, cloud save, atau fitur daring yang membutuhkan layanan server.

### 1.1 Visi produk

Menciptakan simulasi kehidupan kucing jalanan yang ringan, imersif, emosional, dan memiliki kebebasan bermain; dunia terasa hidup dari perspektif seekor kucing tanpa membutuhkan perangkat gaming kelas berat.

### 1.2 Pilar pengalaman

| Pilar | Implementasi |
|---|---|
| Survival yang bermakna | Pemain memilih antara mencari makan, beristirahat, menjelajah, atau mengambil risiko. |
| Dunia yang hidup | Waktu, cuaca, rutinitas manusia dan hewan, ketersediaan sumber daya, serta peristiwa lokal saling memengaruhi. |
| Kebebasan dan konsekuensi | Tidak ada satu jalur hidup yang wajib; pilihan mengubah hubungan, reputasi, wilayah, dan kesempatan hidup. |
| Pertumbuhan yang personal | Usia, pengetahuan, kemampuan, penampilan, pengalaman, dan keturunan membentuk identitas karakter. |
| Perspektif seekor kucing | Mobilitas vertikal, indera penciuman, interaksi mengeong, ukuran tubuh, dan kamera rendah menjadi inti pengalaman. |
| Ringan dan mudah diakses | Satu halaman web, kontrol sederhana, penyimpanan lokal, pengaturan kualitas grafis, tanpa kewajiban mendaftar. |

### 1.3 Sasaran dan non-sasaran

**Sasaran:** pemain dapat langsung bermain; satu hari dalam dunia terasa memiliki tujuan; pemain melihat konsekuensi tindakannya; perkembangan karakter dan save tidak hilang ketika sesi normal berakhir; fitur modular agar dunia dapat diperluas.

**Bukan sasaran MVP:** multiplayer, dunia sangat luas, fotorealisme, ragdoll rumit, sistem ekonomi uang, crafting kompleks, AI generatif wajib, dunia prosedural tak terbatas, dan backend khusus.

---

## 2. Pemain dan target platform

### 2.1 Target pemain

- Penikmat game simulasi kehidupan, hewan, eksplorasi, dan cozy survival.
- Pemain kasual yang ingin bermain dalam sesi 10–30 menit.
- Pemain yang menyukai cerita emergen dan progres jangka panjang.
- Pengguna desktop/laptop kelas menengah, dengan dukungan mobile setelah kontrol dan performa stabil.

### 2.2 Ketentuan platform

| Aspek | Keputusan |
|---|---|
| Akses | Browser modern dengan WebGL yang memadai; pemeriksaan kompatibilitas sebelum masuk game. |
| Prioritas | Desktop/laptop dengan keyboard dan mouse. |
| Mobile | Landscape, joystick virtual dan tombol aksi; tahap lanjutan, bukan janji MVP desktop. |
| Orientasi | Landscape untuk gameplay; menu dapat beradaptasi terhadap ukuran layar. |
| Internet | Diperlukan untuk memuat game pertama kali. Mode offline setelah aset tersedia merupakan target lanjutan melalui cache/service worker. |
| Akun | Tidak diperlukan untuk MVP. |
| Penyimpanan | IndexedDB, auto-save dan manual save, ekspor/impor file save. |
| Rating konten | Target konten ramah pemain umum; konflik hewan non-grafis dan tidak menampilkan kekerasan berlebihan. |

---

## 3. Lingkup produk dan prioritas

Prioritas: **P0** wajib untuk MVP, **P1** setelah vertical slice stabil, **P2** untuk perluasan pengalaman, **P3** opsional.

| Modul | Prioritas | Rilis target |
|---|---|---|
| Menu, new game, continue, pengaturan | P0 | MVP |
| Satu lingkungan kompak dan jalur vertikal | P0 | MVP |
| Player controller, kamera third-person | P0 | MVP |
| First-person dan top-down | P1 | Phase 2 |
| Kebutuhan hidup, makanan, air, tempat tidur | P0 | MVP |
| Waktu, rutinitas sederhana, sumber daya | P0 | MVP |
| Interaksi NPC dasar & kucing rival sederhana | P0 | MVP |
| Quest tutorial, inventory sederhana | P0 | MVP |
| Save lokal dan pengujian recovery | P0 | MVP |
| Hunting, combat, stealth, cat sense | P1 | Phase 2 |
| Growth visual dan skill progression | P1 | Phase 2 |
| Hujan, cuaca, event dinamis | P1 | Phase 2 |
| Relationship mendalam, pairing, keluarga | P2 | Phase 3 |
| Territory, multiple life paths, inheritance | P2 | Phase 3 |
| Aging, legacy dan generasi | P2 | Phase 3 |
| Perluasan area, siklus kehidupan lebih kaya | P3 | Phase 4 |
| Photo mode, mobile lengkap, cloud save | P3 | Phase 4 |

**MVP disebut berhasil setelah core loop dapat dimainkan end-to-end, bukan hanya scene 3D yang dapat dijelajahi.**

---

## 4. Identitas dunia dan narasi

### 4.1 Latar

Dunia fiktif bernama Kampung Rimbun, sebuah lingkungan permukiman padat dengan gang, rumah beragam bentuk, warung, sepeda motor, kabel listrik, selokan, teras, pasar, tanaman tropis, dan atap yang dapat dijelajahi. Lingkungan dibuat dengan merujuk budaya material dan atmosfer Asia Tenggara, tanpa menggambarkan penduduk sebagai stereotip atau menyamakan kondisi ekonomi dengan moral karakter.

### 4.2 Pembuka cerita

Pemain terbangun di sebuah kardus di gang sempit pada pagi hari. Suara kendaraan, percakapan warga, dan burung terdengar dari sekitar. Pemain masih anak kucing, sedikit lapar, dan tidak tahu di mana induknya. Sebuah petunjuk sederhana mengarahkan pemain untuk mencari makanan, mencari air, dan menemukan tempat tidur aman sebelum malam. Misteri keberadaan induk dapat menjadi quest opsional, bukan kewajiban cerita yang membatasi sandbox.

### 4.3 Arah visual

- Stylized low-poly dengan palet hangat, permukaan sederhana, dan proporsi kucing yang mudah dikenali.
- Komposisi kamera rendah, gang sempit terasa besar dari perspektif kucing.
- Siang hangat, malam dengan lampu rumah dan warung, hujan tropis dengan efek ringan.
- Tidak menyalin karakter, level, audio, atau identitas visual game lain.
- Aset orisinal atau aset berlisensi jelas; simpan asal, lisensi, dan kredit seluruh aset.
- Model menggunakan GLB/glTF, tekstur kecil, material berbagi, geometri modular, dan animasi yang dapat digunakan ulang.

### 4.4 Lokasi dan map

| Area | Fungsi | Sumber daya | Tantangan |
|---|---|---|---|
| Gang Kardus (MVP) | Titik awal / tutorial | Kardus, sisa makanan, air | Kucing asing |
| Warung Bu Sari (MVP) | Interaksi manusia | Makanan, mangkuk air | Aturan pemilik warung |
| Halaman Rumah (MVP) | Tempat berlindung | Air, teras, tanaman | Pagar, anjing penjaga |
| Selokan & atap (MVP terbatas) | Jalur alternatif | Tikus, jalan pintas | Permukaan licin / jatuh |
| Pasar Ikan | Area fase 2 | Ikan, tikus, sampah | Keramaian, rival |
| Jalan Utama | Area fase 2 | Akses antarzona | Kendaraan sebagai hazard abstrak |
| Lahan Kosong | Area fase 3 | Tempat sembunyi, sarang | Rival, perubahan lingkungan |
| Kompleks Rumah | Area fase 3 | Potensi adopsi | Akses berdasarkan kepercayaan |

**Usulan ukuran MVP:** sekitar 80 × 80 meter virtual dengan ruang vertikal yang bisa dijangkau, 3–4 zona terhubung, 2 jalur alternatif, 3 tempat tidur, 3 sumber makanan, 2 sumber air. Ukuran adalah parameter desain awal dan harus disesuaikan dari playtest; kualitas kepadatan interaksi lebih penting daripada luas map.

### 4.5 Topologi MVP

    [Atap rumah] ── jalur vertikal ── [Teras / halaman]
          │                               │
    [Gang Kardus] ── jalan utama gang ── [Warung]
          │                               │
          └──── saluran air / jalan pintas ┘

Batas dunia ditandai secara alami oleh pagar, dinding, jalan berbahaya, atau area belum tersedia, bukan penghalang yang tidak terlihat tanpa penjelasan.

---

## 5. Core gameplay loop dan alur pemain

### 5.1 Core loop

1. **Observe:** baca kondisi kucing, waktu, suara, lingkungan dan tujuan aktif.
2. **Explore:** bergerak di gang atau jalur vertikal untuk menemukan sumber daya dan NPC.
3. **Act:** makan, minum, tidur, berburu, berinteraksi, bermain, menghindar, atau menyelesaikan quest.
4. **Adapt:** konsekuensi memengaruhi kebutuhan, hubungan, risiko, dan progres kemampuan.
5. **Grow:** pemain membuka kemampuan, akses area, hubungan, atau peluang hidup baru.
6. **Repeat:** dunia terus berubah berdasarkan waktu, rutinitas, cuaca dan tindakan pemain.

### 5.2 Alur new game

Main menu → New Game → pilih nama dan penampilan sederhana → peringatan kontrol → intro singkat yang dapat dilewati → spawn di kardus → tutorial gerak/kamera → quest makan → quest minum → cari tempat tidur → hari berikutnya → free exploration.

Setelah tutorial selesai, pemain bebas memilih kegiatan. Quest aktif dikumpulkan di jurnal dan tidak diselesaikan otomatis tanpa aksi yang benar-benar memenuhi kondisi.

### 5.3 Alur continue

Main menu → Continue / Load slot → validasi save dan versi schema → muat world scene → pulihkan waktu, posisi aman, kebutuhan, inventory, quest, dan state NPC → lanjut bermain. Jika posisi tersimpan tidak valid, spawn di safe checkpoint terakhir. Jika save gagal dimuat, tampilkan recovery dari backup atau import manual; jangan otomatis menimpa save rusak.

### 5.4 Alur satu hari

Pagi mencari makan di warung; siang beristirahat atau mencari air; sore menjelajah dan berinteraksi; malam berburu, pulang ke sarang, atau melakukan quest. Pemain boleh menyimpang dari rutinitas ini.

---

## 6. Player controller dan kontrol (FR-01)

Player controller harus mendukung gerak yang responsif, mengikuti fisika sederhana dan kamera yang nyaman.

| Input desktop | Aksi |
|---|---|
| W/A/S/D atau tombol panah | Bergerak relatif terhadap kamera |
| Mouse drag / mouse-look saat pointer lock aktif | Memutar kamera |
| Shift | Sprint selama energi tersedia |
| Space | Lompat |
| Ctrl | Merunduk / stealth (fase 2) |
| E | Interaksi kontekstual |
| F | Mengeong / memanggil |
| Klik kiri atau tombol aksi yang dikonfigurasi | Serangan (fase 2) |
| Klik kanan atau tombol aksi yang dikonfigurasi | Menghindar / aksi sekunder (fase 2) |
| Q | Cat Sense (fase 2) |
| C | Ganti kamera |
| I | Inventory |
| J | Jurnal dan quest |
| M | Peta mini / peta dunia (P1) |
| Esc | Pause, lepaskan pointer lock bila aktif |

- Berjalan, berlari, lompat, mendarat, dan idle merupakan state gerak minimum.
- Climbing menggunakan titik/permukaan yang ditandai climbable; bukan semua permukaan dapat dipanjat. Untuk MVP, jalur atap dapat memakai ramp, tangga objek, atau step yang dapat dilalui dengan lompat.
- Collider karakter sederhana; animasi harus mengikuti state gerak tanpa mengendalikan fisika secara bertentangan.
- Tidak bisa menembus dinding, keluar batas dunia, atau lompat tanpa batas di udara.
- Interaksi hanya tersedia dalam radius dan kondisi yang sah; prompt menampilkan aksi prioritas yang paling dekat, dengan opsi memilih jika beberapa target berdekatan.
- Respawn jika jatuh keluar map, tanpa menghapus progres.
- UI pause melepaskan input game, menghentikan simulasi single-player, dan mencegah aksi ganda.
- Mobile (fase 4): joystick kiri, swipe kamera kanan, tombol interaksi, lompat, sprint, mengeong, combat, dan cat sense. Semua kontrol penting tetap dapat disentuh tanpa keyboard.

**Acceptance criteria:** pemain dapat bergerak, melompat, naik satu jalur vertikal, berinteraksi, dan kembali dari posisi invalid; tidak ada input gerak saat pause atau menu terbuka.

---

## 7. Kamera dan perspektif (FR-02)

| Mode | Fungsi | Prioritas |
|---|---|---|
| Third-person | Kamera follow/orbit, default eksplorasi dan pertarungan. | P0 |
| First-person | Pandangan rendah dari tinggi mata kucing; body mesh tidak menutupi lensa. | P1 |
| Top-down | Kamera perspektif tinggi atau ortografis untuk orientasi area. | P1 |
| Free camera / photo | Kamera bebas dalam radius tertentu; simulasi dijeda dalam photo mode agar tidak dieksploitasi. | P3 |

Kamera third-person memakai smoothing, orbit, dan collision raycast untuk mendekat ketika ada tembok di belakang. Saat berganti mode, posisi/rotasi karakter, target interaksi, dan state permainan tetap konsisten. Sediakan sensitivitas, invert-Y, FOV atau jarak kamera, serta opsi menonaktifkan camera shake. Perubahan kamera tidak boleh memberi kekebalan atau memindahkan pemain.

**Acceptance criteria:** kamera default tidak menembus dinding secara konsisten, tidak membuat kontrol terbalik secara tidak terduga, dan tidak menghasilkan loncatan posisi pemain saat mode diubah.

---

## 8. Survival needs (FR-03)

Semua kebutuhan berada pada skala 0–100; nilai makin tinggi makin baik. Parameter berikut adalah **angka prototipe**, bukan balancing final.

| Stat | Awal | Perubahan dasar / menit aktif | Efek ketika rendah |
|---|---:|---|---|
| Health | 100 | Tidak turun pasif; dipengaruhi hazard, sakit, kebutuhan kritis | Kalah/pemulihan jika 0 |
| Satiety (kenyang) | 55 | -0,8 | Regen energi melambat; kritis dapat mengurangi health |
| Hydration | 65 | -1,0 | Sprint lebih pendek; kritis dapat mengurangi health |
| Energy | 80 | -0,25 idle; lebih cepat saat sprint, lompat, berburu | Sprint dan aksi berat dibatasi |
| Hygiene | 65 | -0,35 | Risiko kondisi tidak nyaman meningkat |
| Happiness | 60 | Dinamis sesuai aktivitas dan hubungan | Bonus latihan/progres berkurang ketika rendah |

Satu hari game sekitar 24 menit waktu bermain aktif (24 jam game, 1 menit nyata = 1 jam game). Laju kebutuhan menggunakan menit simulasi aktif yang dinormalisasi dari waktu permainan, tidak berdasarkan jumlah frame. Jangan mengurangi kebutuhan ketika game di-pause, tab tersembunyi, atau pemain tidak sedang menjalankan game. Jika game dimainkan tanpa koneksi internet setelah aset tersedia, simulasi tetap berjalan normal. Saat tidur/skip waktu, perubahan kebutuhan dihitung proporsional terhadap waktu dunia yang benar-benar dilewati, dengan aturan khusus pemulihan energi; tidak menggunakan pengurangan ganda.

### 8.1 Status kondisi

- 70–100: baik.
- 30–69: normal.
- 15–29: perlu perhatian, warning HUD.
- 1–14: kritis, efek kemampuan atau kesehatan.
- 0: kebutuhan habis; kesehatan dapat menurun bertahap jika satiety/hydration kosong, bukan langsung mati.

### 8.2 Pemulihan kebutuhan

| Item / tindakan | Efek awal | Catatan |
|---|---|---|
| Sisa nasi / makanan warung | Satiety +12 | Sumber umum |
| Ikan segar | Satiety +25 | Bisa didapat dari warung/pasar |
| Tikus hasil berburu | Satiety +18 | Hunting P1 |
| Air bersih dalam mangkuk | Hydration +30 | Sumber yang lebih aman |
| Genangan air | Hydration +15 | Risiko kondisi negatif fiktif pada fase 2 |
| Tidur di kardus | Energy +30–70 | Bergantung durasi; waktu dunia berjalan |
| Tidur di sarang aman | Energy naik, health pulih perlahan jika kebutuhan cukup | Tidak memberi health ketika kondisi kritis |
| Grooming | Hygiene +25, happiness +5 | Dapat diinterupsi |
| Bermain | Happiness +10, energy turun sedikit | Objek / NPC tertentu |

Clamp seluruh perubahan ke 0–100; pemulihan tidak dapat melebihi batas. Kedaluwarsa makanan, cooldown sumber daya, dan reward harus dikelola terpusat.

### 8.3 Kegagalan dan recovery

Default Casual: saat health mencapai 0, karakter kelelahan dan sadar di safe spot terakhir, sebagian energi/health dipulihkan, serta beberapa waktu dunia berlalu. Pemain diberi penjelasan dan kesempatan memperbaiki keputusan. Tidak ada permadeath di MVP. Mode survival lebih sulit, aging alami, dan legacy dapat ditambahkan pada fase lanjutan; tingkat kesulitan serta konsekuensinya harus ditampilkan jelas sebelum bermain.

**Acceptance criteria:** minimal satu hari dapat dilalui dengan kebutuhan terjaga menggunakan map awal; stat tidak berubah selama pause; sumber makanan tidak dapat dipakai tanpa batas; health 0 menghasilkan recovery yang konsisten.

---

## 9. Item, sumber daya, inventory, dan sarang (FR-04)

### 9.1 Sumber daya

Setiap resource node memiliki ID stabil, tipe, kapasitas, posisi, jadwal regenerasi, quality, dan syarat akses. Contoh: mangkuk air penuh saat pagi, sisa makanan warung muncul setelah jam makan, kardus tersedia saat tempat tidak ditempati, dan ikan di pasar memiliki pemilik.

### 9.2 Inventory

Kucing mempunyai inventory abstrak yang kecil, misalnya 4 slot awal untuk makanan kecil, benda misi, dan benda yang dapat dibawa mulut. Kapasitas adalah penyederhanaan gameplay; visual membawa item di mulut hanya satu objek saat dibutuhkan. Pemain dapat:

- Ambil, konsumsi, jatuhkan, atau simpan item pada sarang.
- Melihat jenis, jumlah, kualitas, dan efek item.
- Menolak pickup apabila kapasitas penuh.
- Menggunakan item misi hanya sesuai konteks.
- Memindahkan item ke simpanan sarang (P1/P2).

Item tidak boleh terduplikasi ketika pemain menekan interaksi berulang, saat animasi selesai dua kali, atau saat reload save.

### 9.3 Sarang

Tempat istirahat dapat berupa kardus, teras, ruang teduh, atau rumah yang diakses melalui relasi. Pemain dapat menetapkan satu safe checkpoint di MVP; fase lanjutan memungkinkan beberapa sarang, stok makanan, keamanan, kebersihan, ruang anak, dan dekorasi sederhana.

**Acceptance criteria:** makanan dapat ditemukan, diambil atau dimakan, berkurang dari world/inventory setelah konsumsi, dan status kapasitas/efek tersimpan.

---

## 10. Progression, usia, dan skill (FR-05)

### 10.1 Perkembangan karakter

Progres terjadi melalui pengalaman hidup dan keberhasilan aktivitas. XP umum membantu memberi umpan balik, tetapi kemampuan spesifik berkembang sesuai aktivitasnya.

| Tahap | Syarat usulan | Dampak |
|---|---|---|
| Kitten | Hari 1–5 | Ukuran kecil, akses celah sempit, tenaga terbatas |
| Junior | Hari 6–12 | Stamina meningkat, bisa berburu dan melompat lebih baik |
| Adult | Hari 13+ | Kekuatan penuh, pasangan dan keluarga tersedia |
| Senior (P2) | Ambang usia terpisah yang ditentukan setelah balancing | Stamina menurun; pengalaman dan legacy tetap penting |

Usia dihitung dari hari yang dilewati dalam game; angka hari adalah kompresi waktu fiktif demi gameplay, bukan representasi biologis kucing sungguhan. Pertumbuhan karakter harus memperbarui skala mesh, collider, tinggi kamera, animasi, dan akses jalur secara aman; pemain tidak boleh terjebak dalam celah ketika bertambah besar. MVP dapat menampilkan XP/progres dasar tanpa perubahan skala karakter; growth visual dan tabel usia penuh diterapkan mulai Phase 2.

### 10.2 Atribut dan contoh kenaikan

| Skill | Aktivitas yang memberi XP | Manfaat |
|---|---|---|
| Strength | Pertarungan berhasil / tantangan fisik | Damage dan toleransi challenge |
| Agility | Lompat, memanjat, menghindar | Kontrol gerak dan akses jalur |
| Stamina | Menjelajah, sprint, aktivitas fisik | Kapasitas energi aktivitas |
| Hunting | Mengendap dan menangkap mangsa | Peluang keberhasilan berburu |
| Stealth | Melewati hazard tanpa terdeteksi | Radius deteksi lebih kecil |
| Charisma | Interaksi positif | Peluang kepercayaan, relasi |
| Intelligence | Quest, eksplorasi dan penemuan | Petunjuk tambahan / opsi interaksi |

Setiap skill memiliki rank 1–10; XP per aktivitas awal 5–15, target rank berikutnya dapat memakai rumus sementara 50 + 25 × (rank sekarang − 1). Naik rank hanya setelah melewati ambang XP, sisa XP dibawa ke rank berikutnya. Untuk menghindari farming berulang, berikan diminishing returns untuk aktivitas sama dalam jendela waktu tertentu dan XP utama hanya pada aktivitas sukses. Nilai akhir harus dituning via config.

**Acceptance criteria:** skill bertambah melalui aksi relevan, tidak bertambah dari aksi gagal yang diulang, cap rank berlaku, perkembangan visual dan statistik bertahan setelah load.

---

## 11. Hunting, stealth, cat sense dan combat (FR-06, fase 2)

### 11.1 Hunting

Pemain menemukan tikus atau mangsa non-NPC utama melalui suara, pengamatan, atau Cat Sense. Loop: deteksi → dekati dengan stealth → perhatikan jarak dan arah → pounce → cek peluang dari skill, jarak dan kewaspadaan → berhasil memperoleh resource atau mangsa kabur dan memiliki cooldown spawn.

Berburu bukan satu-satunya sumber makanan. Pemain juga dapat mengandalkan manusia atau mencari sisa makanan.

### 11.2 Stealth dan Cat Sense

- Merunduk mengurangi kecepatan dan radius deteksi pemain.
- NPC/hewan memakai field of view, jarak, garis pandang, dan suara aksi pemain.
- Cat Sense menyorot sumber bau dan jejak secara lokal, memiliki cooldown (misalnya 12 detik), durasi pendek (misalnya 4 detik), dan tidak menampilkan seluruh isi map.
- Visual scent trail menggunakan partikel/ikon sederhana; opsi aksesibilitas dengan pola/ikon, tidak hanya warna.

### 11.3 Combat

Konflik antarhewan dibuat non-grafis, sederhana, dan dapat dihindari.

| Aksi | Efek awal | Balance awal |
|---|---|---|
| Cakar | Damage ringan, jarak dekat | 8 damage, cooldown 0,6 s |
| Pounce | Serangan/gerak pendek | 12 damage, energi 8, cooldown 2 s |
| Dodge | Menghindari serangan dalam window singkat | Energi 7, cooldown 1,5 s |
| Mendesis | Intimidasi / peringatan | Uji reputasi dan strength |
| Kabur | Mengakhiri pertempuran jika jarak aman | Tidak memberi damage |

Serangan menggunakan hitbox/overlap pada marker animasi, bukan setiap frame. AI lawan memiliki wind-up agar pemain bisa merespons. Kucing lawan dengan health rendah dapat mundur; pemain dapat menyelesaikan konflik tanpa mengalahkan lawan. Friendly NPC tidak menjadi target serangan normal.

**Acceptance criteria:** cooldown dan biaya energi berlaku, tidak ada damage ganda per animasi, lawan dapat retreat, pemain dapat kabur, dan reward hanya diberikan satu kali.

---

## 12. Simulasi NPC dan hubungan (FR-07)

### 12.1 NPC awal

| NPC | Karakteristik | Rutinitas / fungsi |
|---|---|---|
| Bu Sari | Pemilik warung, ramah tetapi menjaga dagangan | Buka pagi–sore; memberi makanan bila percaya |
| Si Hitam | Kucing jantan teritorial | Patroli gang; intimidasi pendatang; dapat berteman |
| Milo | Kucing pengembara | Menjelajah, beristirahat, mendekati kucing ramah |
| Browny | Anjing penjaga | Menjaga halaman, menyalak/mengejar di zona tertentu |
| Warga sekitar (variasi) | Netral, ramah, atau waspada | Berjalan, duduk, membawa benda, membersihkan area |

Nama, desain, dan jumlah NPC adalah working content; dapat diubah tanpa mengubah sistem inti.

### 12.2 Arsitektur perilaku

FSM untuk MVP; utility scoring atau Behavior Tree dapat dipakai bila kebutuhan meningkat. State umum: Idle, Walk, SeekFood, Drink, Sleep, Socialize, Investigate, Patrol, Chase, Flee, Defend. Setiap NPC memilih tujuan berdasarkan kebutuhan, jadwal, relasi, dan bahaya.

Prioritas keputusan: bahaya mendesak > kebutuhan kritis > target tujuan aktif > rutinitas > aktivitas idle. Pathfinding mengikuti graph/navmesh yang sesuai dengan kemampuan masing-masing NPC. Manusia tidak memakai jalur sempit khusus kucing.

- NPC aktif dekat pemain: keputusan pada interval terbatas; animasi dan posisi diperbarui secara normal.
- NPC jauh: simulasi state/rutinitas secara ringkas tanpa menjalankan seluruh fisika.
- Jika path buntu: retry terbatas, pilih target lain, atau kembali ke safe node.
- NPC menyimpan peristiwa penting (pemberian makanan, intimidasi, mencuri, konflik, membantu), tanpa memerlukan LLM.

### 12.3 Relationship

Relasi mengandung trust (-100 sampai +100), familiarity (0–100), dan affinity (-100 sampai +100, relevan untuk kucing). Status diturunkan dari ambang yang bisa dikonfigurasi: hostile, wary, neutral, friendly, trusted. Relasi terhadap setiap NPC berbeda.

| Peristiwa | Pengaruh awal |
|---|---|
| Mengeong dan mendekat tanpa agresi | Familiarity +2 (cooldown) |
| Berbagi makanan | Trust +8; affinity +5 untuk kucing |
| Membantu quest NPC | Trust +12 |
| Mencuri makanan milik NPC yang terlihat | Trust -15 |
| Mengintimidasi / menyerang NPC | Trust -20 |
| Bermain dengan NPC yang bersedia | Affinity +5 untuk kucing |

Reaksi berbeda berdasarkan kepribadian NPC dan konteks. Trust tidak boleh naik berulang dari spam interaksi; interaksi mempunyai cooldown/limit harian. Reputasi wilayah bersifat terpisah dan tidak menggantikan hubungan individual.

### 12.4 Adopsi (P2)

Jika trust pada manusia mencapai ambang awal +75, sudah ada beberapa interaksi positif pada hari berbeda, dan lokasi rumah memenuhi syarat, pemain dapat memperoleh undangan untuk masuk. Pemain boleh menerima, menunda, atau menolak. Menjadi house cat memberi tempat istirahat, sumber daya yang lebih teratur, dan pilihan eksplorasi; bukan game over dan bukan jaminan semua risiko hilang.

**Acceptance criteria:** NPC mengikuti satu rutinitas, merespons aksi pemain, relationship berubah dengan cooldown, dan status hubungan dipulihkan ketika load.

---

## 13. Wilayah dan reputasi (FR-08, fase 3)

Setiap territory mempunyai polygon/zone ID, pemilik, influence, tingkat persaingan, sumber daya, dan sarang. Pemain tidak wajib menguasai area agar bisa hidup.

- Marking: pemain dapat meninggalkan tanda aroma di marker yang sah dengan cooldown.
- Influence meningkat melalui kehadiran, relasi lokal, keberhasilan mempertahankan wilayah, dan penandaan; berkurang perlahan jika ditinggalkan.
- Rival dapat memberi ancaman atau negosiasi/konfrontasi sederhana.
- Pemain dapat mengakses resource tertentu berdasarkan trust atau territory; sumber dasar untuk survival tetap tersedia.
- Jika influence melampaui ambang usulan 70/100 dan tidak ada pemilik rival aktif yang masih dipertahankan, area dianggap dikuasai.
- Penguasaan wilayah tidak boleh mengunci seluruh map atau memblokir sumber survival pemain lain secara permanen.
- HUD/peta menunjukkan status contested, neutral, allied, owned.

Reputasi memberi efek reaksi NPC (wary, respectful, friendly) dan membuka quest; tidak selalu naik karena konflik. Kucing yang membantu NPC juga dapat memiliki reputasi baik.

**Acceptance criteria:** marking memengaruhi influence, contested state dapat berubah, kehilangan wilayah tidak menghilangkan save atau akses dasar, dan status tetap konsisten setelah load.

---

## 14. Pasangan, keluarga, keturunan, legacy (FR-09, fase 3)

### 14.1 Pasangan

Sistem hanya berlaku bagi karakter dewasa. Pemain membangun trust dan affinity melalui interaksi sosial, bermain, berbagi makanan, dan bantuan. NPC punya pilihan; tidak semua interaksi romantis pasti diterima.

Usulan eligibility: dua kucing dewasa, affinity ≥ 75, trust ≥ 50, minimal tiga hari interaksi bertahap, keduanya tidak dalam kondisi kritis, pasangan kompatibel, dan keduanya memiliki status relationship yang memungkinkan. Pemain memilih ajakan membangun hubungan; NPC merespons berdasarkan state dan kepribadian. Perkawinan/reproduksi digambarkan abstrak dan non-eksplisit.

### 14.2 Keluarga

Setelah hubungan terbentuk, pemain dan pasangan dapat memilih membangun sarang yang memiliki keamanan, suplai makanan, dan tempat tidur. Jika kedua karakter yang kompatibel memilih memiliki keluarga dan syarat terpenuhi, sistem menjalankan timer perkembangan keluarga sesuai waktu fiktif. Untuk fase awal, 1–3 anak per kelahiran, dengan batas jumlah NPC keluarga demi performa. Tidak perlu simulasi medis, reproduksi realistis, atau adegan eksplisit.

Anak memiliki kebutuhan dasar, usia, kepribadian, dan bonding. Orang tua dapat membawa makanan, menjaga sarang, bermain, dan mengajari aktivitas sederhana. Pasangan dapat membantu menjaga anak ketika pemain menjelajah. Jika keluarga berpindah, pemindahan sarang menunggu path/tujuan aman atau di-resolve melalui event yang jelas.

### 14.3 Inheritance

Anak mewarisi variasi coat pattern, warna bulu, bentuk tubuh, dan sebagian potensi atribut dari kedua induk. Gunakan seeded RNG, kombinasi pilihan aset warna/material, dan batas mutasi visual ringan. Ini merupakan model genetika fiktif sederhana untuk gameplay, bukan simulasi genetika biologis. Skill aktual tetap perlu dipelajari; anak tidak otomatis mewarisi semua rank orang tua.

Data keluarga dibentuk oleh catId, parentIds, partnerId, generationIndex, birthDay, coatGenes, traits, dan event history. Genealogy screen menampilkan silsilah, hubungan, nama, avatar, dan catatan peristiwa penting.

### 14.4 Legacy

Pada fase senior, pemain dapat memilih melanjutkan sebagai kucing dewasa dari keturunannya. Mekanisme ini juga dapat tersedia sebagai pergantian generasi sukarela. Karakter lama menjadi NPC jika masih ada; data hubungan, dunia, keluarga, dan catatan wilayah mengikuti world save. Inventory dan skill milik karakter baru tidak ditimpa oleh karakter lama. Jika tidak memiliki keturunan, pemain dapat melanjutkan hidup karakter lama atau memulai save baru; tidak dipaksa memilih anak.

**Acceptance criteria:** hanya kucing dewasa yang dapat membangun keluarga; syarat relasi dan sarang diverifikasi; anak memiliki ID unik dan silsilah sah; pergantian generasi mempertahankan riwayat dunia tanpa menduplikasi karakter atau item.

---

## 15. Waktu, cuaca, event, dan quest (FR-10, FR-11)

### 15.1 Waktu

Jam dunia 00:00–23:59; transisi hari meningkatkan dayIndex. Siklus awal:

| Waktu | Kondisi |
|---|---|
| 05:00–10:00 | Pagi, warung mulai buka, aktivitas warga meningkat |
| 10:00–15:00 | Siang, panas, tempat teduh lebih menarik |
| 15:00–18:00 | Sore, peluang interaksi dan makanan |
| 18:00–05:00 | Malam, lebih banyak mangsa dan bahaya tertentu |

Waktu dunia memengaruhi lighting, jadwal NPC, refill resource, quest, usia, dan event. Tidur dapat memilih durasi terbatas atau hingga waktu tertentu; skip waktu memproses kebutuhan, rutinitas, dan jadwal secara deterministik tanpa simulasi setiap frame.

### 15.2 Cuaca

- MVP: cerah dan transisi siang/malam.
- Phase 2: cloudy, light rain, heavy rain. Hujan menambah genangan, mengubah aktivitas NPC, dan membuat sarang teduh lebih berguna.
- Cuaca memengaruhi kebutuhan dan peluang, tetapi tidak mengunci keseluruhan sumber makanan atau air.
- Efek hujan, partikel, dan bayangan dapat disederhanakan atau dinonaktifkan pada kualitas Low.
- Gunakan seeded random atau jadwal event; simpan weatherState dan transisi bila diperlukan.

### 15.3 Quest

Quest engine data-driven dengan objective type: reach_location, interact, consume, collect, deliver, survive_until, hunt, gain_trust, discover, defend, establish_den. Status: locked, available, active, completed, failed (hanya quest yang memang mempunyai syarat gagal), abandoned.

Setiap quest memiliki ID, title, description, prerequisites, objectives, rewards, NPC giver, lokasi/hint, optional time condition, dan repeatability.

| ID | Quest MVP | Objective | Reward |
|---|---|---|---|
| Q001 | Bangun di Gang Kardus | Bergerak dan inspeksi area | Tutorial selesai, XP |
| Q002 | Perut Keroncongan | Temukan dan makan sumber makanan | XP, unlock info makanan |
| Q003 | Seteguk Air | Minum dari sumber sah | XP |
| Q004 | Tempat Pulang | Temukan kardus/safe spot, tidur | Checkpoint, XP |
| Q005 | Kenalan dengan Tetangga | Interaksi positif dengan NPC | Trust, XP |
| Q006 | Hari Pertama | Lewati hari pertama dan tetap pulih/aktif | Free exploration, catatan jurnal |

Reward hanya diklaim satu kali ketika quest selesai kecuali quest explicitly repeatable. Objective harus bisa direkonstruksi dari domain events. Tutorial dapat dilewati tetapi pemain dapat membaca kontrol dan tips lagi. Side quest tidak menghalangi main gameplay.

### 15.4 Random event (Phase 2+)

Contoh: makanan jatuh di warung, mangkuk air diisi warga, hujan tiba-tiba, kucing baru muncul, anak kucing tersesat, atau pintu rumah terbuka. Event mempunyai syarat cuaca/waktu/area, weight, durasi, cooldown, batas kemunculan, NPC terlibat, dan outcome. Event director memilih event sesuai keadaan; jangan memicu peristiwa yang bertabrakan atau mustahil diselesaikan. Pada MVP, implementasi event terjadwal sederhana mencukupi.

**Acceptance criteria:** waktu memicu aktivitas dan refill; quest dapat dimulai, diproses, dan diselesaikan; reward tidak duplikat; event dan quest selesai tersimpan.

---

## 16. Jalur kehidupan dan tujuan jangka panjang (FR-12)

| Jalur | Kondisi yang mengarah ke jalur | Reward naratif / gameplay |
|---|---|---|
| Street King | Wilayah, reputasi, relasi rival | Pengaruh dan akses teritorial |
| House Cat | Kepercayaan manusia dan adopsi | Rumah aman, rutinitas domestik |
| Family Cat | Pasangan, sarang aman, keluarga | Genealogy dan legacy |
| Wanderer | Banyak zona ditemukan dan eksplorasi | Rute baru, jurnal penemuan |

Jalur tidak dipilih secara permanen lewat kelas saat new game; pemain boleh berganti gaya hidup atau menggabungkannya. Achievement dapat menandai milestone (hari bertahan, semua lokasi ditemukan, relasi dipercaya, keluarga pertama) tanpa mewajibkan pemain memburu semua badge.

Sediakan jurnal kehidupan dengan entri berdasarkan event penting, tanggal game, lokasi, karakter terlibat, dan ringkasan. Jurnal membantu pemain merasa memiliki kisah pribadi.

---

## 17. UI/UX dan layar (FR-13)

### 17.1 Main menu

Tampilkan logo/nama, latar 3D ringan atau preview statis, New Game, Continue (jika save valid), Load Game, Settings, Controls, dan Credits. Menu tidak perlu memuat dunia penuh sebelum pemain masuk.

### 17.2 New game

Nama kucing, pilihan coat awal (oranye tabby, hitam, putih, calico sebagai pilihan awal), pilihan jenis kelamin sesuai desain sistem keluarga, tingkat kesulitan jika tersedia. Preview karakter. Jangan membuat editor karakter kompleks di MVP.

### 17.3 HUD

    ┌──────────────────────────────────────────────────────┐
    │ Hari 3 · 07:20 · Cerah                  [Mini map*] │
    │ Health  ██████████                                  │
    │ Kenyang ██████     Air ███████                      │
    │ Energi  ████████                                    │
    │                                                      │
    │                    [WORLD 3D]                        │
    │               Kamera mengikuti kucing                │
    │                                                      │
    │ Quest: Temukan sumber air             [Cat Sense*]   │
    │ [E] Minum dari mangkuk        [I] Tas  [J] Jurnal    │
    └──────────────────────────────────────────────────────┘
    * Fitur setelah MVP dapat disembunyikan sampai tersedia.

HUD ringkas. Hygiene, happiness, dan atribut detail dapat dilihat di character panel; warning muncul saat kritis dengan ikon, warna, dan teks. Interaction prompt hanya terlihat ketika aksi valid. Jangan menutupi tengah layar dengan panel besar.

### 17.4 Menu dalam game

- **Character:** identitas, usia, tahap pertumbuhan, needs, skill, XP.
- **Inventory:** slots, item, konsumsi, drop, detail.
- **Journal:** active/completed quest, catatan kehidupan dan hints.
- **Relationships:** NPC dan status relasi yang telah ditemukan.
- **Map (P1):** area ditemukan, safe spot, resource hints, territory (P2).
- **Family (P2):** pasangan, anak, genealogy, legacy.
- **Pause:** Resume, Save, Settings, Controls, Exit to menu.

### 17.5 Settings

Resolusi/render scale, kualitas Low/Medium/High, shadows, particles, volume master/music/SFX, mute, sensitivitas kamera, invert-Y, FOV, camera shake toggle, bahasa, ukuran UI, dan mapping input dapat disesuaikan bertahap. MVP wajib menyediakan kualitas grafis, volume, sensitivitas, dan daftar kontrol; pengaturan lainnya P1/P3 sesuai scope.

### 17.6 Aksesibilitas

- Teks terbaca dan kontras cukup; status kritis tidak hanya berupa warna.
- Semua menu utama dapat dipakai mouse dan keyboard.
- Kamera dapat diperlambat, shake dapat dimatikan; hindari efek berkedip intens.
- Dialog/tooltip penting memiliki teks; audio bukan satu-satunya sinyal bahaya.
- Controls dapat diakses kapan saja; tutorial tidak wajib diulang.
- Jika perangkat tidak mendukung rendering, tampilkan pesan yang berguna alih-alih layar kosong.

---

## 18. Audio dan animasi

### 18.1 Audio

Ambience: burung, hujan, kendaraan jauh, suara warung, langkah manusia, malam, dan kucing. SFX harus memberikan feedback tindakan (footstep, meow, purr, grooming, makan, minum, lompat/mendarat, warning). Gunakan audio orisinal atau berlisensi, spatial audio untuk sumber penting bila layak, batasi jumlah suara simultan. Mulai playback setelah interaksi pengguna sesuai kebutuhan browser; mute dan volume disimpan lokal.

### 18.2 Animasi karakter

Minimum MVP: idle, walk, trot/run, jump, land, eat, drink, sleep, meow. Phase 2: crouch, climb, pounce, swipe, dodge, hiss, grooming, hurt/retreat. Phase 3: social rub, play, carry item, interact with kittens.

Animasi diimpor sebagai clip, menggunakan state machine/blending. Event marker untuk hit/consumption harus idempotent. Root motion bukan wajib; gerak authoritative dikendalikan controller/fisika.

---

## 19. Tech stack, arsitektur, dan keputusan teknis

### 19.1 Stack yang dipilih (baseline)

| Layer | Teknologi | Peran |
|---|---|---|
| Build/front-end | Vite + React + TypeScript | SPA, UI, build statis |
| Rendering | Three.js melalui React Three Fiber | Dunia 3D |
| 3D helpers | React Three Drei | Loader, kamera, utilities |
| Physics | React Three Rapier | Collider, rigid body/character movement |
| State/UI | Zustand | State domain yang perlu diobservasi HUD/menu |
| Styling | Tailwind CSS | Menu, HUD, responsive UI |
| Animation | Three.js AnimationMixer / utilities R3F | Blend animasi GLB |
| AI | FSM custom + waypoint graph atau NavMesh | Perilaku NPC dan pathing |
| Audio | Howler.js dan/atau audio spatial Three.js | Audio dan ambience |
| Persistence | Dexie.js + IndexedDB | Save lokal, settings, metadata |
| Pengujian | Vitest + Testing Library + Playwright | Unit, UI, E2E |
| Asset pipeline | Blender → GLB/glTF | Asset modular, rig, texture |
| Deployment | Cloudflare Pages atau Vercel | Static hosting |
| Integrasi opsional | Supabase Auth + Postgres + Storage bila perlu | Akun dan cloud save |

Versi dependensi dipilih ketika proyek diinisialisasi dan harus kompatibel satu sama lain; PRD tidak mengunci versi library tanpa verifikasi implementasi.

### 19.2 High-level architecture

    Browser
    ├── App Shell (React)
    │   ├── Main Menu / HUD / Pause / Journal / Panels
    │   └── Settings / Input bindings / Accessibility
    ├── Game Runtime
    │   ├── World scene (R3F / Three.js)
    │   ├── Physics + player controller
    │   ├── Camera + animation + audio
    │   ├── Simulation clock + NPC AI + pathing
    │   ├── Needs + inventory + progression + relationships
    │   ├── Quest + event + territory + family systems
    │   └── Domain events (typed, deduplicated)
    ├── State Bridge (Zustand selectors + snapshots)
    ├── Content Config (typed JSON / TS datasets)
    └── Save Repository
        ├── IndexedDB (primary)
        ├── JSON export/import
        └── Supabase adapter (optional, future)

PRD menggunakan modular game systems, bukan memaksa ECS framework. Tambahkan ECS hanya jika benchmark menunjukkan kebutuhan.

### 19.3 Loop simulasi

- Rendering: mengikuti requestAnimationFrame melalui R3F.
- Physics: fixed timestep awal 1/60 detik, cap substeps agar tidak terjadi spiral ketika frame drop. Integrasi controller dan physics mengikuti urutan engine.
- AI/needs: update diskrit pada interval yang wajar (misalnya needs 1 detik, AI decision 0,2–1 detik sesuai jarak).
- Posisi, velocity, animation mixer, dan data per-frame disimpan pada runtime refs/physics; jangan memicu React re-render setiap frame.
- UI menerima perubahan melalui selector atau snapshot dengan frekuensi terbatas (misalnya 4–10 Hz untuk HUD, segera untuk event penting).
- Sumber waktu authoritative hanya satu. Pause/visibility change menghentikan clock, physics, AI, needs, serta mengosongkan input.
- Simulasi world skip dibuat sebagai operasi domain khusus, bukan loop ribuan frame.
- Seluruh transaksi gameplay (consume, pickup, reward, family transition) harus atomik secara logis dan dapat dipulihkan melalui save konsisten.

### 19.4 State machines

    App: Boot -> Menu -> Loading -> Playing <-> Paused -> Menu
    Player locomotion:
      Idle <-> Walk <-> Run -> Jump -> Airborne -> Land -> Idle/Walk
      Grounded -> Interacting -> Grounded
      Grounded -> Sleep -> Grounded
      Any valid state -> Recovering -> Safe spawn
    NPC:
      Idle -> Patrol/SeekNeed/Socialize -> Idle
      Any active behavior -> Investigate/Defend/Flee -> Safe state

State yang mutually exclusive seperti tidur dan serangan tidak boleh berjalan sekaligus. Kebutuhan, weather, dan waktu adalah subsystem terpisah dari state locomotion.

### 19.5 Struktur repository usulan

    meowhood/
    ├── public/
    │   └── assets/
    │       ├── models/{characters,environment,props}/
    │       ├── textures/
    │       ├── audio/
    │       └── licenses/
    ├── src/
    │   ├── app/                 # shell, routes/loading
    │   ├── ui/                  # menu, HUD, panels, widgets
    │   ├── game/
    │   │   ├── runtime/         # clock, input, loop, events
    │   │   ├── world/           # map, resource nodes, collision
    │   │   ├── player/          # controller, camera, animation
    │   │   ├── npc/             # FSM, decision, pathing
    │   │   ├── systems/         # needs, inventory, skills, combat
    │   │   ├── simulation/      # time, weather, schedules
    │   │   ├── social/          # relations, territory, family
    │   │   ├── quests/          # objective, reward, journal
    │   │   └── content/         # game balance and definitions
    │   ├── state/               # Zustand store/selectors
    │   ├── persistence/         # repository, migration, import
    │   ├── services/            # optional cloud adapter
    │   ├── types/
    │   └── utils/
    ├── tests/{unit,integration,e2e}/
    └── docs/{prd,asset-guide,definitions}/

---

## 20. Data model dan persistence (FR-14)

### 20.1 Model domain

| Entity | Field minimum |
|---|---|
| SaveGame | schemaVersion, contentVersion, saveId, revision, createdAt, updatedAt, worldSeed, activeCatId, world, cats, npcs, quests, journal, settingsRef |
| Cat | id, name, coat, sex, stage, birthDay, position, needs, skills, inventory, traits, checkpointId, family |
| Needs | health, satiety, hydration, energy, hygiene, happiness |
| SkillProgress | skillId, rank, xp |
| ItemDefinition | itemId, type, nameKey, effects, stackLimit, assetRef |
| InventoryStack | stackId, itemId, quantity, quality, expiresAtGameTime (opsional) |
| ResourceNode | nodeId, definitionId, remaining, nextRefill, position/zone, ownerId |
| NPCState | npcId, definitionId, position, currentGoal, scheduleState, needs, behaviorState |
| Relationship | subjectId, targetId, trust, familiarity, affinity, lastInteractionTime, importantEvents |
| QuestProgress | questId, status, objectiveProgress, acceptedAt, completedAt, rewardClaimed |
| WorldState | dayIndex, minuteOfDay, weather, rngState, resourceNodes, zoneStates, activeEvents |
| TerritoryState | zoneId, ownerId, influence, contestedState, lastMarkedAt |
| CatFamily | catId, partnerId, parentIds, generationIndex, denId, childIds |
| JournalEntry | entryId, eventType, gameTime, participants, locationId, localizedMessageKey |
| Settings | quality, renderScale, volumes, sensitivity, cameraMode, language, controls |

Definitions (item, quest, map, NPC) tersimpan sebagai content statis yang berversi; save hanya menyimpan progres dan state mutable, bukan menyalin seluruh model 3D atau content definition.

### 20.2 Save system

- IndexedDB tables: saves (snapshot per slot), backups (snapshot terakhir yang valid), settings, metadata.
- MVP mendukung minimal satu slot aktif + satu backup. UI dapat diperluas hingga tiga slot pada fase berikutnya.
- Auto-save setiap 60 detik aktif, setelah quest selesai, saat mencapai checkpoint, setelah perubahan progres besar, dan saat keluar ke menu. Simpan snapshot stabil, bukan state separuh jalan.
- Manual save dari pause; autosave digabung/debounce agar tidak menulis terus-menerus.
- Tampilkan indikator Saving/Saved/Error sesuai hasil transaksi.
- Jangan mengandalkan event unload browser sebagai satu-satunya mekanisme penyimpanan.
- Export save JSON ke perangkat dan import dengan validasi schema, tipe, batas nilai, referensi ID, dan ukuran file; tidak menjalankan konten sebagai kode.
- Migrasi berurutan berdasarkan schemaVersion, salin backup sebelum migrasi, dan jangan otomatis downgrade save versi lebih baru.
- Reset hanya setelah konfirmasi; jika storage quota/permission error, tawarkan export dan pemberitahuan.
- Jelaskan data lokal bisa hilang ketika pengguna menghapus data browser, memakai private browsing, atau berpindah perangkat.

### 20.3 Contoh snapshot ringkas (ilustratif)

```json
{
  "schemaVersion": 1,
  "contentVersion": 1,
  "saveId": "slot-01",
  "revision": 12,
  "worldSeed": 73021,
  "activeCatId": "cat-player",
  "world": {
    "dayIndex": 3,
    "minuteOfDay": 440,
    "weather": "clear",
    "rngState": 18392
  },
  "cats": {
    "cat-player": {
      "name": "Oyen",
      "stage": "kitten",
      "birthDay": 1,
      "checkpointId": "den-cardboard",
      "position": { "x": 4.5, "y": 0.6, "z": 12.0 },
      "needs": {
        "health": 92, "satiety": 46, "hydration": 58,
        "energy": 76, "hygiene": 65, "happiness": 61
      },
      "skills": { "agility": { "rank": 2, "xp": 12 } },
      "inventory": []
    }
  },
  "quests": {
    "Q001": { "status": "completed", "rewardClaimed": true },
    "Q002": { "status": "active", "objectiveProgress": [0] }
  }
}
```

Contoh di atas hanya subset untuk menjelaskan struktur; schema validasi produksi harus mendefinisikan field wajib dan default.

### 20.4 Supabase (opsional, bukan dependensi MVP)

Tambahkan hanya jika dibutuhkan fitur sinkronisasi lintas perangkat. Model cloud usulan:

- profiles: user_id (PK), display_name, created_at.
- saves: id, user_id, slot, schema_version, revision, snapshot JSONB, updated_at; unique user_id + slot.
- Optional achievements: user_id, achievement_id, earned_at.

Aktifkan Row Level Security dan policy pemilik untuk select/insert/update/delete. Jangan menanam service-role/secret key pada frontend. Gunakan public client key yang sesuai untuk operasi akun dan data yang dijaga policy. Local-first: save lokal tetap dapat dimainkan tanpa Supabase. Sync memakai revision/cloud timestamp sebagai metadata konflik; jika lokal dan remote berkembang dari basis yang sama secara berbeda, tawarkan pilihan local/cloud dan backup keduanya, bukan overwrite diam-diam. Leaderboard kompetitif terpercaya membutuhkan validasi di sisi server; data dari game client tidak boleh dianggap anti-cheat.

---

## 21. Non-functional requirements (NFR)

| ID | Requirement | Target awal dan cara verifikasi |
|---|---|---|
| NFR-01 | Responsivitas | Input bergerak pada frame berikutnya ketika perangkat memenuhi target FPS; cek manual + profiler. |
| NFR-02 | FPS desktop | Target 60 FPS, minimum playable median 30 FPS di benchmark desktop baseline yang dicatat (mis. 8 GB RAM, GPU terintegrasi, 720p, Low). Uji rute 2 menit dengan NPC aktif dan catat p95 frame time. |
| NFR-03 | FPS mobile | Target 30 FPS pada perangkat uji mid-range Low setelah rilis mobile; belum wajib MVP. |
| NFR-04 | Bundle/loading | Target initial transfer ≤ 8 MB compressed, total aset map pertama ≤ 20 MB; ukur network waterfall di build produksi. Muat aset tambahan secara lazy. |
| NFR-05 | Scene budget | Target Low ≤ 150 draw calls dan ≤ 150k visible triangles untuk rute benchmark; ukur via renderer info, lalu sesuaikan berdasarkan data. |
| NFR-06 | NPC budget | MVP sekitar 5–8 NPC aktif; maximum aktif dikonfigurasi. Out-of-range NPC memakai simulasi ringkas. |
| NFR-07 | Recovery | Auto-save normal dan backup valid terakhir dapat dimuat; status error jelas, posisi invalid dipulihkan. |
| NFR-08 | Pause | Tidak ada progres waktu/need/AI ketika pause, tab tersembunyi, atau game ditutup. |
| NFR-09 | Compatibility | Uji browser desktop modern yang tersedia (Chrome, Edge, Firefox), dan Safari jika tersedia; deteksi WebGL sebelum start. |
| NFR-10 | Security & privacy | Tidak meminta data sensitif; save lokal tidak mengevaluasi kode; cloud opsional harus memakai kontrol akses. |
| NFR-11 | Accessibility | UI status berbasis ikon/teks + warna, pengaturan volume & kamera, kontrol selalu tersedia. |
| NFR-12 | Stability | Sesi 30 menit tanpa crash, posisi pemain tetap valid atau dapat dipulihkan, tidak ada duplikasi reward/item. |

Angka di atas adalah performance budget awal, bukan hasil benchmark yang sudah dibuktikan. Tetapkan spesifikasi perangkat uji dan hasil pengukuran aktual sebelum menyatakan target tercapai.

### 21.1 Teknik optimasi

- Pakai modular props, material atlas, instanced meshes untuk objek berulang.
- Merge static geometry secara selektif (jangan mengorbankan culling).
- LOD untuk objek yang jauh, frustum/distance culling, unload zone saat layak.
- GLB kompresi geometry/texture jika pipeline mendukung; catat decoder cost.
- Batasi dynamic shadow; gunakan baked lighting atau ambient approximation untuk objek statis.
- Collider sederhana untuk dinding, lantai dan props; jangan gunakan mesh collider detail untuk semua objek.
- Batasi NPC decision frequency dan jumlah pathfinding request per tick.
- Matikan rendering ketika tab tidak aktif, hindari per-frame setState React.
- Sediakan Low/Medium/High. Pada Low kurangi pixel ratio, shadow resolution, efek cuaca, postprocessing dan detail jauh.
- Profil sebelum optimasi besar; jangan mengorbankan gameplay untuk angka budget yang tidak relevan pada perangkat target.

---

## 22. Pengujian dan acceptance matrix

| Test ID | Skenario | Hasil yang diharapkan |
|---|---|---|
| T01 | New Game dari main menu | Nama/coat valid; spawn di gang; tutorial tersedia. |
| T02 | Gerak + lompat + collision | Tidak menembus dinding; landing valid; bisa melalui jalur yang dirancang. |
| T03 | Kamera dekat tembok | Follow camera menyesuaikan jarak; tidak membuat pemain bergeser. |
| T04 | Interaksi makanan dan air | Resource berkurang, needs bertambah tepat satu kali, stat di-clamp. |
| T05 | Inventory penuh | Pickup ditolak dengan feedback; item tetap di world. |
| T06 | Tidur 2 jam game | Waktu maju sesuai durasi; energy meningkat; kebutuhan lain diproses sekali. |
| T07 | Pause dan tab tersembunyi | Tidak ada perubahan world clock, needs, AI; input bersih saat resume. |
| T08 | Health 0 / jatuh keluar map | Kembali ke checkpoint melalui flow recovery, tanpa save rusak. |
| T09 | Quest complete beberapa kali | Reward diberikan sekali; status benar setelah load. |
| T10 | NPC jadwal warung | NPC berubah aktivitas sesuai waktu; fallback bila path buntu. |
| T11 | Trust interaksi berulang | Cooldown berjalan; tidak bisa spam trust. |
| T12 | Auto-save lalu reload | Dunia, progres, kebutuhan, inventory dan quest kembali sesuai snapshot. |
| T13 | Save posisi tidak valid | Safe fallback; tidak spawn di bawah map. |
| T14 | Import JSON invalid | Ditolak dengan pesan jelas; save aktif tidak tertimpa. |
| T15 | Save versi lebih lama | Migrasi teruji; backup dibuat sebelum perubahan. |
| T16 | Browser tanpa WebGL memadai | UI fallback, bukan crash/layar kosong. |
| T17 | Satu hari survival lengkap | Kebutuhan dapat dipenuhi; progres hari benar; quest free explore selesai. |
| T18 | Benchmark rute 2 menit | Catat FPS, frame time, draw calls, triangle count dan device. |
| T19 | Sesi soak 30 menit | Tidak crash atau memory growth tidak wajar. |
| T20 | Mode kamera P1 | Pergantian kamera tidak mengubah posisi/needs; input konsisten. |
| T21 | Combat P1 | Cooldown, energi, hitbox, retreat, dan reward idempotent. |
| T22 | Growth P1 | Scale, collider, kamera dan akses area aman saat naik usia. |
| T23 | Family P2 | Eligibility valid, anak unik, relasi induk-anak konsisten. |
| T24 | Legacy P2 | Karakter aktif berganti, dunia dan riwayat keluarga tetap ada. |
| T25 | Cloud opsional | Akses terisolasi per user, konflik sync tidak menimpa data diam-diam. |

T01–T19 berlaku untuk MVP sejauh fitur terkait tersedia; growth penuh, kamera tambahan, combat, family dan cloud merupakan gate fase berikutnya.

### 22.1 Strategi tes

- Unit: formula needs, XP, clamp, relationship, cooldown, quest reward, derived status, save validation/migration.
- Integration: inventory/resource transaction, world time/refill, AI transitions, save repository dan load recovery.
- E2E: start, tutorial, interact, survive first day, pause, save, reload, settings.
- Manual gameplay: camera comfort, collision, readability, animation, audio, kualitas, roleplay/choices.
- Seeded fixture untuk reproduksi world dan event sequence; catat seed dan langkah ketika melaporkan bug.

---

## 23. Rencana pengembangan dan backlog

Estimasi menggunakan deliverable dan gate, bukan janji jumlah hari. Sebagai developer tunggal, kualitas aset dan controller adalah ketidakpastian utama. Setiap fase memiliki output yang dapat dimainkan dan diuji.

| Milestone | Pekerjaan utama | Exit gate |
|---|---|---|
| M0 — Foundation | Repo Vite/TS, engine, asset test, physics, clock, input, folder, CI | Build sukses, satu scene placeholder, pause dan test dasar. |
| M1 — Playable Graybox | Gang, controller, third-person camera, collision, spawn, climb/jump route | Rute kecil playable tanpa terjebak; kontrol nyaman. |
| M2 — Core Survival | Needs, food/water, inventory, interaction, safe spot, waktu | Satu loop makan/minum/tidur bisa diselesaikan. |
| M3 — Living Prototype | NPC sederhana, quest tutorial, HUD, audio dasar, visual aset modular | Hari pertama playable; NPC reaktif; quest selesai tepat sekali. |
| M4 — MVP Release | Save/load, export/import, settings, polish, performa, tes | T01–T19 lulus sesuai scope, build deployment dapat dimainkan. |
| M5 — Phase 2 | Hunting, combat, cat sense, growth, tambahan kamera, weather, pasar | T20–T22 lulus; area baru dan NPC lebih kaya. |
| M6 — Phase 3 | Territory, trust/adopsi mendalam, pasangan, keluarga, legacy, genealogy | T23–T24 lulus, jalur hidup emergen dapat dimainkan. |
| M7 — Phase 4 | Mobile, photo mode, perluasan map, cloud opsional | Benchmark mobile dan cloud bila dipilih, tanpa merusak local save. |

### 23.1 Backlog prioritas awal

| Epic | Story awal | Prioritas |
|---|---|---|
| Foundation | Setup TypeScript strict dan scene test; content config; pause-safe clock | P0 |
| Controller | Input map, movement, collision, jump, checkpoint recovery | P0 |
| Camera | Camera follow + orbit + obstruction avoidance | P0 |
| World | Graybox gang 80 × 80 m; resource/safe points dan waypoint | P0 |
| Survival | Needs tick, consume/drink/sleep, item/resource atomic transaction | P0 |
| NPC | 3–4 actor scripted/FSM dengan jadwal, relationship awal, hazard sederhana | P0 |
| Quests | 6 quest tutorial, progression dan final free exploration | P0 |
| UI | Main menu, HUD, interaction prompt, pause, inventory, journal, settings | P0 |
| Save | IndexedDB, autosave, backup, validation, export/import | P0 |
| Release | E2E, performance, accessibility, error fallback, static deploy | P0 |
| Asset | Model kucing rigged, lingkungan modular, prop resource, NPC base, anima/audio | P0 |

### 23.2 Definition of Done

Sebuah user story selesai jika:
1. Perilaku sesuai acceptance criteria dan tidak merusak core loop.
2. State dan content config mengikuti source of truth, bukan duplikasi di UI.
3. Kasus gagal, pause, dan save/load ditangani jika relevan.
4. Unit/integration test yang sesuai ditambahkan; E2E core flow tetap lulus.
5. Tidak ada error TypeScript/build atau error runtime yang dapat direproduksi.
6. Profiling tidak menunjukkan regresi performa besar.
7. Dokumentasi kontrol, skema, migration, atau asset license diperbarui bila berubah.

---

## 24. Metrik keberhasilan dan playtest

Metrik berikut adalah target awal untuk playtest (bukan hasil aktual). Karena MVP tidak memakai backend, data pengujian dapat dikumpulkan melalui checklist playtest atau export debug lokal secara sukarela. Tidak memasang analytics tersembunyi untuk pemain.

| Metrik | Target awal |
|---|---|
| Time-to-play | Dari masuk game hingga dapat bergerak < 2 menit setelah aset tersedia |
| Tutorial completion | ≥ 80% dari peserta playtest awal menyelesaikan hari pertama |
| Core loop comprehension | Mayoritas pemain mampu menemukan makanan, air dan tidur tanpa bantuan luar |
| Session enjoyment | Umpan balik pada eksplorasi, kenyamanan kamera, dan hubungan dengan kucing |
| Technical stability | Tidak ada kehilangan save yang dapat direproduksi pada rangkaian tes normal |
| Performance | Capai target NFR pada perangkat benchmark yang terdokumentasi |

Lakukan playtest minimal dengan beberapa pengguna berbeda sebelum menambah fitur keluarga, multiplayer, atau map besar. Prioritaskan controller, kamera, keterbacaan interaksi, dan satu loop yang menyenangkan.

---

## 25. Risiko dan mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Scope terlalu luas | MVP tidak selesai | Pisahkan P0/P1/P2/P3; stop menambah map sebelum core loop playable. |
| Kualitas controller/animasi buruk | Game terasa tidak nyaman | Graybox dahulu; uji physics, kamera, dan timing animasi sebelum aset final. |
| Aset 3D terlalu berat | FPS dan loading buruk | Budget aset, texture atlas, instancing, profiling, low quality presets. |
| NPC terjebak / kejadian konflik | Dunia terasa rusak | FSM yang sederhana, graph/waypoints, retry terbatas, fallback safe node. |
| Progres terlalu lambat atau needs terlalu cepat habis | Pemain frustrasi | Data-driven balancing, mode casual, playtest beberapa hari game. |
| Browser storage hilang | Save lenyap | Backup, export/import, warning, opsi cloud save nanti. |
| Family dan world state makin besar | Data membengkak dan AI mahal | Batas NPC keluarga, ringkas event history, simulasi jauh yang murah. |
| Cloud sync konflik | Kehilangan progres | Revision, konflik eksplisit, backup kedua versi, RLS. |
| Asset rights | Masalah distribusi | Gunakan aset milik sendiri/berlisensi, registry lisensi. |

---

## 26. Target pengalaman MVP yang konkret

Pemain membuka game tanpa login, membuat anak kucing bernama Oyen, bangun di gang, belajar bergerak dan mengeong, menemukan makanan di warung, minum, melihat reaksi Bu Sari dan satu kucing rival, menjelajahi satu jalan alternatif melalui atap rendah, pulang menjelang gelap, tidur di kardus, serta melihat kebutuhan, XP, dan quest diperbarui. Setelah menutup lalu membuka kembali game, pemain melanjutkan dari progres yang valid pada hari berikutnya.

Jika alur ini stabil, menyenangkan, dan cukup ringan untuk perangkat target, MVP memenuhi visi awal. Baru setelah itu kembangkan combat penuh, jalur hidup, wilayah, keluarga dan open-world yang lebih besar.

---

## 27. Keputusan desain sementara dan pertanyaan terbuka

Dokumen ini menyusun ide yang sudah disepakati menjadi baseline implementasi. Keputusan berikut merupakan rekomendasi yang belum dikunci oleh pemilik produk:

- Nama resmi dipilih kemudian; Meowhood masih working title.
- Kamera utama: third-person, opsi perspektif lain setelah core controller stabil.
- Dunia awal fiktif, kompak, stylized low-poly; ukuran 80 × 80 m adalah estimasi desain.
- Pertumbuhan memakai hari game dan skill berbasis aktivitas, bukan usia realistis; ambang dan angka balancing perlu diuji.
- Kegagalan default berupa pemulihan dan checkpoint, bukan permadeath.
- Game pertama desktop-first; kualitas mobile lengkap dan cloud save diselesaikan jika diperlukan.
- MVP tidak membutuhkan backend atau database server.
- Narasi induk hilang bersifat opsional; cerita akhir tidak dikunci.
- Sistem pasangan/keturunan abstrak dan non-eksplisit, mempertimbangkan usia dewasa, relasi dan keamanan sarang.
- Nama NPC, palet visual, mekanisme kesulitan, kuantitas aset dan waktu pengembangan final masih perlu keputusan setelah prototype.
- Rencana ini belum merupakan game yang telah diimplementasikan atau benchmark yang telah dilaksanakan.

**Arah keputusan berikutnya:** selesaikan vertical slice M0–M1 dengan model placeholder dan graybox lingkungan, lalu setujui kontrol, skala map, serta kenyamanan kamera sebelum menginvestasikan waktu pada seluruh sistem simulasi dan aset final.

---

## Appendix A — Content configuration starter

Contoh parameter awal untuk menyatukan balancing (semua dapat diubah tanpa mengubah UI):

```ts
export const balance = {
  world: { realMinutesPerGameDay: 24 },
  needs: {
    satietyDecayPerActiveMinute: 0.8,
    hydrationDecayPerActiveMinute: 1,
    idleEnergyDecayPerActiveMinute: 0.25,
    hygieneDecayPerActiveMinute: 0.35,
    warning: 30,
    critical: 15,
  },
  inventory: { baseSlots: 4 },
  skills: { maxRank: 10, baseXpToNext: 50, stepXp: 25 },
  growth: { juniorFromDay: 6, adultFromDay: 13 },
  catSense: { durationSeconds: 4, cooldownSeconds: 12 },
  autosave: { intervalSeconds: 60, backupEnabled: true },
  relationship: {
    adoptionTrust: 75,
    partnerTrust: 50,
    partnerAffinity: 75,
    minInteractionDaysForPairing: 3,
  },
} as const;
```

## Appendix B — Event taxonomy awal

Gunakan typed domain events dengan eventId unik dan gameTime. Event penting dapat direkonstruksi dari aksi yang berhasil, bukan klik UI semata.

| Event | Payload minimum | Consumer |
|---|---|---|
| player.spawned | catId, checkpointId | Camera, tutorial |
| player.moved | catId, distance / discoveredNode | Tutorial, exploration |
| resource.consumed | nodeId/itemId, catId, effect | Needs, quest, save |
| inventory.changed | catId, stackId, quantity | HUD, persistence |
| rest.completed | catId, duration, denId | Needs, world clock, quests |
| world.dayChanged | oldDay, newDay | Age, resource, NPC, save |
| npc.interacted | npcId, catId, interactionType, outcome | Relationship, quest |
| quest.completed | questId, rewardId | XP, journal, save |
| cat.growthChanged | catId, stage | Mesh, collider, camera |
| combat.resolved | participantIds, outcome | XP, reputation |
| relationship.changed | subjectId, targetId, newValues | NPC decisions, journal |
| family.childAdded | childId, parentIds | Family, journal |
| territory.changed | zoneId, ownerId | Map, AI, journal |
| save.succeeded / failed | saveId, revision / errorCode | Status UI |

