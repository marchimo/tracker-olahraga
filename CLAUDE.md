# Tracker Olahraga — Level Up

Aplikasi tracker olahraga bergaya game (EXP, level, anatomi otot) untuk penggunaan pribadi.
Satu file: `index.html` (HTML + CSS + JavaScript, tanpa build step, tanpa library luar).
Pengguna berbahasa Indonesia. Semua teks di aplikasi dan semua balasan pakai bahasa Indonesia.

**Repo ini publik di GitHub.** Info pribadi pengguna (data tubuh, link artifact, dll.) ada di `CLAUDE.local.md`
yang tidak diunggah. Jangan menyalin isinya ke file yang ikut di-commit, termasuk komentar di kode.

## Status
- Versi utama = situs GitHub Pages (lihat di bawah), data asli di akun Supabase pengguna.
- Artifact claude.ai lama (v2.5) **sudah pensiun** (6 Des 2026): tidak dipakai lagi untuk mencatat dan tidak diperbarui lagi.
- Commit pertama di repo ini = v2.5 apa adanya.

## Arah baru (disepakati Desember 2026): berjalan sendiri di luar artifact
Pengguna masih awam dan ingin jalur **paling simpel & gratis**. Rencana bertahap:
1. (selesai) Login tampilan saja + Ekspor/Impor data + PWA (bisa di-install di HP) + bagian air minum dihapus.
2. (selesai) Online di **GitHub Pages**: https://marchimo.github.io/tracker-olahraga/
   (repo publik github.com/marchimo/tracker-olahraga, branch `main`, folder root). Setiap `git push` ke `main`
   otomatis memperbarui situs dalam ±1 menit. Kalau `sw.js`/file cache berubah, naikkan nama `CACHE` di `sw.js`.
3. (selesai) Akun & database sungguhan pakai **Supabase** (gratis); dokumen `log` tetap formatnya.
4. Nanti: berbagi ke orang lain, opsional Play Store (bungkus PWA dengan Capacitor).

Tambahan sejak v2.5:
- Layar login **tampilan saja**: profil di localStorage `dt2:profile` = `{name, in}`. Tombol Google "segera hadir".
- Panel "Akun & data": Ekspor (unduh/salin JSON `{app, format:1, exportedAt, log}`), Impor (pratinjau dulu,
  lalu ganti data), cadangan otomatis sebelum impor di `dt2:backup` = `{at, log}`.
- PWA: `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`. `setupPWA()` hanya aktif kalau
  halaman dibuka langsung lewat http(s), bukan di dalam artifact. Aplikasinya sendiri tetap satu file `index.html`;
  file-file PWA itu hanya pelengkap untuk install.
- Bagian air minum dihapus dari tampilan atas permintaan pengguna. Field `water` tetap disimpan dan bonus XP air
  dari hari-hari lama tetap dihitung di `dayXP()`, supaya total XP tidak turun.

## Cara mencoba di komputer
Buka `index.html` langsung di browser. Di luar claude.ai, `window.claude` tidak ada, jadi aplikasi
otomatis memakai localStorage browser (status di pojok kiri atas: "Tersimpan di browser ini").
Itu data uji coba, bukan data asli pengguna. Untuk menguji PWA/service worker perlu server http lokal
(komputer ini tidak punya Python/Node; pakai server kecil PowerShell `HttpListener`).

## Aturan wajib (supaya data pengguna tidak hilang)
1. **Format data harus tetap kompatibel.** Dokumen `log` disimpan di `data/users/<id>` dengan bentuk:
   `{ start: "YYYY-MM-DD", days: { "YYYY-MM-DD": { done: {id: true}, pushups: n, water: n, steps: n, extra: {id: angka} } } }`
   - Field baru BOLEH ditambah.
   - Field lama, nama field, dan ID quest yang sudah ada (mis. `pedal10`, `sq`, `rdl`, `grip`, `curl`, `run`) JANGAN diubah atau dihapus.
     Kalau ID diganti, centang lama pengguna tidak terbaca lagi.
