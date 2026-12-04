# Platform Kuis Interaktif

Aplikasi statis (HTML + JS, Firebase). Berkas utama: `index.html` + `js/report.js`.
(`guru.html`, `quiz.html`, `hasil.html`, `js/index.html` dan lainnya adalah versi lama, tidak dipakai.)

## Deploy: GitHub -> Cloudflare Pages
1. Buat repo GitHub, unggah isi folder ini (index.html di root repo).
2. Cloudflare Dashboard -> Workers & Pages -> Create -> Pages -> Connect to Git -> pilih repo.
3. Framework preset: None. Build command: kosongkan. Output directory: `/`.
4. Setelah terbit, tambahkan domain `*.pages.dev` Anda di
   Firebase Console -> Authentication -> Settings -> Authorized domains (wajib agar login Google berfungsi).
5. Pastikan aturan Firestore mengizinkan siswa membaca `quizzes/{kode}` dan menulis `results`.

## Jenis soal & format CSV
Header baru (12 kolom, pemisah backslash `\`):
`bab\type\difficulty\question\option_a\option_b\option_c\option_d\option_e\option_f\answer\discussion`
(CSV lama dengan header 10 kolom tetap bisa dibaca.)
- PG: 3–6 opsi, `answer` = nomor opsi benar (0 = A).
- PM (PG Majemuk): 3–6 opsi, `answer` = huruf benar dipisah koma, contoh `A,C`.
- BS: option_a=BENAR, option_b=SALAH, answer 0/1.
- MJ (Menjodohkan): `option_a` = `kiri=kanan|kiri=kanan|...` (min. 2 pasangan), kolom lain kosong.
- AN: option_a = kata jawaban huruf besar.
- UR (Uraian): `answer` = kunci/pedoman penskoran; dinilai di tab "Penilaian Uraian".
Penilaian sebagian: PM = (jawaban benar dipilih − pilihan salah) ÷ jumlah kunci, minimal 0, dan mencentang SEMUA opsi dianggap salah (skor 0); MJ = pasangan benar ÷ jumlah pasangan.

## Akun, kuota, gambar (R2) & admin
1. **Firestore Rules:** salin `firestore.rules` ke Firebase Console → Firestore → Rules → Publish.
2. **Admin pertama:** setelah login, salin UID Anda (Authentication → Users), lalu buat dokumen `admins/<UID>` (isi bebas, misal `{ok:true}`) di Firestore Console.
3. **R2:** Cloudflare → R2 → buat bucket bernama `kuis-images` (sesuai `wrangler.toml`; binding `IMAGES` sudah tertulis di file itu). Jika ingin nama lain, ubah `bucket_name` di `wrangler.toml`.
4. Folder `functions/` ikut di-deploy otomatis oleh Cloudflare Pages.
5. Admin mengatur Mode Promo, kuota default (3 link, 5 gambar, 2 perangkat), blokir/aktifkan, izin perangkat di tab "🛡️ Admin".

## Proyek Firebase baru (kuisis-b0a4c)
Konfigurasi sudah diganti. Karena proyeknya baru, ulangi di Firebase Console: aktifkan **Authentication → Google**, buat **Firestore Database**, Publish `firestore.rules`, tambahkan domain `kuisis.pages.dev` di Authorized domains, lalu buat dokumen `admins/<UID>`. Data lama di proyek sebelumnya tidak ikut pindah.
Satu akun Google = satu UID = satu dokumen `users/<UID>` (satu profil). Admin mengisi nomor WA, templat pesan, dan tarif di tab Admin.

## Mode ujian, kesempatan, profil
- **Profil → Sekolah & Siswa:** nama sekolah, nama guru, dan NIP diambil otomatis dari profil akun (tombol "Ubah Profil" tersedia). Tab Sekolah & Siswa hanya berisi kepala sekolah + NIP, tempat/tanggal, logo, dan data siswa.
- **Mode ujian terkunci** (saat membuat kuis): layar penuh, tombol kembali/salin-tempel/klik kanan dinonaktifkan, layar tetap menyala, perpindahan tab/aplikasi dan keluar layar penuh dicatat sebagai pelanggaran (kolom "Pelanggaran" di Excel/PDF). Batas pelanggaran bisa diatur; mencapai batas = dikumpulkan otomatis. Ini upaya di tingkat browser: tombol daya dan gestur sistem tidak bisa diblokir (gunakan juga Pin Layar Android / Akses Terpandu iOS).
- **Kesempatan mengerjakan:** hanya untuk kuis dengan Data Siswa. Atur jumlah (1 = satu kali) atau tanpa batas saat membuat kuis; guru dapat mengubah/reset per siswa lewat tombol "🔁Kesempatan" di Kuis Saya. Publish ulang `firestore.rules` (ada koleksi baru `attempts`).
- **Menjodohkan:** 3–10 pasangan (editor: pilih jumlah pasangan; generator prompt: "Pasangan MJ").
