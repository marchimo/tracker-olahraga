# Rencana Pengembangan — Tracker Olahraga Level Up

Catatan rencana bersama. Diperbarui setiap kali ada keputusan baru.
Terakhir diperbarui: 5 Desember 2026.

## Prinsip

- **Untuk pemakaian pribadi dulu.** Belum ada rencana dibagikan ke publik.
- **Tapi dibangun dengan cara yang benar sejak awal** kalau biayanya kecil: keamanan data, cara kerja (workflow),
  dan struktur data dibuat sehingga nanti *bisa* dibagikan tanpa harus membangun ulang.
- Hal yang **hanya** perlu kalau dibagikan (kebijakan privasi, onboarding untuk orang lain, Play Store, dll.)
  ditunda sampai benar-benar ingin dibagikan.
- **Langkah kecil.** Satu langkah selesai dan dicoba dulu, baru lanjut.
- **Gratis.** Tidak ada biaya kecuali pengguna memutuskan sendiri (mis. domain atau Play Store).

## Posisi sekarang

| Sudah ada | Keterangan |
|---|---|
| ✅ Online | https://marchimo.github.io/tracker-olahraga/ (GitHub Pages, otomatis dari branch `main`) |
| ✅ Bisa di-install di HP & jalan offline | PWA |
| ✅ Login tampilan | Belum akun sungguhan |
| ✅ Ekspor / impor data | Cadangan manual |
| ⚠️ Data per browser | Ganti browser/HP = data beda. Ini yang diselesaikan di Fase 2 |

## Cara kerja (workflow)

```
Ide / permintaan pengguna
  → Claude kerjakan di branch baru (bukan langsung di main)
  → Uji dengan data contoh: tidak ada error, total XP tidak berubah tanpa sengaja
  → Pengguna review (di komputer, dan di HP kalau perlu)
  → Setuju → gabung ke main → otomatis online ±1 menit
  → Catat di "Riwayat versi" di bawah
  → Ada masalah → kembali ke versi sebelumnya
```

- **`main`** = versi yang dipakai sehari-hari. Hanya berubah setelah direview.
- **Branch fitur** (mis. `fitur-akun`) = meja kerja. Kalau gagal, dibuang tanpa merusak apa pun.
- **Data contoh** dipakai untuk menguji. Data asli tidak pernah disentuh selama pengembangan.
- **Jangan edit langsung di GitHub.** Bisa, tapi perubahan langsung dipakai tanpa diuji.
- **Ubah tampilan / tambah fitur ≠ ubah database.** Database hanya menyimpan dokumen `log` (JSON) per akun.
  Mengubah UI tidak menyentuh database sama sekali. Menambah jenis data baru (mis. berat badan harian) cukup
  menambah field di JSON — tabelnya tidak perlu diubah. Database baru perlu diubah hanya untuk hal besar
  (mis. berbagi data antar pengguna); saat itu dibuat proyek Supabase uji terpisah dulu.
- **Uji tidak pernah memakai akun asli** kecuali pengguna mengizinkan: pakai server palsu (`stub.js`) atau akun uji.

## Peta jalan

### Fase 1 — Fondasi ✅ (sebagian besar selesai)
- [x] Cadangan v2.5 di git
- [x] Login tampilan, ekspor/impor, PWA
- [x] Hapus bagian air minum
- [x] Online di GitHub Pages
- [x] Nomor versi tampil di aplikasi (Pengaturan) + riwayat versi di file ini

### Fase 2 — Akun & database sungguhan ✅ selesai
Tujuan: login di HP/browser mana pun, datanya sama.

Layanan: **Supabase** (gratis; login + database Postgres). Login: **email + password** (paling simpel untuk pribadi;
login Google bisa ditambah belakangan).

Langkah kecil:
1. [x] Pengguna membuat akun Supabase (bisa login pakai GitHub) dan satu proyek. Claude memandu.
2. [x] Siapkan tabel data + aturan keamanan (setiap akun hanya bisa membaca/mengubah datanya sendiri).
3. [x] Di branch `fitur-akun`: layar login tampilan diganti login sungguhan (daftar, masuk, keluar).
       Pengguna sudah membuat akun aslinya & berhasil masuk (uji lokal).
       Keputusan: pakai library Supabase dari CDN (versi dikunci 2.50.0). "Lupa password" ditunda.
4. [x] Sinkron data: tersimpan di server, tetap bisa dipakai offline, otomatis tersinkron saat online.
       Data yang sudah ada di browser dipindah ke akun saat pertama login.
       Lolos 7 skenario uji dengan server palsu + uji tulis/baca ke Supabase sungguhan (akun pengguna, lalu dikosongkan lagi).
5. [x] Pengguna review → gabung ke `main` → online (v2.7).
6. [x] Pindahkan data asli dari artifact claude.ai ke akun pengguna (11 hari, 2.279 XP, Level 7).
7. [x] Artifact claude.ai dipensiunkan (6 Des 2026): tidak dipakai lagi untuk mencatat.

Yang perlu diketahui:
- Kunci "anon" Supabase memang boleh terlihat di kode publik. Keamanannya dijaga oleh aturan di langkah 2.
- Proyek Supabase gratis "tidur" kalau 1 minggu tidak dipakai. Dengan pemakaian harian ini tidak masalah;
  kalau terjadi, cukup dibangunkan dari dashboard Supabase.