2. **Jangan ubah cara penyimpanan** (`initStore`, `readRef`, `save`, `prune`, kunci localStorage `'dt2:'`)
   kecuali pengguna memintanya secara eksplisit. `prune()` harus tetap menyimpan hari yang punya data di field baru.
3. Data dari database bisa datang dalam keadaan terkunci (read-only), jadi selalu `clone()` sebelum diubah.
4. Sebelum menyebut selesai: cek tidak ada error di console, dan bandingkan total XP sebelum/sesudah perubahan
   pada data contoh yang sama. Kalau aturan XP memang sengaja diubah, jelaskan ke pengguna.
5. Aplikasinya tetap satu file `index.html` (file PWA boleh jadi pelengkap). Jangan tambah dependensi luar kecuali pengguna setuju.
   Dependensi luar yang SUDAH disetujui: library Supabase `@supabase/supabase-js@2.50.0` dari jsDelivr (versi dikunci,
   di-cache oleh `sw.js`). Kalau versinya diganti: ubah `SB_LIB` di `index.html` dan naikkan nama `CACHE` di `sw.js`.

## Akun & database (Supabase)
- Proyek Supabase: `mpdufowwscpkmsvrzgsr` (region Tokyo, paket gratis). Kunci di `index.html` adalah kunci
  **publishable** (aman publik). JANGAN pernah menaruh secret/service_role key di repo.
- SQL yang sudah dijalankan ada di folder `supabase/` (urut nomor). Perubahan database baru = file SQL baru berikutnya.
- Tabel `public.logs` (user_id, data jsonb, updated_at), RLS aktif: setiap akun hanya baris miliknya.
  Izin Data API hanya untuk role `authenticated`; `anon` ditolak (sudah dicek).
- Login: email + password, konfirmasi email WAJIB (Site URL = alamat GitHub Pages; redirect lokal `http://localhost:8765/**`).
- Sinkron (`syncStart`, `pushRemote`, `syncNow`): salinan kerja tetap di `dt2:log`; `dt2:sync` = `{uid, dirty, at}`.
  Tidak pernah menimpa diam-diam: kalau perangkat & akun sama-sama berubah → layar "Ada dua versi data";
  versi yang tidak dipilih disimpan di `dt2:backup`. `save()` sekarang juga memanggil `markLocalChange()` + `pushRemote()`
  (perubahan `save()` ini disetujui pengguna untuk fitur sinkron).
- Menguji sinkron TANPA menyentuh akun asli: salin `index.html` ke folder uji + `stub.js` (server Supabase palsu di
  localStorage `FAKEDB`) dan sajikan di port lain (origin beda = localStorage terpisah).
- Mode tanpa akun (`PROFILE.mode = 'tamu'`) dan mode offline tetap harus jalan. Di artifact claude.ai/file lokal,
  Supabase tidak dimuat sama sekali.

## Alur kerja yang disepakati
- Fitur baru dicoba dulu, pengguna mereview, baru dijadikan versi utama.
- Pengguna lebih suka **ditanya dulu** sebelum Claude membangun sesuatu yang besar.
- Kalau pengguna bertanya "bisa ga …?", jawab pertanyaannya dulu; jangan langsung mengerjakan.
- Artifact claude.ai sudah pensiun: jangan memasang atau mengubah apa pun di sana.

## Program latihan bisa diedit (v2.8)
- Field baru `log.program = {quests:{id:{t,d,xp,m}}, sched:[{from:"YYYY-MM-DD", days:{0..6:{n,fast,q:[id]}}}]}`.
  `prune()` ikut menyimpannya. Tanpa `program` aplikasi memakai `SCH` + `'move'` seperti dulu.
