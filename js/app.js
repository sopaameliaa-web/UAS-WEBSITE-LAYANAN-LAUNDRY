"use strict";
/* Logika utama (JavaScript murni): data, keranjang multi-layanan, validasi, render tabel. */
const KUNCI = "amelia-laundry-pesanan";
let layanan = [];
let pesanan = [];
let keranjang = [];

const el = (id) => document.getElementById(id);
const rupiah = (n) => "Rp" + Number(n).toLocaleString("id-ID");

function cariLayanan(id) {
  let hasil = null;
  for (let i = 0; i < layanan.length; i++) {
    if (layanan[i].id === id) { hasil = layanan[i]; break; }
  }
  return hasil;
}

function muatData() {
  try { pesanan = JSON.parse(localStorage.getItem(KUNCI)) || []; } catch (e) { pesanan = []; }
}
function simpanData() {
  try { localStorage.setItem(KUNCI, JSON.stringify(pesanan)); } catch (e) { /* abaikan */ }
}
function notif(teks, jenis) {
  document.dispatchEvent(new CustomEvent("notif", { detail: { teks, jenis } }));
}

function hitungTotal(items) {
  let total = 0;
  for (const it of items) {
    const l = cariLayanan(it.id);
    if (!l) continue;
    total += l.harga * it.jumlah;
  }
  return total;
}
function estimasiJam(items) {
  let maks = 0;
  for (const it of items) {
    const l = cariLayanan(it.id);
    if (l && l.jam > maks) maks = l.jam;
  }
  return maks;
}
function teksJam(jam) {
  if (!jam) return "-";
  return jam < 24 ? jam + " jam" : Math.ceil(jam / 24) + " hari";
}

function setLayanan(data) {
  layanan = data;
  const wadah = el("pilih-layanan");
  wadah.innerHTML = "";
  data.forEach((l) => {
    const lb = document.createElement("label");
    lb.className = "opsi";
    const r = document.createElement("input");
    r.type = "radio";
    r.name = "layanan";
    r.value = l.id;
    const nm = document.createElement("span");
    nm.className = "o-nama";
    nm.textContent = l.icon + " " + l.nama;
    const hg = document.createElement("span");
    hg.className = "o-harga";
    hg.textContent = rupiah(l.harga) + " / " + l.satuan + " | selesai " + l.estimasi;
    lb.append(r, nm, hg);
    wadah.appendChild(lb);
  });
  renderKeranjang();
  tampilkan();
}

function tambahLayanan(id, jumlah) {
  const l = cariLayanan(id);
  if (!l) { el("err-keranjang").textContent = "Pilih layanan terlebih dahulu."; return false; }
  if (isNaN(jumlah) || jumlah <= 0) { el("err-keranjang").textContent = "Jumlah harus lebih dari 0."; return false; }
  if (jumlah > 100) { el("err-keranjang").textContent = "Maksimal 100 per layanan. Hubungi kami untuk jumlah lebih besar."; return false; }
  el("err-keranjang").textContent = "";
  let ada = false;
  for (const item of keranjang) {
    if (item.id === id) { item.jumlah += jumlah; ada = true; break; }
  }
  if (!ada) keranjang.push({ id, jumlah });
  renderKeranjang();
  return true;
}

function hapusItem(id) {
  keranjang = keranjang.filter((i) => i.id !== id);
  renderKeranjang();
}

function renderKeranjang() {
  const ul = el("keranjang");
  ul.innerHTML = "";
  if (keranjang.length === 0) {
    const li = document.createElement("li");
    li.className = "kosong";
    li.textContent = "Belum ada layanan dipilih. Pilih layanan lalu klik Tambah layanan.";
    ul.appendChild(li);
  }
  for (const it of keranjang) {
    const l = cariLayanan(it.id);
    if (!l) continue;
    const li = document.createElement("li");
    const teks = document.createElement("span");
    teks.textContent = l.nama + ": " + it.jumlah + " " + l.satuan + " = " + rupiah(l.harga * it.jumlah);
    const tombol = document.createElement("button");
    tombol.type = "button";
    tombol.className = "hapus hapus-item";
    tombol.dataset.id = it.id;
    tombol.textContent = "Hapus";
    tombol.setAttribute("aria-label", "Hapus " + l.nama + " dari pesanan");
    li.append(teks, tombol);
    ul.appendChild(li);
  }
  el("est-hari").textContent = teksJam(estimasiJam(keranjang));
  el("est-biaya").textContent = rupiah(hitungTotal(keranjang));
}

