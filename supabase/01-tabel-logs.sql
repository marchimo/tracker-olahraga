-- Tracker Olahraga: tabel data latihan + aturan keamanan.
-- Jalankan SEKALI di Supabase: SQL Editor -> New query -> tempel semua -> Run.
--
-- Satu baris per akun. Kolom `data` berisi dokumen `log` yang sama persis dengan
-- format aplikasi sekarang: { start: "YYYY-MM-DD", days: { ... } }

create table if not exists public.logs (
  user_id    uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

-- Aturan keamanan (Row Level Security): setiap akun hanya bisa
-- melihat dan mengubah barisnya sendiri. Tanpa login: tidak bisa apa-apa.
alter table public.logs enable row level security;

create policy "baca data sendiri" on public.logs
  for select to authenticated using (auth.uid() = user_id);

create policy "buat data sendiri" on public.logs
  for insert to authenticated with check (auth.uid() = user_id);

create policy "ubah data sendiri" on public.logs
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "hapus data sendiri" on public.logs
  for delete to authenticated using (auth.uid() = user_id);
