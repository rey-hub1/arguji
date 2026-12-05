# Arguji

Arguji membantu kamu melatih cara menyusun dan mempertahankan argumen. Masukkan klaim untuk mendapat sanggahan, susun balasan, atau pilih topik untuk latihan debat. Penilaian AI berfungsi sebagai bahan latihan.

- **Uji Argumen** mengajukan sanggahan dan menilai jawabanmu.
- **Debat** dan **Versus** mengevaluasi satu posisi atau membandingkan posisi pro dan kontra.
- **Bangun Argumen**, **Deteksi Sesat Pikir**, dan **Pemeriksaan Silang** membantu meninjau isi dan alur penalaran.
- Riwayat latihan disimpan di browser melalui `localStorage`.

## Menjalankan frontend

Siapkan Node.js 20.19 atau 22.12 ke atas dan proyek Supabase sendiri.

```bash
npm ci
cp .env.example .env
```

Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` dari proyek Supabase milikmu di `.env`. Jalankan `npm run dev` dan buka [http://localhost:5173](http://localhost:5173). Buat akun dengan email dan kata sandi di Supabase Auth untuk masuk.

## Menyiapkan evaluasi AI

`supabase/functions/` berisi enam Edge Functions yang memanggil DeepSeek. Tautkan Supabase CLI ke proyekmu sendiri, lalu [terapkan Edge Functions](https://supabase.com/docs/guides/functions/deploy). Simpan `DEEPSEEK_API_KEY` di [secrets Edge Functions](https://supabase.com/docs/guides/functions/secrets). Frontend hanya memakai kunci `anon` publik Supabase.

```bash
npm run lint
npm run build
```

Arguji memakai React, Vite, dan Supabase. [Lisensi MIT](LICENSE).