function validasi() {
  const galat = {};
  const nama = el("nama").value.trim();
  const telepon = el("telepon").value.trim();
  const email = el("email").value.trim();
  const alamat = el("alamat").value.trim();
  const tanggal = el("tanggal").value;

  if (keranjang.length === 0) galat.keranjang = "Tambahkan minimal satu layanan dengan tombol Tambah layanan.";

  if (nama === "") galat.nama = "Nama wajib diisi.";
  else if (nama.length < 3) galat.nama = "Nama minimal 3 karakter.";

  if (telepon === "") galat.telepon = "Nomor telepon wajib diisi.";
  else if (!/^(\+62|62|0)8[1-9][0-9]{7,10}$/.test(telepon))
    galat.telepon = "Gunakan nomor seluler Indonesia, contoh 08123456789.";

  if (email === "") galat.email = "Email wajib diisi.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
    galat.email = "Format email belum benar, contoh nama@email.com.";

  if (tanggal === "") galat.tanggal = "Pilih tanggal jemput.";
  else if (tanggal < el("tanggal").min) galat.tanggal = "Tanggal jemput tidak boleh sebelum hari ini.";

  if (alamat === "") galat.alamat = "Alamat jemput wajib diisi.";
  else if (alamat.length < 8) galat.alamat = "Alamat terlalu singkat. Tulis jalan dan nomor rumah.";

  return galat;
}

function tampilkanGalat(galat) {
  ["nama", "telepon", "email", "tanggal", "alamat"].forEach((k) => {
    el("err-" + k).textContent = galat[k] || "";
    el(k).classList.toggle("invalid", Boolean(galat[k]));
  });
  el("err-keranjang").textContent = galat.keranjang || "";
}

function tampilkan() {
  const tbody = el("isi-tabel");
  tbody.innerHTML = "";
  let total = 0;

  if (pesanan.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.className = "kosong";
    td.textContent = "Belum ada pesanan. Isi formulir di atas untuk membuat pesanan pertama.";
    tr.appendChild(td);
    tbody.appendChild(tr);
  }

  for (const p of pesanan) {
    const biaya = hitungTotal(p.items);
    total += biaya;
    const ringkasan = [];
    for (const it of p.items) {
      const l = cariLayanan(it.id);
      if (!l) continue;
      ringkasan.push(l.nama + " " + it.jumlah + " " + l.satuan);
    }
    const tr = document.createElement("tr");
    tr.dataset.id = p.id;
    [p.nama, ringkasan.join(", "), p.tanggal, rupiah(biaya)].forEach((teks) => {
      const td = document.createElement("td");
      td.textContent = teks;
      tr.appendChild(td);
    });
    const aksi = document.createElement("td");
    const tombol = document.createElement("button");
    tombol.type = "button";
    tombol.className = "hapus";
    tombol.textContent = "Hapus";
    tombol.setAttribute("aria-label", "Hapus pesanan " + p.nama);
    const cetak = document.createElement("button");
    cetak.type = "button";
    cetak.className = "struk-btn";
    cetak.textContent = "Cetak struk";
    cetak.setAttribute("aria-label", "Lihat dan cetak struk pesanan " + p.nama);
    aksi.className = "sel-aksi";
    aksi.append(cetak, tombol);
    tr.appendChild(aksi);
    tbody.appendChild(tr);
  }
  el("jumlah-pesanan").textContent = pesanan.length;
  el("total-biaya").textContent = rupiah(total);
}

function hapus(id) {
  pesanan = pesanan.filter((p) => String(p.id) !== String(id));
  simpanData();
  tampilkan();
  notif("Pesanan dihapus.", "ok");
}

