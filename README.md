# Website Kampung Karang Mangu

Website React + Vite untuk Vercel. Konten disimpan sebagai JSON di repository GitHub, tanpa MySQL/Supabase/database.

## Fitur
- Halaman beranda, galeri, sepak bola, bola voli, halal bihalal, keuangan tahunan, dan peta.
- Login admin dengan password dari Environment Variables Vercel.
- Dashboard editor JSON; perubahan disimpan sebagai commit ke `data/site.json` di GitHub.
- Upload foto ke `public/uploads/` melalui GitHub Contents API (maksimal 2,5 MB per foto).
- Video ditambahkan menggunakan URL/embed YouTube atau URL video eksternal.
- Ringkasan keuangan otomatis menghitung pemasukan, pengeluaran, dan saldo.
- Responsif untuk HP dan desktop.

## 1. Buat repository GitHub
1. Buat repository baru bernama `karang-mangu`.
2. Upload semua file proyek ini ke repository.
3. Pastikan branch utama bernama `main`.

## 2. Buat GitHub Personal Access Token
Buat Fine-grained Personal Access Token di GitHub:
- Repository access: pilih hanya repository `karang-mangu`.
- Repository permissions: **Contents: Read and write**.
- Metadata: Read-only (default).
Jangan pernah memasukkan token ke kode frontend atau membagikannya kepada orang lain.

## 3. Deploy ke Vercel
1. Login Vercel dan pilih **Add New → Project**.
2. Import repository `karang-mangu`.
3. Framework: Vite (biasanya terdeteksi otomatis).
4. Tambahkan Environment Variables berikut:

| Variable | Isi |
|---|---|
| `GITHUB_OWNER` | username akun GitHub |
| `GITHUB_REPO` | `karang-mangu` |
| `GITHUB_BRANCH` | `main` |
| `GITHUB_TOKEN` | token GitHub yang dibuat tadi |
| `ADMIN_PASSWORD` | password admin yang kuat |
| `SESSION_SECRET` | string acak rahasia minimal 32 karakter |

5. Deploy. Jika menambah atau mengubah Environment Variables setelah deploy, lakukan redeploy.

## 4. Login admin
Buka `https://domain-vercel-kamu.vercel.app`, lalu klik **Admin**.
Masukkan nilai `ADMIN_PASSWORD` yang disimpan di Vercel.

Di dashboard:
- Edit JSON untuk mengganti teks, berita, daftar kegiatan, laporan keuangan, fasilitas, dan peta.
- Klik **Simpan ke GitHub**. Perubahan disimpan ke `data/site.json` sebagai commit.
- Upload foto melalui panel upload. Salin URL hasil upload, lalu masukkan ke JSON galeri atau kegiatan.
- Setelah simpan, website membaca konten terbaru dari GitHub. Cache publik maksimal sekitar 60 detik.

## 5. Format data JSON penting

### Galeri foto
```json
"gallery": [
  {
    "type": "image",
    "title": "Kerja Bakti Warga",
    "date": "2026-12-17",
    "url": "https://raw.githubusercontent.com/USERNAME/karang-mangu/main/uploads/nama-foto.jpg",
    "description": "Dokumentasi kegiatan warga."
  }
]
```

### Video YouTube
Untuk video, gunakan `type: "video"` dan embed URL, misalnya:
```json
{
  "type": "video",
  "title": "Dokumentasi pertandingan",
  "date": "2026-12-17",
  "embed": "https://www.youtube.com/embed/VIDEO_ID"
}
```
Video tidak diunggah ke repository lewat fungsi upload ini. Simpan video di YouTube atau layanan video lain, lalu masukkan URL embed. Ini menghindari batas ukuran request Vercel dan membengkaknya repository GitHub.

### Sepak bola / voli / halal bihalal
Setiap bagian memiliki `description` dan `items`, dengan format item sama seperti galeri.
Contoh:
```json
"football": {
  "description": "Kegiatan sepak bola kampung.",
  "items": []
}
```

### Keuangan
```json
"finance": {
  "note": "Laporan keuangan tahunan kampung.",
  "years": [
    {
      "year": 2026,
      "transactions": [
        {"date":"2026-01-10","description":"Iuran warga","type":"income","amount":500000},
        {"date":"2026-01-15","description":"Pembelian perlengkapan","type":"expense","amount":150000}
      ]
    }
  ]
}
```
Gunakan `income` untuk pemasukan dan `expense` untuk pengeluaran. Saldo dihitung otomatis.

### Peta
Isi `mapEmbed` dengan URL embed peta (OpenStreetMap atau Google Maps) dan `mapLink` dengan URL petunjuk arah. Jangan masukkan API key rahasia ke JSON publik.

## Batasan penting arsitektur tanpa database
- JSON adalah satu sumber data bersama. Admin yang memiliki akses dapat mengubahnya; perubahan tercatat di riwayat commit GitHub.
- Token GitHub hanya berada di server Vercel, tidak dikirim ke browser.
- Upload foto langsung dibatasi 2,5 MB dan hanya menerima JPG/PNG/WEBP/GIF.
- Video sebaiknya berupa embed/link YouTube atau penyedia video eksternal, bukan file besar di GitHub.
- Login ini satu akun admin berbasis password environment; tidak ada manajemen banyak akun atau role.
- Jangan menaruh data sensitif, password, nomor identitas, atau informasi pribadi warga di JSON publik.
- Untuk penggunaan publik, aktifkan 2FA GitHub dan batasi token ke satu repository.
