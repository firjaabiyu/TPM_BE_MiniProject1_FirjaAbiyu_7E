/**
 * asyncSim.js — simulasi asynchronous.
 */


export const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const modeGagal = () => new URLSearchParams(window.location.search).has("gagal");

/**
 * Meniru request-response.
 *
 * @param {object} payload  data yang "dikirim"
 * @param {{aksi?: string, durasi?: number}} opsi
 * @returns {Promise<{ok: true, data: object, durasi: number}>}
 * @throws {Error} saat koneksi terputus atau mode simulasi gagal aktif
 */
export const simulasiJaringan = async (payload, { aksi = "menyimpan", durasi } = {}) => {
  const waktu = durasi ?? 550 + Math.round(Math.random() * 450);

  await delay(waktu);

  if (modeGagal()) {
    throw new Error(
      `Gagal ${aksi}: server latihan menolak permintaan (mode simulasi gagal aktif).`
    );
  }

  if (!navigator.onLine) {
    throw new Error(`Gagal ${aksi}: koneksi terputus. Coba lagi setelah jaringan pulih.`);
  }

  return { ok: true, data: payload, durasi: waktu };
};

/** Meniru pemuatan data awal dari server. */
export const muatDataAwal = async () => {
  await delay(650);
  if (modeGagal()) {
    throw new Error("Gagal memuat data contoh: server latihan tidak merespons.");
  }
  return { ok: true, jumlah: 4 };
};

/**
 * Membungkus operasi async dengan status loading.
 */
export const denganStatus = async (setLoading, tugas) => {
  setLoading(true);
  try {
    return await tugas();
  } finally {
    setLoading(false);
  }
};