function kirim(e) {
  e.preventDefault();
  const galat = validasi();
  tampilkanGalat(galat);
  if (Object.keys(galat).length > 0) {
    notif("Pesanan belum terkirim. Periksa bagian yang ditandai merah.", "gagal");
    const pertama = document.querySelector(".invalid");
    if (pertama) pertama.focus();
    return;
  }
  pesanan.push({
    id: Date.now(),
    dibuat: new Date().toISOString(),
    nama: el("nama").value.trim(),
    telepon: el("telepon").value.trim(),
    email: el("email").value.trim(),
    alamat: el("alamat").value.trim(),
    tanggal: el("tanggal").value,
    catatan: el("catatan").value.trim(),
    items: keranjang.map((i) => ({ id: i.id, jumlah: i.jumlah }))
  });
  simpanData();
  keranjang = [];
  el("form-pesan").reset();
  renderKeranjang();
  tampilkan();
  notif("Pesanan terkirim. Struk siap dicetak.", "ok");
  lihatStruk(pesanan[pesanan.length - 1].id);
}

function pilihanLayanan() {
  const r = document.querySelector('input[name="layanan"]:checked');
  return r ? r.value : "";
}
function kosongkanPilihan() {
  const r = document.querySelector('input[name="layanan"]:checked');
  if (r) r.checked = false;
}

/* Ulasan pelanggan: ditulis pengunjung sendiri, disimpan di localStorage. */
const KUNCI_ULASAN = "amelia-laundry-ulasan";
let ulasan = [];
function muatUlasan() {
  try { ulasan = JSON.parse(localStorage.getItem(KUNCI_ULASAN)) || []; } catch (e) { ulasan = []; }
}
function tampilkanUlasan() {
  const w = el("daftar-ulasan");
  w.innerHTML = "";
  if (ulasan.length === 0) {
    const p = document.createElement("p");
    p.className = "kosong";
    p.textContent = "Belum ada ulasan. Jadilah yang pertama menulis ulasan di bawah.";
    w.appendChild(p);
    return;
  }
  for (let i = ulasan.length - 1; i >= 0; i--) { // terbaru di atas
    const u = ulasan[i];
    const a = document.createElement("article");
    a.className = "info";
    const bintang = document.createElement("p");
    bintang.className = "bintang";
    bintang.setAttribute("aria-label", "Rating " + u.rating + " dari 5");
    bintang.textContent = "\u2605".repeat(u.rating) + "\u2606".repeat(5 - u.rating);
    const isi = document.createElement("p");
    isi.textContent = "\u201C" + u.komentar + "\u201D";
    const oleh = document.createElement("strong");
    oleh.textContent = u.nama;
    const tgl = document.createElement("small");
    tgl.textContent = new Date(u.id).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
    a.append(bintang, isi, oleh, document.createElement("br"), tgl);
    w.appendChild(a);
  }
}
function kirimUlasan(e) {
  e.preventDefault();
  const nama = el("u-nama").value.trim();
  const rating = parseInt(el("u-rating").value, 10);
  const komentar = el("u-komentar").value.trim();
  const galat = {};
  if (nama.length < 3) galat.nama = "Nama minimal 3 karakter.";
  if (isNaN(rating)) galat.rating = "Pilih rating.";
  if (komentar.length < 10) galat.komentar = "Ulasan minimal 10 karakter.";
  ["nama", "rating", "komentar"].forEach((k) => {
    el("err-u-" + k).textContent = galat[k] || "";
    el("u-" + k).classList.toggle("invalid", Boolean(galat[k]));
  });
  if (Object.keys(galat).length > 0) { notif("Ulasan belum terkirim. Periksa kolom yang ditandai.", "gagal"); return; }
  ulasan.push({ id: Date.now(), nama, rating, komentar });
  try { localStorage.setItem(KUNCI_ULASAN, JSON.stringify(ulasan)); } catch (err) { /* abaikan */ }
  el("form-ulasan").reset();
  tampilkanUlasan();
  notif("Terima kasih, ulasan Anda sudah tampil.", "ok");
}