- `schedDay(dow, date)` / `schedFor(date)` memilih versi jadwal terbaru yang `from <= date`; `questOf(id)` = `program.quests[id]` atau `Q[id]`.
- Simpan dari Pengaturan selalu membuat/mengganti versi `from = hari ini` → riwayat & XP hari lama tidak berubah.
- Latihan yang sudah dipakai sebelum hari ini (`questLocked`) tidak boleh berubah XP/otot di tempat: dibuat id baru
  (yang lama diberi `old:true`). Ganti nama/keterangan boleh di tempat.
- Impor/ekspor program memakai JSON berbahasa Indonesia (`hari`, `latihan`, `nama`, `ringan`, `keterangan`, `xp`, `otot`).

## Profil tubuh (v2.9)
- Field baru `log.body = {name, sex:'l'|'p', birth, height, target, weights:{"YYYY-MM-DD": kg}}`, ikut `prune()`,
  sinkron (`sameLog`/`isEmptyLog` memperhitungkannya) dan ekspor/impor (`checkBody`). Tidak memberi XP.
- BMI pakai kategori Kemenkes RI. Chip "⚖️ Hari menimbang" di HUD muncul kalau ≥ `WEIGH_EVERY` (7) hari sejak catatan terakhir.

## Menu Diet (v3.0)
- Menu atas Latihan/Diet = `S.mode` + class `body.diet` (`.train` / `.diet-only` disembunyikan bergantian).
- Per hari: `days[date].food = {m1:{k,p,n}, m2, m3, s:[{k,p,n}]}` (kkal, protein g, catatan) dan `days[date].drink` (gelas 250 ml).
  `prune()` menyimpan hari yang punya makan/minum. Field `water` lama TIDAK dipakai (masih memberi bonus XP). Diet tidak memberi XP.
- Target: `dietCalc(date)` = BMR Mifflin-St Jeor × aktivitas (`ACTS`) + tujuan (`GOALS`), batas bawah max(1500/1200, BMR).
  Tujuan & aktivitas di `log.body.goal` / `log.body.act`. Berat = catatan terakhir ≤ tanggal itu.
- Anatomi Diet (`buildDietSvg`/`renderDietLeft`): bentuk `SHAPES` jadi clipPath, terisi dari kaki; penuh = TDEE,
  garis putus-putus = target; hijau ≤ target, kuning ≤ TDEE, merah di atasnya.
- Tampilan HP (quest di atas anatomi, catatan makan di atas anatomi) BELUM dikerjakan — urutan sudah disepakati di RENCANA.

## Tabungan cheat meal (v3.1)
- Dihitung dari catatan makan, tidak disimpan: `cheatBank(date)` = tabungan pada AWAL hari itu (Senin s/d kemarin), tiap hari
  `target − kkal`, dijepit 0..maks; hari dengan kkal < setengah target dilewati. Mulai 0 tiap Senin, sisa tidak dibawa.
- Field baru: `days[date].cheat = true` (ikut `prune()`), `log.body.cheatMin` / `cheatMax` (bawaan 300 / 1000, dicek `checkBody`).
- `goalFor(date)` = target + tabungan di hari cheat meal; dipakai anatomi Diet, total makan, dan "Minggu ini" (sel ungu 🍔).

## Isi aplikasi
- Kiri: peta anatomi depan & belakang, 12 kelompok otot dengan level masing-masing.
- Kanan: HUD level/gelar/streak, quest harian sesuai jadwal mingguan (`SCH`), Mading Quest opsional (`BOARD`)
  + tantangan mingguan (`WEEKLY`), push-up harian (target naik per minggu, `PUSH`), langkah dari smartwatch
  (dianggap perkiraan, XP per tingkat `STEP_TIERS`), ringkasan minggu ini, panel Akun & data.
- XP total selalu dihitung ulang dari data (`totals()`), tidak disimpan.
- Isi latihan disesuaikan dengan kondisi & alat pengguna — lihat `CLAUDE.local.md`.

## Ide yang belum dikerjakan
- Di tampilan HP, pindahkan quest ke atas gambar anatomi.
- Nanti mungkin dibagikan ke orang lain lewat link.
