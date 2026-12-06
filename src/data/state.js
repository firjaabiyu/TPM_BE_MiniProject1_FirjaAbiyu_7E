/**
 * state.js — data manager.
 */

import { buatId, hitungRasio } from "../utils/helpers.js";

const dataContoh = [
  {
    id: "seed-1",
    nama: "V60 Pagi",
    asal: "Gayo, Aceh",
    metode: "v60",
    giling: "sedang",
    dosis: 15,
    air: 250,
    suhu: 92,
    rating: 5,
    tanggal: "2026-11-28",
    catatan: "Manisnya pas, aftertaste panjang.",
    dibuat: 1732780800000
  },
  {
    id: "seed-2",
    nama: "Aeropress Kilat",
    asal: "Toraja, Sulawesi",
    metode: "aeropress",
    giling: "halus",
    dosis: 17,
    air: 220,
    suhu: 88,
    rating: 4,
    tanggal: "2026-11-30",
    catatan: "Cocok untuk pagi yang buru-buru.",
    dibuat: 1732953600000
  },
  {
    id: "seed-3",
    nama: "French Press Santai",
    asal: "Kintamani, Bali",
    metode: "frenchpress",
    giling: "kasar",
    dosis: 30,
    air: 500,
    suhu: 94,
    rating: 3,
    tanggal: "2026-11-25",
    catatan: "Body tebal, tapi sedikit pahit di akhir.",
    dibuat: 1732521600000
  },
  {
    id: "seed-4",
    nama: "Moka Pot Akhir Pekan",
    asal: "Mandheling, Sumatera",
    metode: "mokapot",
    giling: "halus",
    dosis: 18,
    air: 180,
    suhu: 95,
    rating: 4,
    tanggal: "2026-11-22",
    catatan: "Kental, cocok dicampur susu.",
    dibuat: 1732262400000
  }
];

const state = {
  items: dataContoh.map((item) => ({ ...item })),
  query: "",
  metode: "semua",
  urut: "terbaru",
  editId: null
};

export const getState = () => ({
  ...state,
  items: state.items.map((item) => ({ ...item }))
});


export const getItem = (id) => state.items.find((item) => item.id === id) ?? null;

/* ---------------- filter & urutan ---------------- */

export const setQuery = (query) => {
  state.query = String(query ?? "");
};

export const setMetode = (metode) => {
  state.metode = metode || "semua";
};

export const setUrut = (urut) => {
  state.urut = urut || "terbaru";
};

export const itemTampil = () => {
  const kata = state.query.trim().toLowerCase();

  const hasilCari = state.items.filter((item) => {
    if (!kata) return true;
    return (
      item.nama.toLowerCase().includes(kata) ||
      item.asal.toLowerCase().includes(kata) ||
      item.catatan.toLowerCase().includes(kata)
    );
  });

  const hasilFilter = hasilCari.filter(
    (item) => state.metode === "semua" || item.metode === state.metode
  );

  const pembanding = {
    terbaru: (a, b) => b.dibuat - a.dibuat,
    rating: (a, b) => b.rating - a.rating || b.dibuat - a.dibuat,
    rasio: (a, b) => hitungRasio(a.air, a.dosis) - hitungRasio(b.air, b.dosis),
    nama: (a, b) => a.nama.localeCompare(b.nama, "id")
  };

  return [...hasilFilter].sort(pembanding[state.urut] ?? pembanding.terbaru);
};

/* ---------------- CRUD ---------------- */

export const tambahItem = (data) => {
  const item = {
    ...data,
    id: buatId(),
    dibuat: Date.now()
  };

  state.items.push(item);
  return { ...item };
};

export const ubahItem = (id, data) => {
  const posisi = state.items.findIndex((item) => item.id === id);
  if (posisi === -1) {
    throw new Error("Resep yang ingin diubah tidak ditemukan.");
  }

  const diperbarui = { ...state.items[posisi], ...data };
  state.items = state.items.map((item, index) => (index === posisi ? diperbarui : item));

  return { ...diperbarui };
};

export const hapusItem = (id) => {
  const ada = state.items.some((item) => item.id === id);
  if (!ada) {
    throw new Error("Resep yang ingin dihapus sudah tidak ada.");
  }

  state.items = state.items.filter((item) => item.id !== id);

  if (state.editId === id) state.editId = null;
  return true;
};

/* ---------------- mode edit ---------------- */

export const mulaiEdit = (id) => {
  const item = getItem(id);
  if (!item) throw new Error("Resep tidak ditemukan.");
  state.editId = id;
  return { ...item };
};

export const selesaiEdit = () => {
  state.editId = null;
};

export const sedangEdit = () => state.editId;

/* ---------------- statistik ---------------- */

export const statistik = () => {
  const daftar = itemTampil();

  if (daftar.length === 0) {
    return { total: 0, rataRating: 0, rataRasio: 0, metodeTeratas: "—" };
  }

  let jumlahRating = 0;
  let jumlahRasio = 0;

  daftar.forEach((item) => {
    jumlahRating += item.rating;
    jumlahRasio += hitungRasio(item.air, item.dosis);
  });

  const perMetode = daftar.reduce((akumulasi, item) => {
    akumulasi[item.metode] = (akumulasi[item.metode] ?? 0) + 1;
    return akumulasi;
  }, {});

  const metodeTeratas = Object.entries(perMetode).sort((a, b) => b[1] - a[1])[0][0];

  return {
    total: daftar.length,
    rataRating: jumlahRating / daftar.length,
    rataRasio: jumlahRasio / daftar.length,
    metodeTeratas
  };
};

export const resetData = () => {
  state.items = dataContoh.map((item) => ({ ...item }));
  state.query = "";
  state.metode = "semua";
  state.urut = "terbaru";
  state.editId = null;
};