/* Struk: dibuat dari data pesanan, dicetak lewat window.print() dengan CSS @media print. */
function barisStruk(kiri, kanan, tebal) {
  const d = document.createElement("div");
  d.className = "s-baris" + (tebal ? " tebal" : "");
  const a = document.createElement("span");
  const b = document.createElement("span");
  a.textContent = kiri;
  b.textContent = kanan;
  d.append(a, b);
  return d;
}
function teksStruk(teks, kelas) {
  const d = document.createElement("div");
  d.className = kelas;
  d.textContent = teks;
  return d;
}

function lihatStruk(id) {
  let p = null;
  for (const x of pesanan) {
    if (String(x.id) === String(id)) { p = x; break; }
  }
  if (!p) return;
  const area = el("struk-isi");
  area.innerHTML = "";
  area.appendChild(teksStruk("AMELIA LAUNDRY", "s-kepala tebal"));
  area.appendChild(teksStruk("Jl. Melati No. 24, Banten", "s-kepala"));
  area.appendChild(teksStruk("WA 0812-3456-7890", "s-kepala"));
  area.appendChild(document.createElement("hr"));
  area.appendChild(barisStruk("No. struk", "AL-" + String(p.id).slice(-6)));
  area.appendChild(barisStruk("Dibuat", new Date(p.dibuat || p.id).toLocaleString("id-ID")));
  area.appendChild(barisStruk("Pelanggan", p.nama));
  area.appendChild(barisStruk("Telepon", p.telepon));
  area.appendChild(barisStruk("Alamat", p.alamat || "-"));
  area.appendChild(barisStruk("Jemput", p.tanggal));
  area.appendChild(document.createElement("hr"));
  for (const it of p.items) {
    const l = cariLayanan(it.id);
    if (!l) continue;
    area.appendChild(teksStruk(l.nama, ""));
    area.appendChild(barisStruk("  " + it.jumlah + " " + l.satuan + " x " + rupiah(l.harga), rupiah(l.harga * it.jumlah)));
  }
  area.appendChild(document.createElement("hr"));
  area.appendChild(barisStruk("TOTAL", rupiah(hitungTotal(p.items)), true));
  area.appendChild(barisStruk("Estimasi", teksJam(estimasiJam(p.items)) + " setelah jemput"));
  area.appendChild(barisStruk("Bayar", "Saat cucian diantar"));
  if (p.catatan) area.appendChild(barisStruk("Catatan", p.catatan));
  area.appendChild(document.createElement("hr"));
  area.appendChild(teksStruk("Terima kasih. Simpan struk ini sebagai bukti pemesanan.", "s-tengah"));
  const dlg = el("dialog-struk");
  if (!dlg.open) dlg.showModal();
}

document.addEventListener("DOMContentLoaded", () => {
  el("tanggal").min = new Date().toISOString().split("T")[0];
  muatData();
  renderKeranjang();
  tampilkan();
  muatUlasan();
  tampilkanUlasan();
  el("form-ulasan").addEventListener("submit", kirimUlasan);
  el("form-pesan").addEventListener("submit", kirim);
  el("struk-cetak").addEventListener("click", () => window.print());
  el("struk-tutup").addEventListener("click", () => el("dialog-struk").close());
  el("pilih-layanan").addEventListener("change", () => {
    const l = cariLayanan(pilihanLayanan());
    el("satuan").textContent = l ? l.satuan : "kg";
  });
  el("btn-tambah").addEventListener("click", () => {
    if (tambahLayanan(pilihanLayanan(), parseFloat(el("jumlah").value))) {
      kosongkanPilihan();
      el("jumlah").value = 1;
      el("satuan").textContent = "kg";
    }
  });
  el("form-pesan").addEventListener("reset", () => {
    keranjang = [];
    tampilkanGalat({});
    renderKeranjang();
    el("satuan").textContent = "kg";
  });
});

window.Laundry = { setLayanan, hapus, tambahLayanan, hapusItem, lihatStruk };
