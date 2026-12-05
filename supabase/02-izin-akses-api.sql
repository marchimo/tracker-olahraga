-- Proyek Supabase baru tidak otomatis membuka tabel ke Data API.
-- Beri izin HANYA untuk pengguna yang sudah login (authenticated). Pengunjung tanpa login (anon): tidak ada izin.
-- Aturan keamanan di 01-tabel-logs.sql tetap berlaku: setiap akun hanya bisa menyentuh barisnya sendiri.
grant select, insert, update, delete on table public.logs to authenticated;
