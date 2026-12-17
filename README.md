# Amelia Laundry

Website layanan laundry untuk tugas proyek **Pemrograman Web 1**.

## Identitas
- Nama: **[SOPA AMELIA]**
- NIM: **[241091700380]**
- Nomor absensi: **24**
- Tema proyek: **Website Layanan Laundry**

## Deskripsi dan tujuan
Amelia Laundry membantu pelanggan melihat jenis layanan, daftar harga, dan estimasi pengerjaan, lalu memesan jemput cucian lewat formulir online. Tujuannya mempermudah pelanggan memutuskan dan memesan tanpa harus bertanya satu per satu lewat chat.

## Fitur utama
- Halaman lengkap: hero, keunggulan, layanan, tabel harga, cara memesan, formulir, daftar pesanan, testimoni, FAQ, dan kontak.
- HTML semantik (`header`, `nav`, `main`, `section`, `article`, `fieldset`, `footer`) dan tampilan responsif untuk komputer dan smartphone.
- Daftar layanan dan tabel harga dimuat lewat **AJAX** dari `data/layanan.json`, dengan filter kategori.
- **Satu pesanan bisa berisi banyak layanan**: pilih layanan dan jumlah, klik Tambah layanan (atau Tambah ke pesanan pada kartu), hapus item sebelum dikirim.
- Pilihan layanan ditampilkan langsung sebagai daftar (harga dan estimasi terlihat tanpa perlu klik dropdown).
- **Ulasan pelanggan**: pengunjung menulis ulasan sendiri (nama, rating, komentar) dengan validasi, disimpan di `localStorage`.
- **Teks berjalan** yang menempel di bagian bawah layar (`position: fixed`, CSS animation, berhenti saat disorot kursor).
- Estimasi biaya dan waktu selesai (mengikuti layanan terlama) berubah langsung saat item bertambah.
- Validasi formulir (nama, telepon Indonesia, email, tanggal, alamat, minimal satu layanan) dengan pesan error spesifik dan notifikasi sukses.
- **Cetak struk**: struk muncul otomatis setelah pesanan terkirim dan bisa dicetak ulang kapan saja dari tabel pesanan (tombol Cetak struk, memakai `window.print()` dan CSS `@media print`).
- Tabel pesanan dengan total biaya dan tombol hapus. Data tersimpan di `localStorage`.

## Teknologi
HTML5, CSS3 (grid, flexbox, media query), JavaScript, jQuery 3.7.1 (CDN), AJAX (`$.getJSON`).

## Struktur folder
```
laundry/
├── index.html
├── README.md
├── css/style.css
├── js/app.js          # validasi, array, perulangan, DOM, event handling
├── js/interaksi.js    # jQuery: selector, efek, event, AJAX
├── data/layanan.json  # sumber data AJAX
├── images/            # tempat screenshot

## Cara menjalankan
AJAX tidak berjalan jika `index.html` dibuka langsung (`file://`), jadi gunakan server lokal:
1. Buka terminal di folder proyek.
2. Jalankan `python -m http.server 8000` (atau ekstensi **Live Server** di VS Code).
3. Buka `http://localhost:8000`.

## Tautan
- Website: **[(https://sopaameliaa-web.github.io/UAS-WEBSITE-LAYANAN-LAUNDRY/)]**
- Video tutorial: **[https://drive.google.com/drive/folders/1sH8dNNzXy-RRBicMnPIjxN1BdZjp2xYc?usp=sharing]**

## Screenshot
```
![Tampilan desktop](images/desktop)
![Tampilan smartphone](images/smartphone)
```
