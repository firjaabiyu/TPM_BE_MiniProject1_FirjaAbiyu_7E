/**
 * app.js (controller)
 */

import {
  getState,
  itemTampil,
  statistik,
  tambahItem,
  ubahItem,
  hapusItem,
  mulaiEdit,
  selesaiEdit,
  sedangEdit,
  setQuery,
  setMetode,
  setUrut,
  resetData
} from "./data/state.js";

import { validasiResep } from "./utils/helpers.js";
import { simulasiJaringan, muatDataAwal, denganStatus } from "./utils/asyncSim.js";

import {
  renderDaftar,
  renderStatistik,
  tampilkanError,
  isiForm,
  kosongkanForm,
  renderStatus,
  setLoading,
  setTombolSibuk
} from "./ui/render.js";

/* ---------------- elemen ---------------- */

const form = document.querySelector("#formResep");
const judulForm = document.querySelector("#judulForm");
const modeBadge = document.querySelector("#modeBadge");
const btnSimpan = document.querySelector("#btnSimpan");
const btnBatal = document.querySelector("#btnBatal");
const btnResetContoh = document.querySelector("#btnResetContoh");
const formStatus = document.querySelector("#formStatus");
const ratingOut = document.querySelector("#ratingOut");

const daftar = document.querySelector("#daftar");
const kosong = document.querySelector("#kosong");
const statistikEl = document.querySelector("#statistik");
const jumlahBadge = document.querySelector("#jumlahBadge");
const loading = document.querySelector("#loading");
const loadingText = document.querySelector("#loadingText");

const inputCari = document.querySelector("#cari");
const filterMetode = document.querySelector("#filterMetode");
const urutkan = document.querySelector("#urutkan");

/* ---------------- render ---------------- */

const gambar = () => {
  const items = itemTampil();
  const stat = statistik();

  renderDaftar(daftar, items, { onEdit: mulaiUbah, onHapus: konfirmasiHapus });
  renderStatistik(statistikEl, stat);

  jumlahBadge.textContent = `${items.length} resep`;
  kosong.hidden = items.length > 0;
  daftar.hidden = items.length === 0;
};

/* ---------------- bantuan formulir ---------------- */

const ambilNilai = () => ({
  nama: form.elements.nama.value,
  asal: form.elements.asal.value,
  metode: form.elements.metode.value,
  giling: form.elements.giling.value,
  dosis: form.elements.dosis.value,
  air: form.elements.air.value,
  suhu: form.elements.suhu.value,
  rating: form.elements.rating.value,
  tanggal: form.elements.tanggal.value,
  catatan: form.elements.catatan.value
});

const aturModeEdit = (aktif) => {
  judulForm.textContent = aktif ? "Ubah resep" : "Tambah resep";
  modeBadge.hidden = !aktif;
  btnBatal.hidden = !aktif;
  setTombolSibuk(btnSimpan, false, "Menyimpan…", aktif ? "Perbarui resep" : "Simpan resep");
};

const fokusFieldPertamaSalah = (errors) => {
  const urutan = ["nama", "asal", "metode", "giling", "dosis", "air", "suhu", "rating", "catatan"];
  const salah = urutan.find((nama) => errors[nama]);
  if (salah && form.elements[salah]) form.elements[salah].focus();
};

/* ---------------- aksi: simpan / ubah ---------------- */

const simpan = async (event) => {
  event.preventDefault();
  renderStatus(formStatus, "");

  const nilai = ambilNilai();
  const { valid, errors, bersih } = validasiResep(nilai);

  tampilkanError(form, errors);
  if (!valid) {
    renderStatus(formStatus, "Ada isian yang belum benar. Periksa pesan di bawah field.", "error");
    fokusFieldPertamaSalah(errors);
    return;
  }

  const idEdit = sedangEdit();
  const aksi = idEdit ? "mengubah" : "menyimpan";

  try {
    const hasil = await denganStatus(
      (aktif) => {
        setLoading(loading, loadingText, aktif, `${idEdit ? "Menyimpan perubahan" : "Menyimpan resep"}…`);
        setTombolSibuk(btnSimpan, aktif, "Menyimpan…", idEdit ? "Perbarui resep" : "Simpan resep");
      },
      () => simulasiJaringan(bersih, { aksi })
    );

    if (idEdit) {
      ubahItem(idEdit, bersih);
      selesaiEdit();
      aturModeEdit(false);
      renderStatus(formStatus, `Resep diperbarui dalam ${hasil.durasi} ms (simulasi).`, "sukses");
    } else {
      const baru = tambahItem(bersih);
      renderStatus(formStatus, `"${baru.nama}" tersimpan dalam ${hasil.durasi} ms (simulasi).`, "sukses");
    }

    kosongkanForm(form);
    gambar();
  } catch (error) {
    renderStatus(formStatus, error.message, "error");
  } finally {
    setLoading(loading, loadingText, false);
    setTombolSibuk(btnSimpan, false, "Menyimpan…", sedangEdit() ? "Perbarui resep" : "Simpan resep");
  }
};

