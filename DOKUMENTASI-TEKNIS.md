# Dokumentasi Teknis

## Gambaran umum

Situs statis multi-halaman. Tidak ada build step, dependensi, atau server. Setiap halaman memuat dua skrip yang sama:

```html
<script src="js/data.js"></script>
<script src="js/main.js"></script>
```

`data.js` menyiapkan array global `ANIMALS`, lalu `main.js` memakainya untuk merender halaman yang sedang dibuka.

## Alur data

```
DATA_AWAL (data.js)
   + hewanBaru   (LocalStorage)      → ANIMALS
   + fotoHewan   (LocalStorage)      → menimpa a.fotos per ID
   + statusHewan (LocalStorage)      → menimpa a.status per ID
```

Jadi `DATA_AWAL` tidak pernah diubah. Semua perubahan pengguna disimpan sebagai lapisan tambahan di LocalStorage dan digabung ulang setiap halaman dimuat.

Urutan prioritas foto: foto dari `fotoHewan`, lalu `fotos` pada data, lalu `foto` tunggal, lalu daftar kosong (yang menampilkan `emoji`).

## Model data hewan

| Bidang           | Tipe              | Keterangan                                            |
| ---------------- | ----------------- | ----------------------------------------------------- |
| `id`             | number            | Unik. Hewan dari formulir memakai `Date.now()`        |
| `nama`           | string            | Dipakai juga sebagai nilai pilihan di formulir adopsi |
| `jenis`          | string            | Bebas. Daftar jenis di filter dibuat dari data        |
| `usia`           | string            | `Anak`, `Dewasa`, atau `Senior`. Dipakai filter       |
| `umur`           | string            | Teks bebas, misalnya `6 bulan`                        |
| `emoji`          | string            | Ikon cadangan jika tidak ada foto                     |
| `bg`             | string            | Warna latar kartu dan foto utama                      |
| `status`         | string            | `Tersedia`, `Dalam proses`, `Sudah diadopsi`          |
| `tags`           | string[]          | Label singkat                                         |
| `sifat`          | string            | Deskripsi kepribadian                                 |
| `cerita`         | string            | Cerita singkat                                        |
| `fotos` / `foto` | string[] / string | Opsional                                              |

Pengajuan adopsi (`adopsi`) berisi `nama`, `email`, `hp`, `hewan`, `rumah`, `anak`, `alasan`, `setuju`, dan `tgl`.

## Isi `js/main.js`

| Bagian           | Fungsi                                                                             |
| ---------------- | ---------------------------------------------------------------------------------- |
| Utilitas         | `$`, `$$` (pemilih elemen) dan `LS` (pembungkus LocalStorage yang aman dari galat) |
| Kerangka halaman | Menyisipkan header, menu, tombol tema, tombol hamburger, dan footer                |
| Gambar           | `gambar()` memilih foto atau emoji, `kecilkan()` mengecilkan foto lewat canvas     |
| Kartu            | `card()` membuat kartu hewan, plus penanganan klik tombol favorit                  |
| Beranda          | Menampilkan tiga hewan berstatus Tersedia pertama (`#featured`)                    |
| Daftar           | Pencarian, filter jenis, dan filter usia (`#list`)                                 |
| Detail           | Galeri tiga foto, ganti dan hapus foto, ubah status (`#detail`)                    |
| Form adopsi      | Formulir bertahap dengan validasi per langkah (`#form`)                            |
| Tambah hewan     | Simpan hewan baru ke `hewanBaru` (`#tambah`)                                       |
| Kontak           | Validasi dan pesan sukses (`#kontak`)                                              |

Setiap bagian hanya berjalan jika elemen pemicunya ada di halaman (misalnya `if ($("#list"))`), sehingga satu file bisa dipakai semua halaman.

## Gaya (`css/style.css`)

- Warna dan font dideklarasikan sebagai variabel CSS di `:root`. Mode gelap menimpanya lewat selector `[data-theme="dark"]` pada elemen `html`.
- Tema diatur di `main.js` lewat `document.documentElement.dataset.theme`.

## Catatan dan saran perbaikan

Temuan saat membaca kode. Tidak ada yang mengubah file sumber.

### Perlu segera dicek

1. `DATA_AWAL` kosong di `js/data.js`, sehingga beranda dan daftar hewan tampil kosong pada instalasi baru. Isi dengan data contoh sebelum dikumpulkan atau didemokan.
2. Judul halaman tentang di `tentang.html` berbunyi `Tentang TITLE Kontak · Rumah Singgah`. Kata `TITLE` tampaknya sisa placeholder.
3. Kontak belum lengkap di `tentang.html`: email tertulis `halo@rumahsinggah.` tanpa domain, dan alamat hanya `Jl. Sendang agung, Sendang agung`.

### Bug kecil

4. Pesan galat checkbox kosong. Pada fungsi `valid()` di `main.js`, nama kolom diambil dari `firstChild.textContent` milik `label`. Untuk checkbox (`setuju`), anak pertamanya adalah `input`, sehingga pesan menjadi `Periksa kolom "": wajib diisi`. Perbaikan: ambil teks dari `label.textContent`, atau beri `data-label` pada tiap kolom.
5. Penetapan status ganda. Saat pengajuan dikirim, `setStatus(h.id, "Sudah diadopsi")` langsung ditimpa oleh `setStatus(h.id, "Dalam proses")`. Baris pertama tidak berguna dan sebaiknya dihapus.
6. Kegagalan simpan tidak terlihat. `LS.set` menelan galat, jadi jika kuota LocalStorage penuh (misalnya karena banyak foto), pengguna tidak diberi tahu. Pertimbangkan menampilkan pesan saat `setItem` gagal.

### Keterbatasan desain

7. Pengajuan adopsi dan pesan kontak tidak sampai ke pengelola. Untuk penggunaan nyata, perlu backend atau layanan formulir (misalnya Formspree) dan basis data.
8. Tidak ada autentikasi, sehingga siapa pun bisa mengubah status dan foto.
9. Foto disimpan sebagai data URL di LocalStorage. Alternatifnya, simpan file di `assets/img/` atau di penyimpanan server.
10. Favorit tersimpan tetapi belum punya halaman tampilan.
11. Header dan footer dibuat lewat JavaScript, jadi tanpa JavaScript halaman tidak punya navigasi.
12. Folder `assets/img/` masih kosong. Foto hanya muncul setelah diunggah atau diisi di `DATA_AWAL`.
