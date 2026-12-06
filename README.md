# 🐾 Rumah Singgah

Platform adopsi hewan untuk shelter kecil. Pengunjung bisa menelusuri hewan yang menunggu rumah, melihat profil dan fotonya, lalu mengajukan adopsi lewat formulir tiga langkah. Admin shelter bisa menambah hewan baru dan mengubah status langsung dari browser.

Proyek akhir mata kuliah Desain Web. Dibangun dengan HTML, CSS, dan JavaScript murni, tanpa framework dan tanpa backend.

## Daftar isi

- [Fitur](#fitur)
- [Cara menjalankan](#cara-menjalankan)
- [Struktur proyek](#struktur-proyek)
- [Menambah data hewan](#menambah-data-hewan)
- [Penyimpanan data](#penyimpanan-data)
- [Aksesibilitas dan desain](#aksesibilitas-dan-desain)
- [Keterbatasan](#keterbatasan)
- [Dokumentasi lain](#dokumentasi-lain)
- [Lisensi](#lisensi)

## Fitur

- Beranda dengan tiga hewan yang sedang menunggu rumah dan penjelasan alur adopsi.
- Daftar hewan dengan pencarian nama, filter jenis, dan filter usia (Anak, Dewasa, Senior). Hewan yang sudah diadopsi tidak ditampilkan.
- Halaman detail berisi kepribadian, cerita, status, dan galeri tiga foto. Foto bisa diganti atau dihapus, dan status bisa diubah.
- Formulir adopsi tiga langkah (data diri, rumahmu, alasan) dengan validasi per langkah dan indikator progres.
- Tambah hewan baru, termasuk jenis baru dan unggah foto yang otomatis dikecilkan.
- Favorit dengan tombol hati pada setiap kartu.
- Mode gelap dan terang, pilihan tersimpan.
- Responsif, dengan menu hamburger di layar kecil.

## Cara menjalankan

Tidak perlu instalasi, build, atau server.

1. Jalankan XAMPP (Apache)
1. Ekstrak proyek ini di htdocs
1. Ketik localhost/[nama file]/index.html di browser.

Kalau ingin menjalankannya lewat server lokal, misalnya untuk menguji path relatif:

```bash
# Python 3
python -m http.server 8000

# atau Node.js
npx serve .
```

Lalu buka `http://localhost:8000`.

> Font Fredoka dan Nunito dimuat dari Google Fonts, jadi butuh internet untuk tampilan penuh. Tanpa internet, situs memakai font bawaan sistem.

## Struktur proyek

```
rumah-singgah/
├── index.html        Beranda
├── hewan.html        Daftar dan filter hewan
├── detail.html       Detail hewan (detail.html?id=...)
├── adopsi.html       Formulir adopsi 3 langkah (adopsi.html?id=...)
├── tambah.html       Formulir tambah hewan baru
├── tentang.html      Tentang shelter dan formulir kontak
├── css/
│   └── style.css     Seluruh gaya, termasuk tema gelap
├── js/
│   ├── data.js       Data awal hewan dan penggabungan dengan LocalStorage
│   └── main.js       Navigasi, kartu, filter, galeri, formulir
├── assets/
│   └── img/          Tempat foto hewan
└── docs/
    ├── PANDUAN-PENGGUNA.md
    └── DOKUMENTASI-TEKNIS.md
```

Header dan footer tidak ditulis di tiap halaman. Keduanya disisipkan oleh `js/main.js`, jadi menu cukup diubah di satu tempat.

## Menambah data hewan

Ada dua cara.

1. Lewat situs. Buka halaman Tambah Hewan, isi formulirnya, lalu simpan. Data masuk ke LocalStorage browser yang dipakai, sehingga hanya terlihat di browser itu.

2. Lewat kode. Isi array `DATA_AWAL` di `js/data.js`. Cara ini membuat data tampil untuk semua pengunjung.

```js
const DATA_AWAL = [
  {
    id: 1, // unik, angka
    nama: "Mochi",
    jenis: "Kucing", // bebas, jenis baru otomatis muncul di filter
    usia: "Anak", // Anak | Dewasa | Senior (dipakai filter)
    umur: "6 bulan", // teks yang ditampilkan
    emoji: "🐱", // ikon cadangan jika foto belum ada
    bg: "#FFE9A8", // warna latar kartu
    status: "Tersedia", // Tersedia | Dalam proses | Sudah diadopsi
    tags: ["Steril", "Ramah anak"],
    sifat: "Manja dan suka bermain.",
    cerita: "Ditemukan di dekat pasar saat masih bayi.",
    fotos: [
      "assets/img/mochi-1.jpg",
      "assets/img/mochi-2.jpg",
      "assets/img/mochi-3.jpg",
    ],
  },
];
```

Bidang `fotos` boleh dikosongkan. Untuk satu foto saja, pakai `foto: "assets/img/mochi.jpg"`. Simpan file gambarnya di `assets/img/`.

> `DATA_AWAL` saat ini kosong, jadi beranda dan daftar hewan tampil kosong sampai ada data yang ditambahkan.

## Penyimpanan data

Semua data pengguna disimpan di LocalStorage browser, bukan di server.

| Kunci         | Isi                                               |
| ------------- | ------------------------------------------------- |
| `hewanBaru`   | Hewan yang ditambahkan lewat halaman Tambah Hewan |
| `fotoHewan`   | Foto yang diganti atau dihapus, per ID hewan      |
| `statusHewan` | Status terbaru tiap hewan                         |
| `fav`         | Daftar ID hewan favorit                           |
| `adopsi`      | Pengajuan adopsi yang dikirim                     |
| `tema`        | `light` atau `dark`                               |

Untuk mengosongkan semuanya, buka DevTools, tab Application, lalu Local Storage, dan hapus kunci di atas. Atau jalankan `localStorage.clear()` di console.

## Aksesibilitas dan desain

- Elemen HTML semantik (`header`, `nav`, `main`, `section`, `article`, `fieldset`).
- Label teks untuk tombol ikon (`aria-label`), `aria-current` pada menu aktif, `aria-expanded` pada menu hamburger.
- Pesan galat formulir memakai `role="alert"` dan jumlah hasil pencarian memakai `aria-live`.
- Warna disusun lewat variabel CSS, dengan palet terpisah untuk mode gelap.
- Tata letak memakai grid dan `clamp()` agar menyesuaikan lebar layar.

## Keterbatasan

Karena tidak ada backend, ada batasan yang perlu diketahui:

- Pengajuan adopsi dan pesan kontak tidak terkirim ke siapa pun. Pengajuan hanya tersimpan di browser pengunjung, dan formulir kontak hanya menampilkan pesan sukses.
- Data tambahan, foto, dan status hanya terlihat di browser yang sama.
- Siapa pun bisa mengubah status hewan dari halaman detail, karena belum ada login admin.
- Foto disimpan sebagai data URL di LocalStorage yang kuotanya sekitar 5 MB.
- Tombol favorit sudah menyimpan pilihan, tetapi belum ada halaman untuk melihat daftarnya.

Daftar lengkap beserta saran perbaikan ada di [docs/DOKUMENTASI-TEKNIS.md](docs/DOKUMENTASI-TEKNIS.md#catatan-dan-saran-perbaikan).

## Dokumentasi lain

- [Panduan pengguna](docs/PANDUAN-PENGGUNA.md): cara memakai situs sebagai pengadopsi dan sebagai pengelola.
- [Dokumentasi teknis](docs/DOKUMENTASI-TEKNIS.md): alur kerja kode, model data, dan catatan perbaikan.

## Lisensi

Dirilis di bawah [Lisensi MIT](LICENSE).
