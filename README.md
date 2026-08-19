# Mil Digital — Report Web Base

Aplikasi web untuk otomatisasi analisis laporan iklan Shopee: upload data mentah, bandingkan dua periode (month-to-date vs month-to-date), dan hasilkan tabel perbandingan metrik, findings, pivot produk, serta catatan tim secara otomatis.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Framer Motion (animasi)
- Data saat ini di-mock di `src/lib/mock-data.ts`, disiapkan agar mudah disambungkan ke PostgreSQL (lihat `src/lib/db/schema.sql`).

## Getting Started

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).
