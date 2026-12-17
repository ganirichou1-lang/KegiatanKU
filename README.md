# Kegiatanku

Aplikasi to-do list untuk mencatat kegiatan harian, dibuat dengan **Next.js**, **React**, dan **TypeScript**.
Responsif untuk HP, tablet, dan desktop, dengan maskot **Piko** yang bereaksi terhadap progresmu.

## Fitur

- Tambah, ubah, hapus, dan centang kegiatan (dengan tombol *Urungkan*)
- Kategori, prioritas, tanggal & jam, serta catatan
- Halaman Beranda, Kegiatan (cari & filter), Kalender, dan Profil (statistik)
- Mode gelap / terang
- Maskot Piko dengan 11 ekspresi dan animasi
- Data tersimpan otomatis di browser (localStorage)

## Menjalankan

```bash
npm install
npm run dev        # buka http://localhost:3000
npm run dev:lan    # agar bisa dibuka dari HP di Wi-Fi yang sama
npm run build && npm start   # versi produksi
```

## Struktur

```
app/          layout, halaman utama, dan semua gaya + animasi (globals.css)
components/   komponen UI, maskot Piko, dan halaman-halaman (views/)
lib/          tipe data, tanggal, kategori, penyimpanan, dan kalimat Piko
```
