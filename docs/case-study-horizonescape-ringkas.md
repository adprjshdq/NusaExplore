# HorizonEscape — Case Study (Versi Ringkas)

## Latar Belakang

Pemesanan paket wisata kepulauan masih banyak dilakukan lewat DM Instagram dan WhatsApp: informasi tersebar, harga total baru diketahui setelah chat, bukti transfer dikirim manual, dan status pesanan tidak transparan. Di sisi lain, admin merekap pesanan di spreadsheet dan mengubah konten landing page masih butuh bantuan developer.

HorizonEscape dibuat untuk menyatukan proses itu ke dalam satu alur digital: traveler menemukan paket, melihat harga secara transparan, memesan, mengunggah bukti bayar, lalu menerima e-ticket; sementara admin dapat memverifikasi pembayaran, mengelola destinasi, dan mengatur konten dari satu dashboard.

**Intinya:** mengurangi bolak-balik chat dan membuat status pemesanan jelas untuk traveler maupun admin.

---

## Yang Saya Kerjakan

- Merancang alur pengguna, model data (`User`, `Destination`, `Booking`, `Wishlist`, `SiteSetting`), dan status booking.
- Membangun API serta autentikasi: JWT di cookie `httpOnly`, bcrypt, role guard, dan ownership check.
- Mengembangkan landing page, pencarian/filter, peta Leaflet, modal booking, dan upload bukti pembayaran.
- Membangun dashboard customer (pesanan, wishlist, profil, e-ticket) dan admin studio (statistik, verifikasi, CRUD destinasi, CMS, pengguna).
- Menangani validasi, keamanan upload, responsive layout, empty state, dan QA alur end-to-end.

---

## Tantangan & Solusi

| Tantangan | Solusi | Dampak |
|---|---|---|
| Harga total bisa dimanipulasi dari client | Server menghitung ulang harga dari database dan memvalidasi jumlah pax | Total pembayaran konsisten |
| Customer berpotensi mengubah status sendiri | Aturan transisi status + pengecekan role dan kepemilikan data | Verifikasi tetap di tangan admin |
| Upload file tanpa cloud storage | Whitelist folder/ekstensi, batas ukuran, sanitasi nama dan path | Aman untuk kebutuhan MVP |
| Login di tengah alur booking | Flag `pendingBookAfterAuth`; setelah login modal kembali ke tab booking | Konteks user tidak hilang |
| Leaflet rawan error saat SSR | Dynamic import `ssr: false` + custom marker | Peta stabil dan tetap interaktif |
| Tabel dan modal berat di mobile | Card list, bottom-sheet modal, horizontal scroll chips | Tetap nyaman di layar kecil |

---

## Fitur Utama

- **Discovery:** hero editorial, featured destination, pencarian + filter provinsi/kategori, galeri, dan peta interaktif.
- **Booking:** detail paket + itinerary, pilih tanggal/pax/metode bayar, kalkulasi total otomatis, upload bukti, dan kode booking.
- **Dashboard customer:** status pesanan, upload ulang bukti, pembatalan, wishlist, edit profil, dan e-ticket siap cetak/PDF.
- **Admin studio:** statistik & antrean verifikasi, CRUD destinasi + media, manajemen booking, CMS landing page, dan daftar pengguna.
- **Fondasi:** auth JWT `httpOnly` + bcrypt, RBAC, responsive mobile-first, toast notification, dan empty state.