/* ---------------- aksi: edit / hapus ---------------- */

function mulaiUbah(id) {
  try {
    const item = mulaiEdit(id);
    isiForm(form, item);
    aturModeEdit(true);
    renderStatus(formStatus, `Mengubah "${item.nama}". Tekan Batal untuk membatalkan.`, "info");
    form.scrollIntoView({ behavior: "smooth", block: "start" });
    form.elements.nama.focus({ preventScroll: true });
  } catch (error) {
    renderStatus(formStatus, error.message, "error");
  }
}

async function konfirmasiHapus(id) {
  const item = getState().items.find((r) => r.id === id);
  if (!item) return;

  const setuju = window.confirm(`Hapus resep "${item.nama}"? Tindakan ini tidak bisa dibatalkan.`);
  if (!setuju) return;

  try {
    await denganStatus(
      (aktif) => setLoading(loading, loadingText, aktif, "Menghapus resep…"),
      () => simulasiJaringan({ id }, { aksi: "menghapus" })
    );

    hapusItem(id);

    if (sedangEdit() === null) aturModeEdit(false);
    renderStatus(formStatus, `"${item.nama}" dihapus.`, "sukses");
    gambar();
  } catch (error) {
    renderStatus(formStatus, error.message, "error");
  } finally {
    setLoading(loading, loadingText, false);
  }
}

const batalEdit = () => {
  selesaiEdit();
  kosongkanForm(form);
  aturModeEdit(false);
  renderStatus(formStatus, "Mode edit dibatalkan.", "info");
};

const muatContoh = async () => {
  const setuju = window.confirm("Ganti seluruh data dengan data contoh?");
  if (!setuju) return;

  try {
    const hasil = await denganStatus(
      (aktif) => setLoading(loading, loadingText, aktif, "Memuat data contoh…"),
      () => simulasiJaringan({ aksi: "memuat" }, { aksi: "memuat data contoh" })
    );

    resetData();
    selesaiEdit();
    kosongkanForm(form);
    aturModeEdit(false);
    inputCari.value = "";
    filterMetode.value = "semua";
    urutkan.value = "terbaru";
    renderStatus(formStatus, `Data contoh dimuat ulang dalam ${hasil.durasi} ms.`, "sukses");
    gambar();
  } catch (error) {
    renderStatus(formStatus, error.message, "error");
  } finally {
    setLoading(loading, loadingText, false);
  }
};

/* ---------------- pencarian, filter, urutan ---------------- */

let timerCari = null;

inputCari.addEventListener("input", () => {
  window.clearTimeout(timerCari);
  timerCari = window.setTimeout(() => {
    setQuery(inputCari.value);
    gambar();
  }, 120);
});

filterMetode.addEventListener("change", () => {
  setMetode(filterMetode.value);
  gambar();
});

urutkan.addEventListener("change", () => {
  setUrut(urutkan.value);
  gambar();
});

/* ---------------- rating ---------------- */

form.elements.rating.addEventListener("input", (event) => {
  ratingOut.textContent = event.target.value;
});

/* ---------------- pasang listener ---------------- */

form.addEventListener("submit", simpan);
btnBatal.addEventListener("click", batalEdit);
btnResetContoh.addEventListener("click", muatContoh);

/* ---------------- mulai ---------------- */

const mulai = async () => {
  aturModeEdit(false);
  kosongkanForm(form);

  try {
    setLoading(loading, loadingText, true, "Memuat data awal…");
    await muatDataAwal();
    renderStatus(formStatus, "Data contoh siap. Tambahkan resep pertamamu.", "info");
  } catch (error) {
    renderStatus(formStatus, error.message, "error");
  } finally {
    setLoading(loading, loadingText, false);
    gambar();
  }
};

mulai();
