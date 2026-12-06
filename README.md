# SEDUH — Manajer Resep Seduh Kopi Manual

Mini Project 1 — Back End (TPM)
**Firja Abiyu Alhilali · Kelompok 7**

Aplikasi web interaktif untuk mencatat, mengubah, dan menghapus resep seduh kopi manual.
Dibangun dengan **HTML + Vanilla JavaScript (ES Modules)** tanpa framework, sebagai prototipe
frontend sebelum masuk ke REST API di Week 2.

---

## Tema

Kebanyakan contoh CRUD memakai "daftar tugas" atau "inventaris barang". SEDUH memilih domain
yang lebih sempit dan punya hitungan nyata di dalamnya: **resep seduh kopi manual**.

Yang membuat tema ini berbeda bukan hanya judulnya, tetapi data turunan yang dihasilkan:

- **Rasio air : kopi** dihitung otomatis dari dosis dan volume air (`250 ml / 15 g → 1:16.7`).
- **Estimasi waktu seduh** mengikuti metode yang dipilih (V60 ±3 menit, Aeropress ±1,5 menit, espresso ±30 detik).
- **Peringatan rasio**: jika rasio keluar dari rentang lazim untuk metode tersebut, kartu
  menampilkan catatan (misalnya V60 dengan rasio 1:8 dianggap terlalu pekat).
- **Statistik rak**: jumlah resep yang tampil, rata-rata rating, rata-rata rasio, dan metode
  yang paling sering dipakai.

Jadi setiap baris data punya konsekuensi yang bisa diperiksa, bukan sekadar teks yang disimpan.

---

## Cara menjalankan

ES Modules tidak bisa dibuka lewat `file://` (browser memblokir `import` karena alasan CORS).
Jalankan lewat static server lokal:

**Opsi 1 — Python (tanpa instalasi tambahan)**

```bash
cd TPM_BE_MiniProject1_FirjaAbiyuAlhilali_LB75
python3 -m http.server 5500
# buka http://localhost:5500
```

**Opsi 2 — npm script**

```bash
npm run dev     # setara perintah python di atas
```

**Opsi 3 — VS Code Live Server**
Klik kanan `index.html` → *Open with Live Server*.

> Catatan: ini static server, bukan Express. Tidak ada backend, tidak ada database —
> seluruh data hidup di memori (array of objects) dan kembali ke data contoh saat halaman dimuat ulang.

---

## Struktur folder

```
TPM_BE_MiniProject1_FirjaAbiyuAlhilali_LB75/
├── index.html
├── css/
│   └── style.css
├── src/
│   ├── data/
│   │   └── state.js        # data manager: state, CRUD, filter, statistik
│   ├── utils/
│   │   ├── helpers.js      # fungsi murni: validasi, rasio, format tanggal
│   │   └── asyncSim.js     # simulasi Promise + timer, penanganan gagal
│   ├── ui/
│   │   └── render.js       # semua pembuatan & pembaruan DOM
│   └── app.js              # controller: event handler, alur async
├── .gitignore
├── package.json
└── README.md
```

Pemisahan peran:

| Lapisan | File | Tanggung jawab | Tidak boleh |
|---|---|---|---|
| Data | `src/data/state.js` | menyimpan array of objects, CRUD, filter, urutan, statistik | menyentuh DOM |
| Utilitas | `src/utils/*.js` | validasi, perhitungan, simulasi jaringan | menyimpan state |
| Tampilan | `src/ui/render.js` | membuat elemen, mengisi teks, menampilkan error | mengubah data |
| Controller | `src/app.js` | membaca input, memanggil data/async, meminta render | membuat elemen sendiri |

---

## Pemenuhan syarat proyek

### 1. Antarmuka HTML & interaktivitas DOM

| Syarat | Implementasi |
|---|---|
| Minimal 1 form dengan berbagai tipe input | `index.html`: `text` (nama, asal, catatan), `select` (metode, giling), `number` (dosis, air, suhu), `range` (rating), `date` (terakhir diseduh) |
| Label + pesan error/validasi | Setiap field punya `<label for>` dan `<p class="error" data-err="…">`; validasi di `helpers.validasiResep()` |
| Daftar data dinamis | `renderDaftar()` membangun kartu dengan `document.createElement` dan `textContent` |
| Hindari `innerHTML` untuk input pengguna | Tidak ada satu pun `innerHTML` di seluruh proyek. Semua teks masuk lewat `textContent` (lihat `buat()` di `render.js`) |
| Tambah / Edit / Hapus | `tambahItem()`, `ubahItem()`, `hapusItem()` di `state.js`; tombol Edit mengisi form dan mengubah mode |

