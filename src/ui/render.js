/**
 * render.js .
 */

import {
  LABEL_METODE,
  ESTIMASI_DETIK,
  formatRasio,
  formatDetik,
  formatTanggal,
  catatanRasio
} from "../utils/helpers.js";

export const buat = (tag, opsi = {}, anak = []) => {
  const el = document.createElement(tag);

  if (opsi.kelas) el.className = opsi.kelas;
  if (opsi.teks !== undefined) el.textContent = opsi.teks;
  if (opsi.atribut) {
    Object.entries(opsi.atribut).forEach(([kunci, nilai]) => {
      if (nilai !== null && nilai !== undefined) el.setAttribute(kunci, String(nilai));
    });
  }
  if (opsi.data) {
    Object.entries(opsi.data).forEach(([kunci, nilai]) => {
      el.dataset[kunci] = String(nilai);
    });
  }

  anak.filter(Boolean).forEach((node) => el.append(node));
  return el;
};

const meta = (label, nilai) =>
  buat("div", { kelas: "meta-item" }, [
    buat("dt", { teks: label }),
    buat("dd", { teks: nilai })
  ]);


const kartuResep = (item, { onEdit, onHapus }) => {
  const peringatan = catatanRasio(item.metode, item.air, item.dosis);

  const tombolEdit = buat("button", {
    kelas: "btn btn-small",
    teks: "Edit",
    atribut: { type: "button", "aria-label": `Edit resep ${item.nama}` },
    data: { aksi: "edit" }
  });

  const tombolHapus = buat("button", {
    kelas: "btn btn-small btn-danger",
    teks: "Hapus",
    atribut: { type: "button", "aria-label": `Hapus resep ${item.nama}` },
    data: { aksi: "hapus" }
  });

  tombolEdit.addEventListener("click", () => onEdit(item.id));
  tombolHapus.addEventListener("click", () => onHapus(item.id));

  const bintang = "★".repeat(item.rating) + "☆".repeat(5 - item.rating);

  return buat("article", { kelas: "kartu", data: { id: item.id } }, [
    buat("header", { kelas: "kartu-head" }, [
      buat("div", {}, [
        buat("h3", { kelas: "kartu-nama", teks: item.nama }),
        buat("p", { kelas: "kartu-asal", teks: item.asal })
      ]),
      buat("span", { kelas: "badge badge-metode", teks: LABEL_METODE[item.metode] ?? item.metode })
    ]),

    buat("dl", { kelas: "kartu-meta" }, [
      meta("Rasio", formatRasio(item.air, item.dosis)),
      meta("Kopi", `${item.dosis} g`),
      meta("Air", `${item.air} ml`),
      meta("Suhu", `${item.suhu} °C`),
      meta("Giling", item.giling),
      meta("Estimasi", formatDetik(ESTIMASI_DETIK[item.metode]))
    ]),

    item.catatan ? buat("p", { kelas: "kartu-catatan", teks: item.catatan }) : null,

    peringatan ? buat("p", { kelas: "kartu-warning", teks: peringatan }) : null,

    buat("footer", { kelas: "kartu-foot" }, [
      buat("span", {
        kelas: "kartu-rating",
        teks: bintang,
        atribut: { "aria-label": `Rating ${item.rating} dari 5` }
      }),
      buat("span", { kelas: "kartu-tanggal", teks: formatTanggal(item.tanggal) }),
      buat("div", { kelas: "kartu-aksi" }, [tombolEdit, tombolHapus])
    ])
  ]);
};

export const renderDaftar = (wadah, items, handlers) => {
  wadah.replaceChildren(...items.map((item) => kartuResep(item, handlers)));
};

export const renderStatistik = (dl, stat) => {
  const isi = [
    ["Resep tampil", String(stat.total)],
    ["Rata-rata rating", stat.total ? stat.rataRating.toFixed(1) : "—"],
    ["Rata-rata rasio", stat.total ? `1:${stat.rataRasio.toFixed(1)}` : "—"],
    ["Metode terbanyak", stat.total ? LABEL_METODE[stat.metodeTeratas] ?? stat.metodeTeratas : "—"]
  ];

  dl.replaceChildren(
    ...isi.flatMap(([label, nilai]) => [
      buat("div", { kelas: "stat" }, [
        buat("dt", { teks: label }),
        buat("dd", { teks: nilai })
      ])
    ])
  );
};

export const tampilkanError = (form, errors) => {
  form.querySelectorAll("[data-err]").forEach((el) => {
    const nama = el.dataset.err;
    const pesan = errors[nama] ?? "";
    el.textContent = pesan;
    el.classList.toggle("show", Boolean(pesan));

    const input = form.elements[nama];
    if (input && input.setAttribute) {
      if (pesan) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    }
  });
};

export const isiForm = (form, item) => {
  form.elements.nama.value = item.nama;
  form.elements.asal.value = item.asal;
  form.elements.metode.value = item.metode;
  form.elements.giling.value = item.giling;
  form.elements.dosis.value = item.dosis;
  form.elements.air.value = item.air;
  form.elements.suhu.value = item.suhu;
  form.elements.rating.value = item.rating;
  form.elements.tanggal.value = item.tanggal ?? "";
  form.elements.catatan.value = item.catatan ?? "";

  const output = form.querySelector("#ratingOut");
  if (output) output.textContent = String(item.rating);
};

export const kosongkanForm = (form) => {
  form.reset();
  form.elements.rating.value = "4";

  const output = form.querySelector("#ratingOut");
  if (output) output.textContent = "4";

  form.querySelectorAll("[data-err]").forEach((el) => {
    el.textContent = "";
    el.classList.remove("show");
  });

  form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
};

export const renderStatus = (el, pesan, jenis = "info") => {
  el.textContent = pesan;
  el.dataset.jenis = jenis;
  el.classList.toggle("show", Boolean(pesan));
};

export const setLoading = (el, teksEl, aktif, teks = "Memproses…") => {
  el.hidden = !aktif;
  if (teksEl) teksEl.textContent = teks;
};

export const setTombolSibuk = (tombol, sibuk, teksSibuk = "Menyimpan…", teksNormal = "Simpan resep") => {
  tombol.disabled = sibuk;
  tombol.textContent = sibuk ? teksSibuk : teksNormal;
};
