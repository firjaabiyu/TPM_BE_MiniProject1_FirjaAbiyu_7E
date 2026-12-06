/**
 * helpers.js — fungsi untuk dipakai oleh state dan UI.
 */

export const LABEL_METODE = {
  v60: "V60",
  aeropress: "Aeropress",
  frenchpress: "French Press",
  mokapot: "Moka Pot",
  espresso: "Espresso"
};

/** Perkiraan waktu */
export const ESTIMASI_DETIK = {
  v60: 180,
  aeropress: 90,
  frenchpress: 240,
  mokapot: 150,
  espresso: 30
};

/** Rasio air */
export const hitungRasio = (air, dosis) => {
  const a = Number(air);
  const d = Number(dosis);
  if (!Number.isFinite(a) || !Number.isFinite(d) || d <= 0) return 0;
  return a / d;
};

export const formatRasio = (air, dosis) => {
  const rasio = hitungRasio(air, dosis);
  if (!rasio) return "—";
  return `1:${rasio.toFixed(1).replace(/\.0$/, "")}`;
};

export const formatDetik = (detik) => {
  if (!detik) return "—";
  const menit = Math.floor(detik / 60);
  const sisa = detik % 60;
  if (menit === 0) return `${sisa} dtk`;
  return sisa === 0 ? `${menit} mnt` : `${menit} mnt ${sisa} dtk`;
};

/** Tanggal ISO (YYYY-MM-DD). */
export const formatTanggal = (iso) => {
  if (!iso) return "Belum dicatat";
  const [tahun, bulan, hari] = iso.split("-").map(Number);
  if (!tahun || !bulan || !hari) return "Belum dicatat";

  const tanggal = new Date(Date.UTC(tahun, bulan - 1, hari));
  return tanggal.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC"
  });
};

/** Id */
export const buatId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `r-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
};

/**
 * Validasi formulir.
 */
export const validasiResep = (nilai) => {
  const errors = {};
  const nama = String(nilai.nama ?? "").trim();
  const asal = String(nilai.asal ?? "").trim();
  const catatan = String(nilai.catatan ?? "").trim();

  if (nama.length < 3) errors.nama = "Nama resep minimal 3 karakter.";
  else if (nama.length > 40) errors.nama = "Nama resep maksimal 40 karakter.";

  if (asal.length < 2) errors.asal = "Asal kopi minimal 2 karakter.";

  if (!LABEL_METODE[nilai.metode]) errors.metode = "Pilih salah satu metode seduh.";
  if (!["halus", "sedang", "kasar"].includes(nilai.giling)) {
    errors.giling = "Pilih tingkat gilingan.";
  }

  const dosis = Number(nilai.dosis);
  if (!Number.isFinite(dosis) || dosis < 5 || dosis > 60) {
    errors.dosis = "Dosis harus angka 5–60 gram.";
  }

  const air = Number(nilai.air);
  if (!Number.isFinite(air) || air < 50 || air > 1000) {
    errors.air = "Air harus angka 50–1000 ml.";
  }

  const suhu = Number(nilai.suhu);
  if (!Number.isFinite(suhu) || suhu < 70 || suhu > 100) {
    errors.suhu = "Suhu harus angka 70–100 °C.";
  }

  const rating = Number(nilai.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = "Rating 1–5.";
  }

  if (catatan.length > 120) errors.catatan = "Catatan maksimal 120 karakter.";

  const valid = Object.keys(errors).length === 0;

  return {
    valid,
    errors,
    bersih: {
      nama,
      asal,
      metode: nilai.metode,
      giling: nilai.giling,
      dosis,
      air,
      suhu,
      rating,
      tanggal: nilai.tanggal || "",
      catatan
    }
  };
};

/** Peringatan */
export const catatanRasio = (metode, air, dosis) => {
  const rasio = hitungRasio(air, dosis);
  if (!rasio) return "";

  const rentang = {
    v60: [14, 18],
    aeropress: [10, 16],
    frenchpress: [12, 17],
    mokapot: [5, 10],
    espresso: [1.5, 3]
  };

  const [min, maks] = rentang[metode] ?? [0, 999];
  if (rasio < min) return `Rasio ${formatRasio(air, dosis)} lebih pekat dari lazimnya (${min}–${maks}).`;
  if (rasio > maks) return `Rasio ${formatRasio(air, dosis)} lebih encer dari lazimnya (${min}–${maks}).`;
  return "";
};