### 2. Pemrosesan data & logika JavaScript

| Fitur modern | Lokasi |
|---|---|
| Arrow function | seluruh callback (`map`, `filter`, `forEach`, event handler) |
| Template literal | `render.js` (label meta, aria-label), pesan status di `app.js` |
| Destructuring | `const { valid, errors, bersih } = validasiResep(...)`, `const [min, maks] = rentang[metode]` |
| Spread operator | `{ ...state.items[posisi], ...data }`, `{ ...item }`, `[...hasilFilter].sort(...)` |

| Array method | Lokasi |
|---|---|
| `push` | `tambahItem()` |
| `map` | `ubahItem()`, `getState()`, `renderDaftar()` |
| `filter` | `hapusItem()`, pencarian & filter metode di `itemTampil()` |
| `find` | `getItem()`, pencarian item sebelum hapus di `app.js` |
| `findIndex` | `ubahItem()` |
| `forEach` | `statistik()`, `tampilkanError()`, `buat()` |

### 3. Struktur modular ES Modules

Semua modul memakai `import` / `export`. `index.html` hanya memuat satu entry point:

```html
<script type="module" src="src/app.js"></script>
```

### 4. Simulasi asynchronous

`src/utils/asyncSim.js`:

- `delay(ms)` — Promise dari `setTimeout`.
- `simulasiJaringan(payload, { aksi })` — meniru request 550–1000 ms, **reject** jika offline
  atau mode simulasi gagal aktif.
- `muatDataAwal()` — meniru pemuatan data saat halaman dibuka.
- `denganStatus(setLoading, tugas)` — membungkus operasi dengan status loading yang selalu
  dimatikan lewat `finally`.

Alur di `app.js` memakai `async/await` + `try...catch...finally`:

```js
try {
  const hasil = await simulasiJaringan(bersih, { aksi: "menyimpan" });
  tambahItem(bersih);
  renderStatus(formStatus, `Tersimpan dalam ${hasil.durasi} ms (simulasi).`, "sukses");
} catch (error) {
  renderStatus(formStatus, error.message, "error");   // pesan tampil di UI
} finally {
  setLoading(loading, loadingText, false);
}
```

**Mencoba jalur error:** buka `http://localhost:5500/?gagal=1`, lalu simpan resep.
Server latihan akan menolak, dan pesan error muncul di formulir — membuktikan `catch` bekerja.
Mode normal: `http://localhost:5500/`.

---

## Alur satu kali simpan

1. Pengguna mengisi form dan menekan **Simpan resep**.
2. `app.js` mencegah reload (`event.preventDefault()`), membaca nilai, lalu memanggil
   `validasiResep()`.
3. Jika ada error: pesan per field ditampilkan, fokus pindah ke field pertama yang salah,
   tidak ada request yang dijalankan.
4. Jika valid: tombol terkunci, indikator loading muncul, `simulasiJaringan()` ditunggu.
5. Sukses → `tambahItem()` / `ubahItem()` memperbarui array, form dikosongkan, `gambar()`
   me-render ulang daftar + statistik.
6. Gagal → pesan error ditampilkan, data **tidak** berubah, tombol aktif kembali (`finally`).

---

## Catatan teknis

- **Anti-XSS.** Tidak ada `innerHTML`. Nama resep seperti
  `<img src=x onerror=alert(1)>` akan tampil sebagai teks biasa di kartu.
- **Immutable-ish state.** Setiap fungsi publik mengembalikan salinan (`{ ...item }`), dan
  `getState()` mengembalikan array baru. UI tidak pernah memegang referensi ke state asli.
- **Idempotent rendering.** `replaceChildren()` dipakai setiap kali render, sehingga tidak ada
  kartu ganda atau listener menumpuk.
- **Aksesibilitas.** Label eksplisit, `aria-invalid` pada field bermasalah, `role="status"`
  dengan `aria-live` untuk pesan, fokus dipindahkan ke field pertama yang salah, dan
  `:focus-visible` yang jelas.
- **Tanpa dependency.** Tidak ada `node_modules` yang dibutuhkan untuk menjalankan aplikasi.

---

## Yang belum termasuk (sesuai cakupan Week 1)

- Belum ada REST API / Express — sesuai instruksi, ini masih prototipe frontend.
- Belum ada database; data hilang saat halaman dimuat ulang (memang in-memory).
- Belum ada autentikasi dan multi-pengguna.

Ketiganya menjadi bahan Week 2.