- Format data `log` tetap sama, jadi XP dan level tidak berubah.

### Fase 3 — Fitur pribadi tambahan ⬅️ **SEKARANG** (urutan ditentukan pengguna)
**Ide 1 — Program latihan bisa diedit** ✅ selesai di v2.8
- Menu Pengaturan ala aplikasi umum: Profil, Akun, Program latihan, Data.
- Jadwal mingguan & daftar latihan bisa diedit satu per satu atau impor/ekspor JSON.
- XP latihan: diisi bebas oleh pengguna, dengan bantuan hitung **XP = durasi (menit) × RPE (1–10) ÷ 2**
  (session-RPE; terkalibrasi dengan XP jadwal lama). Tanpa batas maksimal untuk sementara. ✅ disepakati
  Bantu hitung punya 2 cara: **Durasi** (menit) atau **Set & rep** (durasi diperkirakan = set × rep × detik per rep
  + istirahat di antara set; detik per rep bawaan 3). ✅ disepakati
- Riwayat & XP hari lama tidak boleh ikut berubah: perubahan jadwal **berlaku mulai hari ini**. ✅ disepakati
  Rancangan teknis: jadwal disimpan berversi (`from` tanggal); latihan yang sudah dipakai tidak diubah XP/ototnya —
  mengubah XP/otot membuat latihan versi baru. Disimpan sebagai field baru di dokumen `log` (`prune()` harus ikut menyimpannya).
- Nanti: tantangan berisi latihan dasar sebagai patokan (benchmark) kemampuan.

**Profil (v2.9)** ✅ selesai: nama, jenis kelamin, tanggal lahir, tinggi, target berat,
riwayat berat (tanpa XP), BMI (kategori Kemenkes), pengingat "hari menimbang" tiap 7 hari.

**Ide 2 — Menu Diet** ✅ v3.0 versi desktop selesai (tampilan HP menyusul)
- Dua menu utama: Latihan (tampilan sekarang) dan Diet. Anatomi tetap ada.
- Kalkulator BMI & kebutuhan kalori harian (pakai tinggi & berat dari Profil; berat bisa diperbarui berkala).
- Input kalori makan 1–3 + snack (bisa lebih dari satu), protein opsional, air minum (field baru, bukan `water` lama). Tanpa XP.
- Target otomatis (Mifflin-St Jeor × aktivitas ± tujuan), tanpa kolom target sendiri. Anatomi = "gelas kalori":
  terisi dari kaki, penuh = TDEE, garis = target. Hari puasa tanpa label khusus.
- Nanti (tampilan HP, sudah disepakati urutannya): Latihan = HUD → Quest → Push-up → Anatomi → sisanya;
  Diet = Catatan makan → Air → Target → Minggu ini → Anatomi.

Lainnya:
- Tampilan HP: quest di atas gambar anatomi (urutan disepakati, lihat Ide 2)
- Halaman progres: grafik XP per minggu, berat badan
- Pengaturan: target push-up, jadwal mingguan, quest sendiri
- Pengingat harian
- Tempat uji untuk HP (link uji per branch via Vercel) + database uji terpisah, kalau mulai sering berubah

### Fase 4 — Kalau suatu saat ingin dibagikan (ditunda)
- Onboarding untuk pengguna baru, kebijakan privasi, hapus akun
- Pemantauan error
- Opsional berbayar: domain sendiri, Play Store

## Pembagian peran
- **Pengguna (pemilik):** ide & prioritas, review, uji di HP, membuat akun layanan (GitHub, Supabase), menyetujui rilis.
- **Claude:** menulis kode, menguji, menjaga data aman, mengunggah, memperbarui file ini.

## Riwayat versi
| Versi | Tanggal | Perubahan |
|---|---|---|
| v2.5 | — | Versi awal dari artifact claude.ai |
| v2.6 | 5 Des 2026 | Login tampilan, ekspor/impor data, bisa di-install (PWA), bagian air minum dihapus, online di GitHub Pages |
| v2.7 | 5 Des 2026 | Akun sungguhan (Supabase, email + password), data tersinkron ke akun & sama di semua perangkat, tetap jalan offline, mode tanpa akun |
| v2.8 | 5 Des 2026 | Menu Pengaturan (Akun, Program latihan, Data); jadwal & latihan bisa diedit (berlaku mulai hari ini, XP lama tetap); Bantu hitung XP (durasi atau set & rep × RPE); impor/ekspor program JSON; nomor versi tampil |
| v2.9 | 6 Des 2026 | Profil (data diri, riwayat berat, BMI kategori Kemenkes, target), pengingat "hari menimbang" tiap 7 hari, favicon di tab browser |
| v3.0 | 6 Des 2026 | Menu Diet (desktop): target kalori otomatis dari Profil, catatan makan 1–3 + snack + protein opsional, air minum, anatomi "gelas kalori", ringkasan minggu; tanpa XP |
| v3.1 | 7 Des 2026 | Tabungan cheat meal di menu Diet: selisih target − dimakan dijumlah Senin–Minggu (lewat target mengurangi), batas minimal/maksimal bisa diatur, tombol "Jadikan cheat meal" menaikkan batas hari itu; tanpa XP |
