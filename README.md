# SEDUH — Manajer Resep Seduh Kopi Manual

Mini Project 1 — Back End (TPM)
**Firja Abiyu Alhilali · Kelompok 7**

Aplikasi web interaktif untuk mencatat, mengubah, dan menghapus resep seduh kopi manual.

---

## Cara menjalankan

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

| Lapisan | File | Fungsi | 
|---|---|---|---|
| Data | `src/data/state.js` | menyimpan array of objects, CRUD, filter, urutan, statistik |
| Utilitas | `src/utils/*.js` | validasi, perhitungan, simulasi jaringan |
| Tampilan | `src/ui/render.js` | membuat elemen, mengisi teks, menampilkan error | 
| Controller | `src/app.js` | membaca input, memanggil data/async, meminta render |

---

## Pemenuhan syarat proyek

### 1. Pemrosesan data & logika JavaScript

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

**Jalur error:** buka `http://localhost:5500/?gagal=1`, lalu simpan resep.
