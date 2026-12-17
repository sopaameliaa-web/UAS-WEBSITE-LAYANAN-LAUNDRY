"use strict";
/* Interaksi jQuery dan AJAX. */
$(function () {
  const fmt = (n) => "Rp" + n.toLocaleString("id-ID");

  // AJAX: ambil data layanan dari JSON tanpa memuat ulang halaman
  $.getJSON("data/layanan.json")
    .done(function (data) {
      window.Laundry.setLayanan(data);
      renderKartu(data);
      renderHarga(data);
      $("#status-data").addClass("ok").text("Daftar layanan berhasil dimuat (" + data.length + " layanan).");
    })
    .fail(function () {
      $("#status-data").addClass("gagal")
        .text("Daftar layanan gagal dimuat. Jalankan lewat server lokal (lihat README) lalu muat ulang halaman.");
      $("#tabel-harga").html('<tr><td colspan="4" class="kosong">Harga belum bisa ditampilkan.</td></tr>');
    });

  function renderKartu(data) {
    const $wadah = $("#daftar-layanan").empty();
    $.each(data, function (_, l) {
      const $k = $("<article>").addClass("kartu").attr("data-kategori", l.kategori);
      $k.append($("<div>").addClass("ikon").text(l.icon));
      $k.append($("<h3>").text(l.nama));
      $k.append($("<p>").addClass("harga").text(fmt(l.harga) + " / " + l.satuan));
      $k.append($("<p>").addClass("est").html("Estimasi: <strong></strong>"));
      $k.find("strong").text(l.estimasi);
      $k.append($("<p>").text(l.deskripsi));
      $k.append($("<button>").attr({ type: "button", "data-id": l.id }).addClass("btn biru tambah").text("Tambah ke pesanan"));
      $wadah.append($k);
    });
  }

  function renderHarga(data) {
    const $tb = $("#tabel-harga").empty();
    $.each(data, function (_, l) {
      const $tr = $("<tr>");
      $tr.append($("<td>").text(l.icon + " " + l.nama));
      $tr.append($("<td>").text(fmt(l.harga)));
      $tr.append($("<td>").text(l.satuan));
      $tr.append($("<td>").text(l.estimasi));
      $tb.append($tr);
    });
  }

  // .on() untuk elemen dinamis: hover kartu dan tombol tambah
  $("#daftar-layanan")
    .on("mouseenter", ".kartu", function () { $(this).addClass("sorot"); })
    .on("mouseleave", ".kartu", function () { $(this).removeClass("sorot"); })
    .on("click", ".tambah", function () {
      const nama = $(this).closest(".kartu").find("h3").text();
      if (window.Laundry.tambahLayanan($(this).data("id"), 1)) {
        notif(nama + " ditambahkan ke pesanan. Atur jumlahnya di formulir pesan.", "ok");
      }
    });

  // Filter kategori dengan efek tampil/sembunyi
  $(".filter").on("click", ".chip", function () {
    $(".chip").removeClass("aktif");
    $(this).addClass("aktif");
    const kat = $(this).data("kategori");
    $("#daftar-layanan .kartu").each(function () {
      const cocok = kat === "semua" || $(this).data("kategori") === kat;
      if (cocok) { $(this).fadeIn(200); } else { $(this).fadeOut(150); }
    });
  });

  // Hapus layanan dari keranjang dan hapus pesanan dari tabel (elemen dinamis)
  $("#keranjang").on("click", ".hapus-item", function () {
    window.Laundry.hapusItem($(this).data("id"));
  });
  $("#isi-tabel").on("click", ".hapus", function () {
    const $baris = $(this).closest("tr");
    const id = $baris.data("id");
    $baris.fadeOut(250, function () { window.Laundry.hapus(id); });
  });

  // Cetak ulang struk dari tabel pesanan
  $("#isi-tabel").on("click", ".struk-btn", function () {
    window.Laundry.lihatStruk($(this).closest("tr").data("id"));
  });

  // FAQ: slideDown / slideUp
  $(".faq-tombol").on("click", function () {
    const $isi = $(this).closest(".faq-item").find(".faq-isi");
    const buka = $isi.is(":hidden");
    $isi.prop("hidden", false);
    if (buka) { $isi.hide().slideDown(200); } else { $isi.slideUp(200); }
    $(this).attr("aria-expanded", buka);
  });

  // Umpan balik saat mengisi formulir
  $("#form-pesan input, #form-pesan textarea")
    .on("focus", function () { $(this).removeClass("invalid"); })
    .on("keyup", function () { $("#err-" + this.id).text(""); });
  $("#telepon").on("keyup", function () { $(this).val($(this).val().replace(/[^0-9+]/g, "")); });
  $("#btn-reset").on("dblclick", function () { notif("Formulir dikosongkan.", "ok"); });

  // Toast notifikasi: .append() lalu .remove()
  $(document).on("notif", function (e) {
    const d = e.originalEvent.detail;
    const $t = $("<div>").addClass("toast " + (d.jenis === "gagal" ? "gagal" : "")).text(d.teks).hide();
    $("#toast-area").append($t);
    $t.fadeIn(150).delay(3200).fadeOut(300, function () { $(this).remove(); });
  });

  function notif(teks, jenis) {
    document.dispatchEvent(new CustomEvent("notif", { detail: { teks: teks, jenis: jenis } }));
  }
});
