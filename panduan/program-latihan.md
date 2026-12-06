# Peta JSON program latihan (untuk Impor JSON)

File ini menjelaskan format JSON yang diterima **Pengaturan → Program latihan → ⬆️ Impor JSON**.
Contoh lengkap (jadwal bawaan aplikasi): [`contoh-program.json`](contoh-program.json).

> Bisa juga dilampirkan ke chat Claude lain: *"Baca file ini, lalu buatkan program latihan 4 minggu untuk turun berat,
> alat: satu dumbel 9 kg, satu dumbel 3 kg, resistance band, lompat tali, pedal statis. Senin & Kamis ringan."*
> Lalu tempel hasil JSON-nya di kotak Impor.

---

## Bentuk umum

```json
{
  "app": "tracker-olahraga",
  "jenis": "program",
  "format": 1,
  "hari": {
    "senin": { "nama": "Full Body A", "ringan": false, "latihan": ["sq", "pushup_lutut", "move"] }
  },
  "latihan": {
    "pushup_lutut": { "nama": "Push-up lutut", "keterangan": "3×10–12", "xp": 20, "otot": ["chest", "triceps"] }
  }
}
```

`app`, `jenis`, `format`, dan `daftar_otot` hanya keterangan — boleh ada, boleh tidak.

## Bagian `hari`

Kunci hari: `senin`, `selasa`, `rabu`, `kamis`, `jumat`, `sabtu`, `minggu` (huruf kecil).

| Field | Wajib | Isi |
|---|---|---|
| `nama` | tidak | Nama hari, mis. `"Full Body A"` (maks 40 huruf). Kosong → `"Latihan"`. |
| `ringan` | tidak | `true` = hari ringan / puasa (ditandai 🌙). Bawaan `false`. |
| `latihan` | **ya** | Daftar **ID latihan** berurutan. Boleh kosong `[]` = hari istirahat. |

- **Hari yang tidak ditulis tidak berubah.** Jadi untuk mengganti Rabu saja, cukup tulis `"rabu"`.
- ID yang sama ditulis dua kali di satu hari → otomatis dihitung sekali.
- **"Hari sempurna" (+50 XP)** = semua latihan di hari itu dicentang + target push-up tercapai.

## Bagian `latihan`

Kunci = **ID latihan**: huruf, angka, `-`, `_`, tanpa spasi, maks 40 karakter (mis. `pushup_lutut`, `plank-60`).

| Field | Wajib | Isi |
|---|---|---|
| `nama` | **ya** | Nama yang tampil di quest (maks 80 huruf). |
| `keterangan` | tidak | Set/rep/durasi, mis. `"3×10–12"` (maks 120 huruf). |
| `xp` | **ya** | Bilangan bulat ≥ 1. |
| `otot` | **ya** | Minimal satu. Pakai ID atau nama Indonesia dari tabel di bawah. |

**ID latihan bawaan** boleh langsung dipakai di `hari` tanpa ditulis di `latihan`:
`pedal10` `pedal15` `pedal20` `stretch` `sq` `row` `bridge` `plank` `dead` `rdl` `ohp` `pull` `lunge` `rope` `walk` `move`
(isi lengkapnya ada di `contoh-program.json`).

Kalau latihan bawaan ditulis ulang di `latihan`:
- hanya `nama`/`keterangan` berubah → namanya ikut berubah, XP sama;
- `xp`/`otot` berubah → aplikasi otomatis membuat **versi baru**, jadi XP hari-hari lama **tidak** ikut berubah.

**Tidak bisa dimasukkan ke jadwal:** ID quest Mading (`grip`, `plankc`, `curl`, `ohext`, `wallsit`, `gym`, `run`,
`walkk`, `bike`, `pedalx`, `ropex`, `burpee`, `other`) — itu tetap di Mading Quest. Kalau dipakai sebagai ID latihan
baru, aplikasi otomatis memberi ID lain.

## Daftar otot

| ID | Nama (boleh dipakai juga) |
|---|---|
| `chest` | Dada |
| `shoulders` | Bahu |
| `biceps` | Bisep |
| `triceps` | Trisep |
| `forearms` | Lengan bawah |
| `core` | Perut / core (atau `perut`) |
| `back` | Punggung |
| `glutes` | Bokong |
| `quads` | Paha depan |
| `hamstrings` | Paha belakang |
| `calves` | Betis |
| `cardio` | Kardio |

XP latihan dibagi rata ke semua otot yang ditulis (masuk ke level masing-masing otot di peta anatomi).

## Patokan XP

**XP = durasi (menit) × RPE ÷ 2**, dibulatkan. RPE = seberapa berat terasa (1–10), rata-rata seluruh set.

- Latihan set & rep: durasi ≈ set × rep × 3 detik + istirahat di antara set.
  Contoh push-up 3×12, istirahat 90 dtk, RPE 7 → ±4,8 menit → **±17 XP**.
- Kardio/durasi: pedal 20 menit RPE 3 → **30 XP**.

| RPE | Rasanya |
|---|---|
| 1–2 | Sangat ringan, bisa ngobrol santai |
| 3–4 | Ringan, mulai berkeringat |
| 5–6 | Sedang, bicara mulai sulit |
| 7 | Berat, masih kuat 2–3 rep lagi |
| 8–9 | Sangat berat, sisa 1–2 rep |
| 10 | Maksimal |

Sebagai perbandingan, latihan bawaan bernilai 10–35 XP.

## Apa yang terjadi saat impor

1. Aplikasi memeriksa isi file. Kalau ada yang salah, muncul pesan yang menyebut bagian mana (mis. otot tidak dikenali).
2. Tampil pratinjau per hari: nama, jumlah latihan, total XP.
3. Tekan **"Ya, pakai mulai hari ini"** → jadwal baru berlaku **mulai hari ini**. Riwayat dan XP hari-hari sebelumnya tidak berubah.
4. Mau kembali ke jadwal sebelumnya? Ekspor dulu sebelum impor (⬇️ Ekspor JSON), lalu impor file itu lagi kapan saja.
