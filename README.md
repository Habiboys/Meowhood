# Meowhood

Prototipe desktop simulasi kucing di Kampung Rimbun, berdasarkan [PRD v1.0](Meowhood_PRD_v1.0.md). Buat kucing, cari makan di warung, minum, kenali tetangga, dan tidur di kardus untuk melanjutkan ke hari berikutnya.

## Jalankan

Gunakan Node.js 22.23 atau lebih baru pada seri 22 dan browser dengan WebGL 2.

```sh
npm ci
npm run dev
```

Buka alamat lokal yang dicetak Vite. Gang Kardus berada di sisi barat jalan utama. Dari kardus awal, berjalan maju sedikit sampai tombol Lompat berubah menjadi Peti. Lepaskan tombol gerak dan tekan Spasi sekali per pijakan untuk naik ke peti, balkon, lalu genteng. Ada titian di atas gang. Untuk ke warung Bu Sari, keluar dari gang dan belok kiri di jalan utama. Untuk masuk ke rumah, berjalan lewat pintu terbuka di sisi kardus.

| Tombol | Aksi |
| --- | --- |
| WASD atau panah, Shift | Berjalan, tahan Shift untuk berlari |
| Spasi | Melompat atau memanjat tepian yang ditunjukkan panel |
| Seret mouse, C | Memutar kamera, berpindah sudut pandang |
| E, R, T | Interaksi, aksi kedua sesuai sasaran, ganti sasaran |
| F, G, Q | Mengeong, membersihkan bulu, memakai indra kucing |
| P, M, J | Profil, peta dengan penanda tujuan, jurnal |
| I, L, B | Bekal, relasi, bermain dengan kucing yang percaya padamu |
| Esc | Jeda atau kembali |

Ambil makanan dengan R, lalu tekan R di dekat Si Abu atau Si Belang untuk berbagi. Saat kepercayaan mencapai 10, tunggu hingga jeda interaksi selesai dan tekan B untuk bermain.

## Build dan verifikasi

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Folder `dist/` dapat disajikan melalui server web statis. Game berjalan secara lokal tanpa akun dan tanpa permintaan aset ke CDN. Semua model lingkungan, karakter, dan bunyi meong dibuat secara prosedural di proyek ini.

## Cakupan prototipe

Antarmuka menggunakan React dan TypeScript. Scene menggunakan Three.js langsung dengan kotak pembatas, lantai bertingkat, dan bidang genteng miring. Peta 76 × 76 meter mencakup lima gang dengan sepuluh rumah berpintu terbuka. Bangunan lain berfungsi sebagai bagian lingkungan dan jalur atap. Tiga NPC, enam tujuan tutorial, lima sumber makanan, empat sumber air, dan lima tempat tidur mendukung pengujian hari pertama.

Snapshot versi 1 menyimpan posisi, kebutuhan, inventaris, hubungan, cooldown, waktu, checkpoint, penanda peta, dan progres quest. Simpanan lama tanpa penanda tetap dapat dimuat. Auto-save berjalan setiap 60 detik aktif, setelah perubahan quest dan saat tidur. Menu jeda menyediakan simpan manual dan ekspor JSON. Saat menyimpan, transaksi IndexedDB menyimpan snapshot aktif yang valid sebelumnya sebagai cadangan. Memuat cadangan dan mengimpor data tersedia melalui Kelola simpanan.

Tekan C untuk berpindah antara kamera mengikuti, mata kucing, dan pandangan atas. Q menandai makanan dan air yang tersedia selama empat detik. G membersihkan bulu selama dua detik dan bisa dibatalkan dengan bergerak. Kucing membesar pada hari ke-6 dan ke-13.

Di Pengaturan, aktifkan statistik render untuk melihat FPS, waktu frame p95, draw calls, dan segitiga per frame. Kualitas Rendah mematikan bayangan statis. Resolusi render beradaptasi terhadap laju frame. Pengujian runtime menjalankan 108.000 langkah tanpa GPU untuk memeriksa simulasi selama 30 menit virtual. Pengukuran FPS dan stabilitas WebGL memerlukan pengujian di browser.

Fitur fase lanjut seperti berburu, keluarga, dan cloud save mengikuti roadmap PRD.
